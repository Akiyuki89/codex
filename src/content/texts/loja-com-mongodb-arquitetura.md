> [!definicao]
>
> **Arquitetura limpa** é uma regra de dependência: o código de fora conhece o de dentro, e nunca o contrário. No centro ficam as regras da loja. O banco, a rede e o relógio ficam na borda e podem ser trocados.

> [!analogia] A partitura e a orquestra
>
> A partitura diz **quais notas** tocar e quando. Ela não sabe se o violino é novo ou emprestado. Trocar de violinista não muda a música. O domínio é a partitura, e o MongoDB é um dos músicos.

```animacao
partitura-e-orquestra-mongodb
```

## Quem conhece quem

| Pasta | Pode conhecer | Nunca conhece |
| --- | --- | --- |
| `dominio` | Só a si mesma | Banco, rede, relógio |
| `aplicacao` | `dominio` e as portas | MongoDB e HTTP |
| `infra` | Portas e `dominio` | `http` |
| `http` | A loja | MongoDB |
| `montar.ts` | Todos | Regra de negócio |

## As portas

Uma **porta** é uma lista de pedidos que a loja faz ao mundo. Ela diz o quê, e nunca como.

```ts src/aplicacao/portas.ts
import type { Pedido } from '../dominio/pedido.ts'
import type { Avaliacao, Produto } from '../dominio/produto.ts'

export type Pagina = Omit<Produto, '_id'> & {
  _id: string
  notas: { quantas: number; soma: number }
  ultimas: Omit<Avaliacao, 'produto'>[]
}
export type Busca = {
  categoria: string
  filtros: Record<string, string[]> // {cor: ["azul", "preto"], tamanho: ["42"]}
  depois?: { centavos: number; _id: string } // onde a página anterior parou
}
export type Resultado = {
  itens: Pick<Produto, '_id' | 'nome' | 'centavos'>[]
  facetas: Record<string, Record<string, number>> // {cor: {azul: 120, preto: 88}}
}

export interface Catalogo {
  guardar(produto: Produto): Promise<void>
  pagina(id: string): Promise<Pagina | null>
  buscar(busca: Busca): Promise<Resultado>
  /** Grava a avaliação e atualiza o resumo do produto, juntos. */
  avaliar(avaliacao: Avaliacao): Promise<void>
  /** Refaz as contagens de cada categoria inteira, usadas quando ninguém filtrou nada. */
  arrumarVitrines(): Promise<void>
}

export interface Estoque {
  /** Tira do estoque e grava o pedido, tudo ou nada. Repetir o mesmo pedido não tira de novo. */
  reservar(pedido: Pedido): Promise<void>
  pagar(pedido: string, agora: Date): Promise<boolean>
  /** Devolve ao estoque as reservas que passaram do prazo. */
  devolverVencidos(agora: Date): Promise<number>
}

export type Mudanca = { produto: string; nome: string; centavos: number; estoque: number }
export interface Mudancas {
  /** Entrega cada mudança na ordem. Depois de uma queda, continua de onde parou. */
  acompanhar(tratar: (mudanca: Mudanca) => void | Promise<void>, parar: AbortSignal): Promise<void>
}

/** Quem pediu para saber quando o produto voltar. */
export interface Interessados {
  registrar(produto: string, cliente: string): Promise<void>
  doProduto(produto: string): Promise<{ cliente: string; desde: Date }[]>
  retirar(produto: string, cliente: string): Promise<void>
}
export interface Mensageiro {
  avisar(chave: string, cliente: string, texto: string): Promise<void>
}
export type Relogio = () => Date
```

Nenhuma linha fala em coleção ou índice. Os comentários guardam as **promessas**: "tudo ou nada", "repetir não tira de novo", "continua de onde parou". Quem escrever outro adaptador precisa cumprir cada uma.

## O que a loja sabe fazer

```ts src/aplicacao/loja.ts
import { reservar, type Item } from '../dominio/pedido.ts'
import { conferirFicha, RegraQuebrada, type Avaliacao, type Produto } from '../dominio/produto.ts'
import type { Busca, Catalogo, Estoque, Interessados, Mensageiro, Mudanca, Relogio } from './portas.ts'

export function criarLoja({ catalogo, estoque, agora }: { catalogo: Catalogo; estoque: Estoque; agora: Relogio }) {
  return {
    async cadastrar(produto: Produto) {
      conferirFicha(produto)
      await catalogo.guardar(produto)
    },
    async pagina(id: string) {
      const pagina = await catalogo.pagina(id)
      if (!pagina) throw new RegraQuebrada('inexistente')
      return pagina
    },
    buscar: (busca: Busca) => catalogo.buscar(busca),

    async avaliar(avaliacao: Avaliacao) {
      if (![1, 2, 3, 4, 5].includes(avaliacao.nota)) throw new RegraQuebrada('nota')
      await catalogo.avaliar(avaliacao)
    },
    async reservar(id: string, cliente: string, itens: Item[]) {
      const pedido = reservar(id, cliente, itens, agora())
      await estoque.reservar(pedido)
      return pedido
    },
    async pagar(id: string) {
      if (!(await estoque.pagar(id, agora()))) throw new RegraQuebrada('vencido')
    },
    arrumarVitrines: () => catalogo.arrumarVitrines(),
    devolverVencidos: () => estoque.devolverVencidos(agora()),
  }
}
export type Loja = ReturnType<typeof criarLoja>

/** O produto voltou? Avisa quem estava esperando, uma pessoa por vez. */
export const avisarInteressados = (interessados: Interessados, mensageiro: Mensageiro) => async (mudanca: Mudanca) => {
  if (mudanca.estoque === 0) return
  for (const { cliente, desde } of await interessados.doProduto(mudanca.produto)) {
    await mensageiro.avisar(`${mudanca.produto}|${cliente}|${desde.getTime()}`, cliente, `${mudanca.nome} voltou, com ${mudanca.estoque} unidades.`)
    await interessados.retirar(mudanca.produto, cliente)
  }
}
```

