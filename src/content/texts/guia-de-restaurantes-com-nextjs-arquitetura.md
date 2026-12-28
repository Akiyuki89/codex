> [!definicao]
>
> **Arquitetura limpa** num projeto Next.js é tratar o Next.js como **ferramenta de entrega**. Página, Server Action e cache ficam na beirada. O que é permitido, e a quem, fica no centro.

> [!analogia] A regra do jogo e o campo
>
> “A bola saiu, é lateral” vale no estádio, na quadra da escola e na praia. O campo muda, o juiz muda, a transmissão muda. **A regra não pergunta onde está.** Se ela dependesse do gramado, seria preciso reescrevê-la a cada estádio.

```animacao
regra-do-jogo-next
```

## Quem conhece quem

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | Esta nota é válida? Estes filtros existem? | Ninguém |
| `aplicacao` | O que acontece quando alguém avalia? | O domínio |
| `infra` | Como se grava e se confere uma senha? | As duas de cima |
| `app`, `consultas`, `acoes`, `sessao` | Como isso vira página, no Next.js? | Todas |

## O domínio

```ts src/dominio/restaurante.ts
export const BAIRROS = ['centro', 'jardins', 'mercado', 'porto', 'vila nova'] as const
export const COZINHAS = ['brasileira', 'italiana', 'japonesa', 'mexicana', 'vegetariana'] as const
export const ORDENS = ['nota', 'barato', 'nome'] as const
const MAX_PAGINA = 50

export type Restaurante = {
  slug: string
  nome: string
  bairro: string
  cozinha: string
  preco: number // de 1 a 4 cifrões
  descricao: string
  foto: string
  dono: string
  nota: number // média, com uma casa
  votos: number
}

export type Filtros = { bairro: string; cozinha: string; preco: number; ordem: string; pagina: number; texto: string }
type Busca = Record<string, string | string[] | undefined>

/**
 * Transforma qualquer endereço em filtros válidos. O que não conhecemos vira "sem filtro".
 * Endereços diferentes que pedem a mesma coisa saem iguais, e o cache agradece.
 */
export function lerFiltros(busca: Busca): Filtros {
  const texto = (nome: string) => String([busca[nome] ?? ''].flat()[0]).trim().toLowerCase()
  const escolha = (nome: string, opcoes: readonly string[]) => (opcoes.includes(texto(nome)) ? texto(nome) : '')
  const numero = (nome: string, max: number) => Math.min(max, Math.max(0, Math.trunc(Number(texto(nome))) || 0))
  return {
    bairro: escolha('bairro', BAIRROS),
    cozinha: escolha('cozinha', COZINHAS),
    preco: numero('preco', 4),
    ordem: escolha('ordem', ORDENS) || 'nota',
    pagina: numero('pagina', MAX_PAGINA) || 1,
    texto: texto('texto').slice(0, 40),
  }
}

export function paraEndereco(filtros: Filtros, mudar: Partial<Filtros> = {}): string {
  const { ordem, pagina, ...resto } = { ...filtros, ...mudar }
  const campos = { ...resto, ordem: ordem === 'nota' ? '' : ordem, pagina: pagina > 1 ? pagina : '' }
  const busca = new URLSearchParams(Object.entries(campos).flatMap(([k, v]) => (v ? [[k, String(v)]] : [])))
  return busca.size ? `/?${busca}` : '/'
}
```

O `lerFiltros` recebe o que vier no endereço e **sempre** devolve filtros válidos. `?bairro=PORTO`, `?bairro=porto&utm_source=jornal` e `?bairro=porto&pagina=-3` pedem a mesma coisa e saem iguais. O [artigo da busca](/conceitos/guia-de-restaurantes-com-nextjs-busca) mostra por que isso vale ouro.

```ts src/dominio/avaliacao.ts
export type Avaliacao = { restaurante: string; pessoa: string; nota: number; texto: string; quando: number }

export class RegraQuebrada extends Error {}

export function criarAvaliacao(a: Avaliacao, dono: string): Avaliacao {
  const texto = a.texto.trim()
  if (a.pessoa === dono) throw new RegraQuebrada('O dono não pode avaliar o próprio restaurante.')
  if (!Number.isInteger(a.nota) || a.nota < 1 || a.nota > 5) throw new RegraQuebrada('Escolha uma nota de 1 a 5.')
  if (texto.length < 10) throw new RegraQuebrada('Conte um pouco mais: pelo menos 10 letras.')
  if (texto.length > 500) throw new RegraQuebrada('Ficou longo: até 500 letras.')
  return { ...a, texto }
}

export type Ficha = { descricao: string; preco: number }

export function criarFicha({ descricao, preco }: Ficha): Ficha {
  if (descricao.trim().length < 10 || descricao.length > 300) throw new RegraQuebrada('A descrição vai de 10 a 300 letras.')
  if (!Number.isInteger(preco) || preco < 1 || preco > 4) throw new RegraQuebrada('O preço vai de 1 a 4 cifrões.')
  return { descricao: descricao.trim(), preco }
}
```

## As portas

