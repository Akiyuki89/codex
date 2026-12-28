> [!definicao]
>
> Testar uma API GraphQL é testar **consultas**, e não funções soltas. O defeito mais comum mora na combinação: um campo certo, dentro de uma lista certa, que juntos vazam ou travam.

> [!analogia] O colete na piscina
>
> Todo barco tem coletes salva-vidas. O capitão cuidadoso não confia na etiqueta. Uma vez por ano ele **pula na piscina** com cada um. Os que afundam vão para o lixo ali, no raso, com sol e toalha por perto.

```animacao
colete-na-piscina-graphql
```

## A preparação

```ts testes/ajuda.ts
import { readFileSync } from 'node:fs'
import { criarExecutor, type Pedido } from '../src/api/executar.ts'
import { abrirBanco } from '../src/dados/banco.ts'
import { criarRepositorio } from '../src/dados/repositorio.ts'
import { semear } from '../src/dados/semear.ts'
import type { Leitor } from '../src/dominio/critica.ts'

export const conhecidas = JSON.parse(readFileSync('consultas.json', 'utf8')) as Record<string, string>
export const idDe = (nome: string) => Object.entries(conhecidas).find(([, texto]) => texto.includes(nome))![0]

/** Um catálogo pequeno, na memória, só deste teste. */
export function catalogo(opcoes: { aberto?: boolean; limite?: number; demora?: number } = {}) {
  const banco = abrirBanco(':memory:', { demora: opcoes.demora })
  semear(banco, { filmes: 120, criticasPorFilme: 12, usuarios: 200 })
  const repositorio = criarRepositorio(banco)
  const reclamacoes: unknown[] = []
  const executar = criarExecutor({ aberto: true, ...opcoes, repositorio, conhecidas, reclamar: (_, erro) => reclamacoes.push(erro) })
  /** A resposta como chega do outro lado: passada por JSON. */
  const pedir = async (pedido: Pedido | string, leitor: Leitor = null) => {
    const { corpo } = await executar(typeof pedido === 'string' ? { query: pedido } : pedido, leitor)
    return JSON.parse(JSON.stringify(corpo))
  }
  return { banco, repositorio, executar, pedir, reclamacoes }
}
export const visitante = null
export const leitor = (id: number): Leitor => ({ id, moderador: false })
export const moderacao: Leitor = { id: 1, moderador: true }
```

O banco na memória nasce e morre com o teste. Nenhum depende do que o outro deixou.

## O que o catálogo promete

