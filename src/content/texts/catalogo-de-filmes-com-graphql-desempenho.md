> [!definicao]
>
> Medir o N+1 exige cuidado com **onde está o banco**. No computador de quem desenvolve, ele responde na hora, e o problema se esconde. Em produção, cada ida atravessa uma rede.

> [!analogia] Feira perto, feira longe
>
> Dona Cida mora em cima da feira. Esqueceu o alho? Desce. Esqueceu a salsa? Desce de novo. Nem percebe. A irmã mora a **quarenta minutos** da feira, e leva lista. As duas cozinham igual. O que muda é o preço de cada viagem.

```animacao
feira-perto-feira-longe-graphql
```

## O jeito que quase todo mundo começa

```ts medir/ingenuo.ts
import type { Banco } from '../src/dados/banco.ts'
import type { Critica, Filme, Pessoa, Usuario } from '../src/dados/repositorio.ts'

/** Cada campo busca o seu, um por vez. É assim que a maioria das primeiras versões nasce. */
export const ingenuos = ({ consultar }: Banco) => ({
  Filme: {
    diretor: async (f: Filme) => (await consultar<Pessoa>('SELECT * FROM pessoas WHERE id = ?', f.diretor_id))[0],
    criticas: async (f: Filme, { first }: { first: number }) => {
      const linhas = await consultar<Critica>('SELECT * FROM criticas WHERE filme_id = ? ORDER BY criada_em DESC, id DESC LIMIT ?', f.id, first)
      return { edges: linhas.map((node) => ({ node })), pageInfo: {} }
    },
  },
  Critica: {
    autor: async (c: Critica) => (await consultar<Usuario>('SELECT * FROM usuarios WHERE id = ?', c.autor_id))[0],
  },
})
```

Este código está certo. Devolve a mesma resposta, e passa em qualquer teste que olhe só o resultado. Por isso o problema chega tão fácil à produção.

## O material da medida

```ts src/dados/semear.ts
import type { Banco } from './banco.ts'

const generos = ['COMEDIA', 'DRAMA', 'FICCAO', 'TERROR']
/** Filmes inventados, sempre os mesmos. O usuário 1 é da moderação. */
export function semear({ db, juntos }: Banco, { filmes = 500, criticasPorFilme = 20, usuarios = 2000 } = {}) {
  juntos(() => {
    const pessoa = db.prepare('INSERT INTO pessoas VALUES (?, ?)')
    const usuario = db.prepare('INSERT INTO usuarios VALUES (?, ?, ?, ?, ?)')
    const filme = db.prepare('INSERT INTO filmes (id, titulo, ano, genero, diretor_id, soma, quantas) VALUES (?, ?, ?, ?, ?, ?, ?)')
    const critica = db.prepare('INSERT INTO criticas (filme_id, autor_id, nota, texto, criada_em, denuncias) VALUES (?, ?, ?, ?, ?, ?)')
    for (let i = 1; i <= filmes; i++) pessoa.run(i, `Diretora ${i}`)
    for (let i = 1; i <= usuarios; i++) usuario.run(i, `Leitor ${i}`, `leitor${i}@exemplo.test`, i === 1 ? 1 : 0, `sessao-${i}`)
    for (let f = 1; f <= filmes; f++) {
      const notas = Array.from({ length: f % 25 ? criticasPorFilme : 0 }, (_, c) => (f * 7 + c * 13) % 11)
      filme.run(f, `Filme ${f}`, 1950 + (f % 75), generos[f % 4]!, f, notas.reduce((a, b) => a + b, 0), notas.length)
      notas.forEach((nota, c) => critica.run(f, 1 + ((f * 31 + c) % usuarios), nota, `Crítica ${c} do filme ${f}, com opinião.`, new Date(Date.UTC(2026, 0, 1 + (c % 9), 0, f % 60)).toISOString(), c % 5 ? 0 : 2))
    }
  })
}
```

São 500 filmes, 9.600 críticas e 2.000 leitores, sempre os mesmos. Alguns filmes ficam sem crítica nenhuma, porque o mundo tem desses casos.

## O programa que mede

