> [!definicao]
>
> A **fronteira** é todo ponto em que um dado entra: a rede, um arquivo, o banco. Um **esquema** descreve o que esperamos. Ele recebe algo desconhecido e devolve um valor com tipo ou a lista do que está errado.

> [!analogia] A alfândega do aeroporto
>
> Na chegada, sua mala é aberta **uma vez**. O fiscal olha, carimba e pronto. Lá fora, ninguém mais pede para ver a mala: nem o taxista, nem o hotel. Se cada um conferisse, ninguém chegaria. Se ninguém conferisse, passaria de tudo.

```animacao
alfandega-do-aeroporto-typescript
```

## `unknown` em vez de `any`

`JSON.parse` devolve `any`, um tipo que aceita tudo e **desliga** o compilador. Nós o tratamos como `unknown`: também pode ser qualquer coisa, mas você não consegue usar antes de conferir.

```ts src/contrato/esquema.ts
/** Um esquema transforma dado desconhecido em T, ou anota por que não deu. */
export interface Esquema<T> {
  ler(dado: unknown, onde: string, erros: string[]): T | undefined
}
export type De<E> = E extends Esquema<infer T> ? T : never
type Campos = Record<string, Esquema<any>>
type Objeto<C extends Campos> = { [K in keyof C]: De<C[K]> }

export type Leitura<T> = { ok: true; valor: T } | { ok: false; erros: string[] }

export function ler<T>(esquema: Esquema<T>, dado: unknown): Leitura<T> {
  const erros: string[] = []
  const valor = esquema.ler(dado, '', erros)
  return erros.length > 0 || valor === undefined ? { ok: false, erros } : { ok: true, valor }
}

const simples = <T>(espera: string, serve: (d: unknown) => boolean): Esquema<T> => ({
  ler(dado, onde, erros) {
    if (serve(dado)) return dado as T
    erros.push(`${onde || 'corpo'}: esperava ${espera}`)
  },
})

export const texto = (max = 200) => simples<string>(`texto de 1 a ${max} letras`, (d) => typeof d === 'string' && d.length > 0 && d.length <= max)
export const logico = simples<boolean>('verdadeiro ou falso', (d) => typeof d === 'boolean')
// Sem o NoInfer, o contexto escolheria T por nós, e um `any` entraria escondido no contrato.
export const inteiro = <T extends number = number>(min: number, max: number): Esquema<NoInfer<T>> =>
  simples<T>(`inteiro de ${min} a ${max}`, (d) => Number.isInteger(d) && (d as number) >= min && (d as number) <= max)
export const opcao = <const O extends readonly string[]>(...opcoes: O) =>
  simples<O[number]>(opcoes.join(' ou '), (d) => opcoes.includes(d as string))

const ehObjeto = (d: unknown): d is Record<string, unknown> => typeof d === 'object' && d !== null && !Array.isArray(d)

export function objeto<C extends Campos>(campos: C): Esquema<Objeto<C>> {
  return {
    ler(dado, onde, erros) {
      if (!ehObjeto(dado)) return void erros.push(`${onde || 'corpo'}: esperava um objeto`)
      for (const nome of Object.keys(dado)) if (!Object.hasOwn(campos, nome)) erros.push(`${onde}/${nome}: campo desconhecido`)
      return Object.fromEntries(Object.entries(campos).map(([nome, e]) => [nome, e.ler(dado[nome], `${onde}/${nome}`, erros)])) as Objeto<C>
    },
  }
}

export function lista<T>(item: Esquema<T>, { min = 0, max = 1000 } = {}): Esquema<readonly T[]> {
  return {
    ler(dado, onde, erros) {
      if (!Array.isArray(dado) || dado.length < min || dado.length > max) {
        return void erros.push(`${onde || 'corpo'}: esperava lista de ${min} a ${max} itens`)
      }
      return dado.map((d, i) => item.ler(d, `${onde}/${i}`, erros) as T)
    },
  }
}

/** União discriminada: o valor de `chave` escolhe qual esquema vale. */
export function uniao<K extends string, C extends Record<string, Campos>>(chave: K, casos: C) {
  const prontos = Object.entries(casos).map(([nome, campos]) => [nome, objeto({ ...campos, [chave]: opcao(nome) })] as const)
  const mapa = new Map(prontos)
  type Uniao = { [N in keyof C & string]: { [P in K]: N } & Objeto<C[N]> }[keyof C & string]
  return {
    ler(dado, onde, erros) {
      const caso = ehObjeto(dado) ? mapa.get(String(dado[chave])) : undefined
      if (!caso) return void erros.push(`${onde}/${chave}: esperava ${[...mapa.keys()].join(' ou ')}`)
      return caso.ler(dado, onde, erros) as Uniao | undefined
    },
  } satisfies Esquema<Uniao>
}

/** Escolhe o esquema olhando qual campo está presente. */
export function porCampo<T>(casos: Record<string, () => Esquema<T>>): Esquema<T> {
  return {
    ler(dado, onde, erros) {
      const nome = ehObjeto(dado) ? Object.keys(casos).find((c) => c in dado) : undefined
      if (nome) return casos[nome]!().ler(dado, onde, erros)
      erros.push(`${onde || 'corpo'}: esperava um destes campos: ${Object.keys(casos).join(', ')}`)
    },
  }
}
```

O que olhar neste arquivo:

- **`De<E>`** faz o caminho de volta: dado um esquema, deduz o tipo do valor que ele entrega. A palavra `infer` quer dizer “descubra este pedaço”.
- **`Objeto<C>`** percorre os campos e deduz cada um. Um esquema com `peso` e `valor` vira um tipo com `peso` e `valor`.
- **`uniao`** escolhe o caso por um campo, como `tipo` ou `situacao`. O erro fala só do caso escolhido, e não de todos.
- **Os erros se acumulam.** Quem mandou três campos errados fica sabendo dos três de uma vez.