```ts testes/catalogo.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalogo, idDe, leitor, moderacao, visitante } from './ajuda.ts'

test('a página inicial, com 50 filmes e 150 críticas, custa quatro consultas', async () => {
  const { banco, pedir } = catalogo()
  const { data, errors } = await pedir({ id: idDe('Inicio') })
  assert.equal(errors, undefined)
  assert.equal(data.filmes.edges.length, 50)
  assert.equal(data.filmes.edges[0].node.criticas.edges.length, 3)
  // O lote volta fora de ordem do banco. Cada filme tem de ficar com a sua diretora.
  for (const { node } of data.filmes.edges) assert.equal(node.diretor.nome, `Diretora ${node.id}`)
  assert.equal(banco.contas.consultas, 4)
})

test('andar de página em página mostra cada filme uma vez, mesmo com notas empatadas', async () => {
  const { pedir } = catalogo()
  const vistos: number[] = []
  let after: string | null = null
  do {
    const { data } = await pedir({ query: 'query($a: String) { filmes(first: 7, after: $a) { edges { node { id nota } } pageInfo { hasNextPage endCursor } } }', variables: { a: after } })
    vistos.push(...data.filmes.edges.map((e: { node: { id: string } }) => Number(e.node.id)))
    after = data.filmes.pageInfo.hasNextPage ? data.filmes.pageInfo.endCursor : null
  } while (after)
  assert.equal(vistos.length, 120)
  assert.equal(new Set(vistos).size, 120)
})

test('uma crítica nova no topo não repete nem pula ninguém na página seguinte', async () => {
  const { pedir } = catalogo()
  const pagina = 'query($a: String) { filme(id: 7) { criticas(first: 5, after: $a) { edges { node { id } } pageInfo { endCursor } } } }'
  const ids = (r: { data: { filme: { criticas: { edges: { node: { id: string } }[] } } } }) => r.data.filme.criticas.edges.map((e) => e.node.id)
  const inteira = ids(await pedir('{ filme(id: 7) { criticas(first: 12) { edges { node { id } } } } }'))
  const primeira = await pedir({ query: pagina })
  await pedir({ id: idDe('Criticar'), variables: { entrada: { filmeId: '7', nota: 10, texto: 'Vi ontem e adorei o final.' } } }, leitor(150))
  const segunda = await pedir({ query: pagina, variables: { a: primeira.data.filme.criticas.pageInfo.endCursor } })
  assert.deepEqual([...ids(primeira), ...ids(segunda)], inteira.slice(0, 10))
})

test('o e-mail e as denúncias só aparecem para quem pode', async () => {
  const { pedir } = catalogo()
  const consulta = '{ filme(id: 1) { criticas(first: 12) { edges { node { denuncias autor { id email } } } } } }'
  type No = { node: { denuncias: number | null; autor: { id: string; email: string | null } } }
  const ver = async (quem: Parameters<typeof pedir>[1]) => ((await pedir(consulta, quem)).data.filme.criticas.edges as No[]).map((e) => e.node)
  assert.ok((await ver(visitante)).every((c) => c.denuncias === null && c.autor.email === null))
  const [algum] = await ver(visitante)
  const dono = Number(algum!.autor.id)
  for (const c of await ver(leitor(dono))) assert.equal(c.autor.email !== null, Number(c.autor.id) === dono)
  assert.ok((await ver(moderacao)).every((c) => c.denuncias !== null && c.autor.email !== null))
})

test('criticar duas vezes troca a nota, e a média acompanha', async () => {
  const { banco, pedir } = catalogo()
  const criticar = (nota: number) => pedir({ id: idDe('Criticar'), variables: { entrada: { filmeId: '25', nota, texto: 'Um filme que faltava ver.' } } }, leitor(9))
  assert.deepEqual((await criticar(4)).data.criticar.critica.filme, { nota: 4, quantasCriticas: 1 })
  assert.deepEqual((await criticar(9)).data.criticar.critica.filme, { nota: 9, quantasCriticas: 1 })
  const duas = await pedir({
    query: 'mutation($a: CriticarEntrada!, $b: CriticarEntrada!) { a: criticar(entrada: $a) { critica { filme { nota } } } b: criticar(entrada: $b) { critica { filme { nota } } } }',
    variables: { a: { filmeId: '25', nota: 2, texto: 'Mudei de ideia de novo.' }, b: { filmeId: '25', nota: 6, texto: 'Agora é a opinião final.' } },
  }, leitor(9))
  assert.deepEqual([duas.data.a.critica.filme.nota, duas.data.b.critica.filme.nota], [2, 6])
  const { errado } = banco.db.prepare(`SELECT count(*) AS errado FROM filmes f WHERE soma <> (SELECT coalesce(sum(nota), 0) FROM criticas WHERE filme_id = f.id)`).get() as { errado: number }
  assert.equal(errado, 0)
})

test('erro de preenchimento é resposta, e visitante não critica', async () => {
  const { pedir } = catalogo()
  const pedido = { id: idDe('Criticar'), variables: { entrada: { filmeId: '1', nota: 11, texto: 'curto' } } }
  const { data } = await pedir(pedido, leitor(9))
  assert.deepEqual(data.criticar.problemas.map((p: { campo: string }) => p.campo), ['nota', 'texto'])
  assert.equal((await pedir(pedido, visitante)).errors[0].extensions.code, 'SEM_LOGIN')
})
```

## O que ele recusa