```ts medir/medir.ts
import { execute, isObjectType, parse, validate } from 'graphql'
import { readFileSync } from 'node:fs'
import { criarCarregadores } from '../src/api/carregadores.ts'
import { criarExecutor, montarSchema } from '../src/api/executar.ts'
import { abrirBanco } from '../src/dados/banco.ts'
import { criarRepositorio } from '../src/dados/repositorio.ts'
import { semear } from '../src/dados/semear.ts'
import { ingenuos } from './ingenuo.ts'

const inicio = readFileSync('cliente/inicio.graphql', 'utf8')
const conhecidas = JSON.parse(readFileSync('consultas.json', 'utf8')) as Record<string, string>
const id = Object.entries(conhecidas).find(([, texto]) => texto.includes('Inicio'))![0]

async function cronometrar(fazer: () => Promise<unknown>, vezes: number) {
  for (let i = 0; i < Math.min(vezes, 20); i++) await fazer()
  const tempos: number[] = []
  for (let i = 0; i < vezes; i++) {
    const comeco = performance.now()
    await fazer()
    tempos.push(performance.now() - comeco)
  }
  return Number(tempos.sort((a, b) => a - b)[vezes >> 1]!.toFixed(1))
}

const tabela = []
for (const demora of [0, 2]) {
  for (const jeito of ['um por um', 'em lote'] as const) {
    const banco = abrirBanco(':memory:', { demora })
    semear(banco)
    const repositorio = criarRepositorio(banco)
    let pedir: () => Promise<unknown>
    if (jeito === 'em lote') {
      const executar = criarExecutor({ repositorio, conhecidas })
      pedir = () => executar({ id }, null)
    } else {
      const schema = montarSchema()
      for (const [nome, campos] of Object.entries(ingenuos(banco))) {
        const tipo = schema.getType(nome)
        if (isObjectType(tipo)) for (const [campo, resolver] of Object.entries(campos)) tipo.getFields()[campo]!.resolve = resolver as never
      }
      const document = parse(inicio)
      pedir = async () => execute({ schema, document, contextValue: { leitor: null, repositorio, carregar: criarCarregadores(repositorio, null) } })
    }
    await pedir()
    const { consultas, linhas } = banco.contas
    tabela.push({ jeito, 'demora do banco': `${demora} ms`, consultas, linhas, 'resposta (ms)': await cronometrar(pedir, demora ? 20 : 100) })
  }
}
console.table(tabela)

// Página profunda: pular 90 mil linhas ou começar no ponto certo?
const grande = abrirBanco()
semear(grande, { filmes: 100_000, criticasPorFilme: 1, usuarios: 10 })
const [marca] = await grande.consultar<{ ordem: number; id: number }>('SELECT ordem, id FROM filmes ORDER BY ordem DESC, id DESC LIMIT 1 OFFSET 89999')
const repositorio = criarRepositorio(grande)
console.table([
  { jeito: 'OFFSET 90000', ms: await cronometrar(() => grande.consultar('SELECT * FROM filmes ORDER BY ordem DESC, id DESC LIMIT 20 OFFSET 90000'), 50) },
  { jeito: 'cursor', ms: await cronometrar(() => repositorio.melhores(null, 20, [marca!.ordem, marca!.id]), 50) },
])

// O que se economiza por já conhecer a consulta.
const schema = montarSchema()
const comeco = performance.now()
for (let i = 0; i < 2000; i++) validate(schema, parse(inicio))
console.log(`ler e conferir a consulta: ${((performance.now() - comeco) / 2000).toFixed(2)} ms por pedido, ou uma vez só, ao subir`)
console.log(`no pedido: ${JSON.stringify({ query: inicio }).length} letras com o texto, ${JSON.stringify({ id }).length} com o código`)
```

```text segunda de duas rodadas
┌─────────┬─────────────┬─────────────────┬───────────┬────────┬───────────────┐
│ (index) │ jeito       │ demora do banco │ consultas │ linhas │ resposta (ms) │
├─────────┼─────────────┼─────────────────┼───────────┼────────┼───────────────┤
│ 0       │ 'um por um' │ '0 ms'          │ 251       │ 401    │ 2.8           │
│ 1       │ 'em lote'   │ '0 ms'          │ 4         │ 444    │ 2.2           │
│ 2       │ 'um por um' │ '2 ms'          │ 251       │ 401    │ 58.9          │
│ 3       │ 'em lote'   │ '2 ms'          │ 4         │ 444    │ 8.7           │
└─────────┴─────────────┴─────────────────┴───────────┴────────┴───────────────┘
ler e conferir a consulta: 0.14 ms por pedido, ou uma vez só, ao subir
no pedido: 385 letras com o texto, 73 com o código
```

## O que os números dizem

**As duas primeiras linhas são um aviso.** Com o banco dentro do programa, 251 consultas custam quase o mesmo que 4. Quem medir só no próprio computador vai concluir que o lote não serve para nada.

**As duas últimas mostram a produção.** Imitamos um banco a 2 milissegundos, com dez ligações. As 251 idas formam fila: umas 25 levas de dez, uma atrás da outra. Em lote são três rodadas.

E há um custo que a tabela não mostra. Durante aqueles 59 milissegundos, um único visitante ocupou **todas as ligações**. O segundo visitante espera na porta.

## Uma vigia que não depende do relógio

Tempo varia com a máquina e com o dia. Quantidade de consultas, não. Por isso o teste mais importante do projeto não mede milissegundos:

```ts
assert.equal(banco.contas.consultas, 4)
```

Se alguém trocar um `carregar.usuarios.load` por uma busca direta, o número pula, e a mudança não entra.

> [!nao] Guardar respostas antes de arrumar as consultas
>
> Um cache na frente esconde o N+1 até a primeira visita depois que ele vence. Aí as 251 consultas voltam, todas juntas, na pior hora. Primeiro o lote, depois o cache.

> [!atencao] Limites desta medida
>
> A demora é imitada com uma pausa. Um banco real também gasta tempo para executar, e cinquenta itens num `IN` pesam mais do que um. Tudo rodou num computador só, com 16 processadores lógicos. Os tempos das duas rodadas diferiram em menos de 5%.