Repare no `agora`. A loja não olha o relógio do computador: ela **recebe** um. No teste, avançamos dez minutos sem esperar nenhum.

A função `avisarInteressados` manda a mensagem **antes** de riscar o nome da lista. Se o programa cair no meio, a pessoa recebe duas vezes. Na ordem contrária, poderia não receber nunca. A chave que vai junto permite ao serviço de mensagens reconhecer a repetição, a mesma ideia do [consumidor idempotente](/conceitos/consumidor-idempotente).

## O lugar que monta tudo

```ts src/montar.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { avisarInteressados, criarLoja } from './aplicacao/loja.ts'
import type { Mensageiro, Mudancas } from './aplicacao/portas.ts'
import { criarServidor } from './http/servidor.ts'
import { abrirBanco, preparar } from './infra/banco.ts'
import { catalogoNoMongo } from './infra/catalogo-no-mongo.ts'
import { estoqueNoMongo } from './infra/estoque-no-mongo.ts'
import { interessadosNoMongo } from './infra/interessados-no-mongo.ts'
import { mudancasNoMongo } from './infra/mudancas-no-mongo.ts'

async function montarBase(url: string, nome?: string, agora = () => new Date()) {
  const banco = await abrirBanco(url, nome)
  await preparar(banco)
  return { banco, loja: criarLoja({ catalogo: catalogoNoMongo(banco), estoque: estoqueNoMongo(banco), agora }) }
}

/** Se a conexão cair ou o tratamento falhar, espera um pouco e recomeça do marcador. */
async function insistir(mudancas: Mudancas, tratar: Parameters<Mudancas['acompanhar']>[0], parar: AbortSignal) {
  while (!parar.aborted) {
    try {
      await mudancas.acompanhar(tratar, parar)
    } catch (erro) {
      console.error('Mudanças:', (erro as Error).message)
      await esperar(1_000, undefined, { signal: parar }).catch(() => {})
    }
  }
}

/** O site: busca, página, pedidos e telas ao vivo. Pode haver vários. */
export async function montarSite(url: string, nome?: string) {
  const { banco, loja } = await montarBase(url, nome)
  const { servidor, publicar, fechar } = criarServidor(loja, interessadosNoMongo(banco))
  const parar = new AbortController()
  const ouvindo = insistir(mudancasNoMongo(banco), publicar, parar.signal)
  return {
    servidor,
    async fechar() {
      parar.abort()
      await Promise.all([fechar(), ouvindo])
      await banco.cliente.close()
    },
  }
}

/** O zelador: devolve reservas vencidas, refaz as contagens e avisa quem espera um produto. Um só basta. */
export async function montarZelador(url: string, mensageiro: Mensageiro, nome?: string) {
  const { banco, loja } = await montarBase(url, nome)
  return {
    async atender(parar: AbortSignal) {
      const semParar = (nome: string, fazer: () => Promise<unknown>) => () => fazer().catch((erro) => console.error(`${nome}:`, erro.message))
      const vitrines = semParar('Vitrines', loja.arrumarVitrines)
      const relogios = [setInterval(semParar('Reservas', loja.devolverVencidos), 5_000), setInterval(vitrines, 60_000)]
      await vitrines()
      await insistir(mudancasNoMongo(banco, 'zelador'), avisarInteressados(interessadosNoMongo(banco), mensageiro), parar)
      relogios.forEach(clearInterval)
      await banco.cliente.close()
    },
  }
}
```

É o único arquivo que conhece todas as peças. Os adaptadores que aparecem nele são o assunto dos próximos artigos. A função `insistir` cuida das quedas: registra o erro, espera um segundo e recomeça **de onde parou**.

> [!nao] Uma porta com cara de banco
>
> Uma porta com `find(filtro)` e `updateOne(campos)` é o MongoDB com outro nome. A regra vaza para quem chama, e trocar o adaptador vira ficção. Prefira verbos da loja: `reservar`, `avaliar`, `buscar`.

> [!atencao] O preço dessa separação
>
> São mais arquivos, e a primeira versão demora um pouco mais. Num cadastro simples de três telas, isso não se paga. Aqui há cinco perigos e dois programas dividindo as mesmas regras.