```ts testes/defesas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarExecutor } from '../src/api/executar.ts'
import { abrirServidor } from '../src/api/servidor.ts'
import { catalogo, conhecidas, idDe, visitante } from './ajuda.ts'

test('uma consulta cara é recusada sem tocar no banco', async () => {
  const { banco, executar } = catalogo()
  const { status, corpo, custo } = await executar({ query: '{ filmes(first: 100) { edges { node { criticas(first: 100) { edges { node { filme { criticas(first: 100) { edges { node { texto } } } } } } } } } } }' }, visitante)
  assert.equal(status, 400)
  assert.equal(corpo.errors![0]!.extensions!.code, 'CARA_DEMAIS')
  assert.ok(custo > 1_000_000)
  assert.equal(banco.contas.consultas, 0)
})

test('apelidos, fragmentos e variáveis não escondem o custo', async () => {
  const { executar } = catalogo({ limite: 1e9 })
  const custo = async (query: string, variables = {}) => (await executar({ query, variables }, visitante)).custo
  const uma = await custo('{ a: filmes(first: 50) { edges { node { id } } } }')
  assert.equal(await custo('{ a: filmes(first: 50) { edges { node { id } } } b: filmes(first: 50) { edges { node { id } } } }'), uma * 2)
  assert.equal(await custo('query($n: Int!) { filmes(first: $n) { ...F } } fragment F on FilmesConnection { edges { ... { node { id } } } }', { n: 50 }), uma)
  assert.equal(await custo('query($n: Int! = 50) { filmes(first: $n) { edges { node { id } } } }'), uma)
})

test('fechado, só entra o que foi publicado com o aplicativo', async () => {
  const { pedir } = catalogo({ aberto: false })
  assert.equal((await pedir('{ filmes { edges { node { titulo } } } }')).errors[0].extensions.code, 'CONSULTA_DESCONHECIDA')
  assert.equal((await pedir({ id: idDe('PaginaDoFilme'), variables: { id: '1' } })).data.filme.titulo, 'Filme 1')
})

test('uma consulta publicada que não combina com o schema impede o servidor de subir', () => {
  const { repositorio } = catalogo()
  assert.throws(() => criarExecutor({ repositorio, conhecidas: { ...conhecidas, x: '{ filmes { edges { node { sinopse } } } }' } }))
})

test('um defeito nosso não conta segredos para quem pediu', async () => {
  const { banco, pedir, reclamacoes } = catalogo()
  banco.db.exec('ALTER TABLE pessoas RENAME TO outra')
  const { data, errors } = await pedir('{ filme(id: 1) { titulo } eu { nome } outro: filme(id: 1) { diretor { nome } } }')
  assert.equal(errors[0].message, 'Algo falhou aqui dentro.')
  assert.doesNotMatch(JSON.stringify(errors), /pessoas|SQL/)
  assert.match(String(reclamacoes[0]), /pessoas/)
  assert.equal(data.filme.titulo, 'Filme 1', 'o resto da resposta continua valendo')
})

test('cursor inventado e página exagerada têm resposta clara', async () => {
  const { pedir } = catalogo()
  assert.equal((await pedir('{ filmes(after: "abacaxi") { edges { cursor } } }')).errors[0].extensions.code, 'CURSOR_INVALIDO')
  assert.equal((await pedir('{ filmes(first: 101) { edges { cursor } } }')).errors[0].extensions.code, 'PAGINA_INVALIDA')
})

test('pela porta: sessão, tipo errado, corpo gigante e prazo', async (t) => {
  const { executar, repositorio } = catalogo({ demora: 60 })
  const servidor = await abrirServidor({ executar, repositorio, prazo: 150 })
  t.after(servidor.fechar)
  const mandar = (corpo: unknown, cabecalhos = {}) => fetch(servidor.endereco, { method: 'POST', headers: { 'content-type': 'application/json', ...cabecalhos }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) })
  const eu = await mandar({ query: '{ eu { nome } }' }, { authorization: 'Bearer sessao-7' })
  assert.deepEqual(await eu.json(), { data: { eu: { nome: 'Leitor 7' } } })
  assert.equal((await mandar('query=a', { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await mandar('{')).status, 400)
  assert.equal((await mandar({ query: 'a'.repeat(40_000) })).status, 413)
  assert.equal((await mandar({ id: idDe('Inicio') })).status, 503, 'três rodadas de 60 ms não cabem em 150')
})
```

## A porta

