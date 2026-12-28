> [!definicao]
>
> **Tornar o errado impossível de escrever** é usar os tipos para que a combinação sem sentido nem exista. O erro aparece no editor, e não numa fatura.

> [!analogia] O bilhete do cinema
>
> O bilhete tem três campos: filme, sessão e poltrona. A máquina só oferece **sessões daquele filme**. Você nunca sai com um bilhete para a sessão das três de um filme que só passa às oito. Ninguém confere na porta, porque a máquina não imprime o bilhete errado.

```animacao
bilhete-do-cinema-typescript
```

## Números com marca

`1590` são gramas ou centavos? Para o computador, tanto faz. Para a empresa, é a diferença entre um quilo e meio e quinze reais.

```ts src/dominio/medidas.ts
declare const marca: unique symbol
type Marcado<T, M extends string> = T & { readonly [marca]: M }

export type Centavos = Marcado<number, 'centavos'>
export type Gramas = Marcado<number, 'gramas'>
export type Milimetros = Marcado<number, 'milimetros'>

/** Só quem já conferiu o número usa estas três funções. */
export const centavos = (n: number) => n as Centavos
export const gramas = (n: number) => n as Gramas
export const milimetros = (n: number) => n as Milimetros

export const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
] as const
export type Uf = (typeof UFS)[number]

export interface Pacote {
  uf: Uf
  peso: Gramas
  lados: readonly [Milimetros, Milimetros, Milimetros]
  valor: Centavos
  fragil: boolean
}

/** Caixa grande e leve ocupa lugar no caminhão: cobra-se o maior entre o peso e o volume. */
export function pesoCobrado({ peso, lados: [a, b, c] }: Pacote): Gramas {
  return gramas(Math.max(peso, Math.ceil((a * b * c) / 6000)))
}
```

`Marcado` cola uma etiqueta que só existe para o compilador. Na execução, `Centavos` é um número comum e não custa nada. Quem recebe `Centavos` recusa `Gramas`.

`UFS` com `as const` faz duas coisas de uma vez: é a lista usada pelo programa e, por `(typeof UFS)[number]`, o tipo com os 27 estados.

## Perguntas que fazem sentido

Uma regra tem um **quando** e um **faça**.

```ts src/dominio/regras.ts
import type { Centavos, Gramas, Uf } from './medidas.ts'

/** O que uma regra pode perguntar sobre o pacote. */
export interface Campos {
  uf: Uf
  peso: Gramas
  valor: Centavos
  fragil: boolean
}

/** Cada tipo de campo só aceita as comparações que fazem sentido para ele. */
type Comparacao<V> = [V] extends [boolean] ? { igual: V } : [V] extends [number] ? { acimaDe: V } | { ate: V } : { em: readonly V[] }

type Pergunta = { [C in keyof Campos]: { campo: C } & Comparacao<Campos[C]> }[keyof Campos]

export type Condicao = Pergunta | { todas: readonly Condicao[] } | { alguma: readonly Condicao[] } | { nao: Condicao }

export type Efeito =
  | { tipo: 'somar'; valor: Centavos }
  | { tipo: 'porcentagem'; pontos: number; sobre: 'frete' | 'mercadoria' }
  | { tipo: 'gratis' }
  | { tipo: 'recusar'; motivo: string }

export interface Regra {
  nome: string
  quando: Condicao
  faca: Efeito
}

/** `ate` 1000 e `preco` 1590: até um quilo custa R$ 15,90. */
export interface Faixa {
  ate: Gramas
  preco: Centavos
}

export interface Destino {
  ufs: readonly Uf[]
  prazoDias: number
  faixas: readonly Faixa[]
}

export interface Servico {
  id: string
  destinos: readonly Destino[]
  regras: readonly Regra[]
}

export interface Tabela {
  versao: string
  servicos: readonly Servico[]
}

export interface Cotacao {
  servico: string
  preco: Centavos
  prazoDias: number
  aplicadas: readonly string[]
}
```

Leia `Pergunta` de dentro para fora:

1. `[C in keyof Campos]` passa por cada campo: `uf`, `peso`, `valor`, `fragil`.
2. `Comparacao<Campos[C]>` escolhe as comparações pelo tipo do campo. Número aceita “acima de” e “até”. Estado aceita “está nesta lista”. Verdadeiro ou falso aceita “é igual a”.
3. `[keyof Campos]` no fim junta tudo numa união.

Acrescente `distancia: Quilometros` em `Campos`, e as perguntas sobre distância passam a existir. O compilador para nos dois arquivos que ainda não sabem respondê-las: `calculo.ts` e `compilar.ts`.