```ts src/aplicacao/portas.ts
import type { Avaliacao, Ficha } from '../dominio/avaliacao.ts'

export interface Guia {
  donoDe(slug: string): Promise<string | null>
  /** Grava ou troca a avaliação da pessoa e acerta a média, tudo de uma vez. */
  guardarAvaliacao(avaliacao: Avaliacao): Promise<void>
  mudarFicha(slug: string, ficha: Ficha): Promise<void>
}

/** Quem guarda cópias prontas precisa saber o que ficou velho. */
export interface Avisos {
  restauranteMudou(slug: string): void
}

export interface Limite {
  /** Falso quando a mesma chave já passou vezes demais. */
  deixaPassar(chave: string): boolean
}
```

Repare em `Avisos`. A regra não diz “apague o cache da página tal”. Ela diz **“este restaurante mudou”**. Quem guarda cópias que se vire.

## Os casos de uso

```ts src/aplicacao/guia.ts
import { criarAvaliacao, criarFicha, RegraQuebrada, type Ficha } from '../dominio/avaliacao.ts'
import type { Avisos, Guia, Limite } from './portas.ts'

type Pecas = { guia: Guia; avisos: Avisos; limite: Limite; agora: () => number }

export function criarCasos({ guia, avisos, limite, agora }: Pecas) {
  async function dono(slug: string) {
    const quem = await guia.donoDe(slug)
    if (!quem) throw new RegraQuebrada('Esse restaurante não existe.')
    return quem
  }

  return {
    async avaliar(pessoa: string, slug: string, nota: number, texto: string) {
      if (!limite.deixaPassar(`avaliar:${pessoa}`)) throw new RegraQuebrada('Muitas avaliações seguidas. Espere um minuto.')
      const avaliacao = criarAvaliacao({ restaurante: slug, pessoa, nota, texto, quando: agora() }, await dono(slug))
      await guia.guardarAvaliacao(avaliacao)
      avisos.restauranteMudou(slug)
    },

    async mudarFicha(pessoa: string, slug: string, ficha: Ficha) {
      // O slug veio de um formulário, e formulário se edita. Quem decide é o banco.
      if ((await dono(slug)) !== pessoa) throw new RegraQuebrada('Esse restaurante não é seu.')
      await guia.mudarFicha(slug, criarFicha(ficha))
      avisos.restauranteMudou(slug)
    },
  }
}
```

Leia `mudarFicha` em voz alta: descobre o dono, compara com quem pediu, confere a ficha, grava e avisa. A comparação está **aqui**, e não no botão nem na página, porque o endereço de uma Server Action é público.

## A montagem

```ts src/montar.ts
import 'server-only'
import { revalidateTag, updateTag } from 'next/cache'
import { criarCasos } from './aplicacao/guia.ts'
import { abrirBanco, guiaNoSqlite } from './infra/banco.ts'
import { criarLimite } from './infra/limite.ts'
import { criarCracha } from './infra/senhas.ts'

// O único arquivo que conhece todas as peças. O "server-only" impede que ele vá parar no navegador.
export const banco = abrirBanco(process.env.BANCO ?? 'dados/guia.db')
export const guia = guiaNoSqlite(banco)
export const limiteDeEntrada = criarLimite(5)
export const cracha = criarCracha(process.env.SEGREDO)

export const casos = criarCasos({
  guia,
  limite: criarLimite(5),
  agora: Date.now,
  avisos: {
    restauranteMudou(slug) {
      updateTag(`restaurante:${slug}`) // quem avaliou vê a própria avaliação já na resposta
      revalidateTag('lista', 'max') // a busca pode mostrar a nota antiga por mais uma visita
    },
  },
})
```

As duas linhas de cache têm efeitos diferentes, explicados no [artigo das avaliações](/conceitos/guia-de-restaurantes-com-nextjs-avaliacoes).

## A prova de que a separação funciona

Este teste roda com `node --test`, sem Next.js, sem navegador e com o banco na memória:

```ts testes/regras.test.ts
test('dono não avalia o próprio restaurante, e só ele muda a ficha', async () => {
  const { guia, casos, mudaram } = novoGuia()
  const ficha = { descricao: 'Massa fresca todo dia.', preco: 3 }
  await assert.rejects(casos.avaliar('ana', 'cais', 5, 'Maravilhoso, recomendo!'), /dono/)
  await assert.rejects(casos.mudarFicha('bia', 'cais', ficha), /não é seu/)
  assert.deepEqual(mudaram, [])
  await casos.mudarFicha('ana', 'cais', ficha)
  assert.equal(guia.ficha('cais')!.preco, 3)
  assert.deepEqual(mudaram, ['cais'])
```

> [!nao] Regra dentro da Server Action
>
> Quando a conferência do dono mora na action, a próxima action que mexer na ficha precisa lembrar de repetir. Um dia alguém esquece. No caso de uso, não há caminho que passe por fora.

> [!atencao] Quantas camadas?
>
> Se o seu site só mostra conteúdo, `app/` e um arquivo de consultas bastam. A camada de casos de uso se paga quando há **escrita com regra**. Aqui são duas, e já evitou um teste com navegador para cada caso.