```ts src/api/servidor.ts
import { createServer, type IncomingMessage } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { Repositorio } from '../dados/repositorio.ts'
import type { Leitor } from '../dominio/critica.ts'
import type { criarExecutor, Pedido } from './executar.ts'

const MAIOR_CORPO = 32 * 1024

async function lerCorpo(pedido: IncomingMessage): Promise<string | null> {
  const partes: Buffer[] = []
  let tamanho = 0
  for await (const parte of pedido) {
    tamanho += parte.length
    if (tamanho > MAIOR_CORPO) return null
    partes.push(parte)
  }
  return Buffer.concat(partes).toString()
}

/** Uma porta só. Quem é a pessoa se decide aqui, antes da consulta. O que ela pode ver, em cada campo. */
export async function abrirServidor({ executar, repositorio, porta = 0, prazo = 3000 }: { executar: ReturnType<typeof criarExecutor>; repositorio: Repositorio; porta?: number; prazo?: number }) {
  async function quemE(pedido: IncomingMessage): Promise<Leitor> {
    const senha = pedido.headers.authorization?.match(/^Bearer (\S{1,200})$/)?.[1]
    const usuario = senha ? await repositorio.usuarioDaSessao(senha) : null
    return usuario && { id: usuario.id, moderador: usuario.moderador === 1 }
  }
  const http = createServer(async (pedido, resposta) => {
    const responder = (status: number, corpo: unknown) => resposta.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(corpo))
    const negar = (status: number, message: string) => responder(status, { errors: [{ message }] })
    try {
      if (pedido.url !== '/graphql') return negar(404, 'nada aqui')
      // Exigir este tipo impede que um formulário de outro site faça o pedido em nome da pessoa.
      if (pedido.method !== 'POST' || !pedido.headers['content-type']?.startsWith('application/json')) return negar(415, 'use POST com application/json')
      const texto = await lerCorpo(pedido)
      if (texto === null) return negar(413, 'pedido grande demais')
      let corpo: Pedido
      try {
        corpo = JSON.parse(texto) as Pedido
      } catch {
        return negar(400, 'JSON inválido')
      }
      if (typeof corpo !== 'object' || corpo === null || Array.isArray(corpo)) return negar(400, 'mande um pedido por vez')
      const desistiu = new AbortController()
      resposta.on('close', () => desistiu.abort())
      const sinal = AbortSignal.any([desistiu.signal, AbortSignal.timeout(prazo)])
      const { status, corpo: volta, custo } = await executar(corpo, await quemE(pedido), sinal)
      resposta.setHeader('x-custo', custo)
      responder(status, volta)
    } catch (erro) {
      console.error(erro)
      if (!resposta.headersSent) negar(500, 'algo falhou aqui dentro')
    }
  })
  await new Promise<void>((pronto) => http.listen(porta, '127.0.0.1', pronto))
  return { endereco: `http://127.0.0.1:${(http.address() as AddressInfo).port}/graphql`, fechar: () => new Promise<void>((pronto) => http.close(() => pronto())) }
}
```

Três conferências vêm antes de qualquer consulta:

- **Só `application/json`.** Um formulário escondido em outro site não consegue mandar esse tipo sem pedir licença ao navegador.
- **No máximo 32 KB.** O corpo é cortado enquanto chega, e não depois.
- **Um prazo.** Se passar de 3 segundos, ou se a pessoa fechar a página, o sinal cancela a execução.

O prazo tem um limite: a consulta que já está no banco termina. O que o sinal evita são as **próximas**.

## Quem testa os testes

Plantamos nove defeitos. Dois escaparam na primeira vez:

- **Lote fora de ordem.** Os filmes ficavam com a diretora errada, e nenhum teste olhava. Agora ele confere filme por filme.
- **Média velha depois de criticar.** Só aparecia com duas críticas no mesmo pedido. Agora há um pedido assim.

Os outros sete: buscar o autor fora do lote, abrir o e-mail, tirar o desempate do cursor, não multiplicar o custo, deixar o fragmento de graça, mostrar o erro do banco e contar a crítica em dobro.

## Antes de publicar

- [ ] `npm run tipos` e `npm test` passam.
- [ ] `ABERTO` não está ligado em produção.
- [ ] `consultas.json` foi gerado na mesma entrega do aplicativo, e as listas antigas continuam aceitas.
- [ ] A conexão é HTTPS.
- [ ] As sessões têm validade. Aqui, `sessao-7` é só para teste.
- [ ] Há um limite de pedidos por pessoa, além do limite por consulta.
- [ ] O registro guarda o nome da operação, o custo, o tempo e o código do erro.
- [ ] Existe cópia de segurança do banco, e ela já foi restaurada uma vez.

## Para ir além

1. **Vigia do schema.** Guarde o schema publicado e use `findBreakingChanges` para barrar uma mudança que quebre aplicativos antigos.
2. **Denunciar.** Crie a ação de denunciar uma crítica. Uma pessoa pode denunciar a mesma duas vezes? O que ela vê depois?
3. **Busca por título.** O SQLite tem busca de texto, chamada FTS5. Como fica o cursor quando a ordem é a relevância?

> [!atencao] O que ficou de fora
>
> A tela do aplicativo, o cadastro de pessoas, o cache e as novidades ao vivo. O banco é o SQLite, num arquivo: ótimo para um servidor, e não para vários. Nada foi publicado na internet, e nenhuma medida usou um banco pela rede de verdade.