## Efeitos completos

| Efeito | O que ele exige |
| --- | --- |
| `somar` | Um valor |
| `porcentagem` | Os pontos **e** a base: frete ou mercadoria |
| `gratis` | Nada |
| `recusar` | Um motivo |

Com um tipo só, cheio de campos opcionais, `{ tipo: 'porcentagem' }` compilaria, e alguém descobriria em produção que faltou a base.

## O teste que não roda

Como provar que o errado não compila? Escrevendo o errado, com uma marca:

```ts testes/tipos.ts
import { type Contrato, type Parametros, contrato } from '../src/contrato/contrato.ts'
import { criarCliente } from '../src/cliente/cliente.ts'
import type { De } from '../src/contrato/esquema.ts'
import type * as formas from '../src/contrato/formas.ts'
import type { Envio, Evento } from '../src/dominio/envio.ts'
import { type Centavos, type Pacote, centavos, gramas } from '../src/dominio/medidas.ts'
import type { Condicao, Cotacao, Efeito, Tabela } from '../src/dominio/regras.ts'

// Este arquivo nunca roda. O teste é o `tsc`: se uma linha marcada parar de dar erro, ele reclama.

type Igual<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
const conferir = <_T extends true>() => {}

// O esquema e o domínio dizem a mesma coisa, sem nenhum `any` no caminho.
conferir<Igual<De<typeof formas.pacote>, { [K in keyof Pacote]: Pacote[K] }>>()
conferir<Igual<De<typeof formas.cotacao>, { [K in keyof Cotacao]: Cotacao[K] }>>()
conferir<De<typeof formas.tabela> extends Tabela ? true : false>()
conferir<Igual<De<typeof formas.envio>['situacao'], Envio['situacao']>>()
conferir<Igual<De<typeof formas.evento>['tipo'], Evento['tipo']>>()
conferir<Igual<Parametros<'/envios/:id/eventos/:n'>, 'id' | 'n'>>()

// Combinação que não faz sentido não compila.
export const certas: Condicao[] = [{ campo: 'uf', em: ['SP'] }, { nao: { campo: 'peso', ate: gramas(1000) } }]
// @ts-expect-error estado não tem "acima de"
export const estadoMaior: Condicao = { campo: 'uf', acimaDe: 3 }
// @ts-expect-error SS não é um estado
export const estadoErrado: Condicao = { campo: 'uf', em: ['SS'] }
// @ts-expect-error porcentagem precisa dizer sobre o quê
export const semBase: Efeito = { tipo: 'porcentagem', pontos: 100 }
// @ts-expect-error gramas não são dinheiro
export const trocado: Centavos = gramas(1000)
// @ts-expect-error entrega sem quem recebeu
export const semRecebedor: Envio = { situacao: 'entregue', id: '1', pedido: 'a', servico: 'x', preco: centavos(1), coletadoEm: 1, entregueEm: 2 }

// O cliente sabe os argumentos e o resultado de cada rota.
export async function usar() {
  const cliente = criarCliente<Contrato>(contrato, 'http://x')
  // @ts-expect-error falta o corpo
  cliente.registrar({ id: '1' })
  // @ts-expect-error o parâmetro se chama id
  cliente.consultar({ codigo: '1' })
  const r = await cliente.consultar({ id: '1' })
  // @ts-expect-error antes de olhar "ok", não há valor
  r.valor
  if (r.ok && r.valor.situacao === 'entregue') conferir<Igual<typeof r.valor.recebidoPor, string>>()
}
```

`@ts-expect-error` inverte o jogo: se a linha de baixo **parar** de dar erro, o `tsc` reclama. No dia em que alguém trocar um tipo por `any` para “resolver rápido”, este arquivo acende.

`Igual` compara dois tipos por inteiro. Ele já pegou um defeito neste projeto: um `any` escondido no prazo da cotação. A história está no [artigo da fronteira](/conceitos/motor-de-frete-em-typescript-fronteira).

> [!nao] Marcar com `as` em qualquer lugar
>
> `peso as Centavos` desliga a proteção. As funções `gramas` e `centavos` existem para que a conversão tenha um lugar conhecido, fácil de procurar: a fronteira e as contas do domínio.

> [!atencao] Quando parar
>
> Dá para fazer o compilador conferir até se as faixas de peso estão em ordem. O tipo ficaria ilegível, e a tabela vem de um arquivo que o compilador nem vê. Use tipos para a **forma** e código comum para o **conteúdo**.