Bibliotecas como o Zod fazem isso e muito mais. Num sistema seu, use uma delas. Aqui, escrever as 80 linhas mostra que **não há mágica**: são funções e dedução de tipos.

## As formas deste projeto

```ts src/contrato/formas.ts
import type { Envio, Evento } from '../dominio/envio.ts'
import { type Centavos, type Gramas, type Milimetros, type Pacote, UFS } from '../dominio/medidas.ts'
import type { Condicao, Cotacao, Tabela } from '../dominio/regras.ts'
import { type Esquema, inteiro, lista, logico, objeto, opcao, porCampo, texto, uniao } from './esquema.ts'

const dinheiro = inteiro<Centavos>(0, 100_000_000)
const peso = inteiro<Gramas>(1, 1_000_000)
const lado = inteiro<Milimetros>(1, 5_000)
const uf = opcao(...UFS)

const lados: Esquema<Pacote['lados']> = {
  ler: (dado, onde, erros) => lista(lado, { min: 3, max: 3 }).ler(dado, onde, erros) as Pacote['lados'] | undefined,
}

// "satisfies" confere o esquema contra o tipo do domínio: mudou um, o outro reclama.
export const pacote = objeto({ uf, peso, lados, valor: dinheiro, fragil: logico }) satisfies Esquema<Pacote>

export const cotacao = objeto({
  servico: texto(),
  preco: dinheiro,
  prazoDias: inteiro(0, 90),
  aplicadas: lista(texto()),
}) satisfies Esquema<Cotacao>

const condicoes = lista<Condicao>({ ler: (...tudo) => condicao.ler(...tudo) }, { min: 1, max: 20 })
const condicao: Esquema<Condicao> = porCampo<Condicao>({
  todas: () => objeto({ todas: condicoes }),
  alguma: () => objeto({ alguma: condicoes }),
  nao: () => objeto({ nao: condicao }),
  em: () => objeto({ campo: opcao('uf'), em: lista(uf, { min: 1 }) }),
  igual: () => objeto({ campo: opcao('fragil'), igual: logico }),
  acimaDe: () => uniao('campo', { peso: { acimaDe: peso }, valor: { acimaDe: dinheiro } }),
  ate: () => uniao('campo', { peso: { ate: peso }, valor: { ate: dinheiro } }),
})

const efeito = uniao('tipo', {
  somar: { valor: dinheiro },
  porcentagem: { pontos: inteiro(-10_000, 10_000), sobre: opcao('frete', 'mercadoria') },
  gratis: {},
  recusar: { motivo: texto() },
})

export const tabela = objeto({
  versao: texto(),
  servicos: lista(
    objeto({
      id: texto(),
      destinos: lista(
        objeto({
          ufs: lista(uf, { min: 1 }),
          prazoDias: inteiro(0, 90),
          faixas: lista(objeto({ ate: peso, preco: dinheiro }), { min: 1 }),
        }),
        { min: 1 },
      ),
      regras: lista(objeto({ nome: texto(), quando: condicao, faca: efeito })),
    }),
    { min: 1 },
  ),
}) satisfies Esquema<Tabela>

const base = { id: texto(), pedido: texto(60), servico: texto(), preco: dinheiro }
const instante = inteiro(0, Number.MAX_SAFE_INTEGER)

export const envio = uniao('situacao', {
  contratado: base,
  coletado: { ...base, coletadoEm: instante },
  entregue: { ...base, coletadoEm: instante, entregueEm: instante, recebidoPor: texto() },
  extraviado: { ...base, coletadoEm: instante, indenizacao: dinheiro },
  cancelado: { ...base, motivo: texto() },
}) satisfies Esquema<Envio>

export const evento = uniao('tipo', {
  coletar: {},
  entregar: { recebidoPor: texto() },
  extraviar: { indenizacao: dinheiro },
  cancelar: { motivo: texto() },
}) satisfies Esquema<Evento>

export const contratacao = objeto({ pedido: texto(60), servico: texto(), precoVisto: dinheiro, pacote })
```

`satisfies Esquema<Pacote>` é a cola entre os dois mundos. Se o domínio ganhar um campo e o esquema não, esta linha deixa de compilar. E, ao contrário de `as`, ela **confere** sem mudar o tipo deduzido.

A resposta de um pedido errado diz onde está cada problema:

```text
/peso: esperava inteiro de 1 a 1000000
/lados: esperava lista de 3 a 3 itens
```

## O `any` que entrou escondido

A primeira versão de `inteiro` não tinha o `NoInfer`. Tudo compilava. O teste de tipos, porém, disse que a cotação não era igual à do domínio: `prazoDias` tinha virado `any`.

O motivo é sutil. `objeto` aceita `Esquema<any>` em cada campo. Sem um tipo escrito por nós, o compilador olhou para esse lugar e **deduziu** `T = any`. `NoInfer` proíbe a dedução a partir dali, e sobra o padrão, `number`.

Um `any` assim não dá erro nenhum. Ele só para de proteger, em silêncio. É por isso que os testes de tipo existem.

> [!nao] Conferir em toda parte
>
> Depois da fronteira, confie no tipo. Um `if (peso > 0)` em cada função do domínio esconde a regra no meio de desconfiança, e ninguém sabe mais quem é responsável por conferir.

> [!atencao] O banco também é fronteira
>
> O que está gravado foi escrito por uma versão antiga do programa, ou por alguém à mão. Por isso `envios-sqlite.ts` passa o que lê pelo mesmo esquema. Descobrir um registro estragado na leitura é ruim. Descobrir três contas depois é pior.
