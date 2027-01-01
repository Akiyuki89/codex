> [!definicao]
>
> Esta página é para **consultar**. Cada bloco traz a escrita, e os links levam ao artigo que explica.

> [!analogia] A cola na parede da doca
>
> Ninguém aprende o serviço com ela. Mas, com a caixa na mão, ninguém quer um livro: quer **a linha certa**, à altura dos olhos.

## Tipos básicos

```ts basicos.ts
let codigo: string = 'A1'
let peso: number = 4.5
let fragil: boolean = true
let nada: null = null

let lista: string[] = ['A1', 'B2']
let fixa: readonly string[] = ['norte', 'sul']
let par: [codigo: string, peso: number] = ['A1', 4]
let talvez: [string, number?] = ['A1']

let qualquer: any = 4
let lacrada: unknown = 4
let zona: 'norte' | 'sul' = 'sul'
```

| Tipo | Lembre |
| --- | --- |
| [`any`](/conceitos/any-no-typescript) | Desliga a conferência. Evite |
| [`unknown`](/conceitos/unknown-no-typescript) | Pergunte antes de usar |
| [`never`](/conceitos/never-no-typescript) | Não acontece |
| [`void`](/conceitos/void-no-typescript) | O retorno não importa |
| [`object`](/conceitos/object-e-chaves-vazias) | Tudo que não é texto, número e afins |

## Objetos

```ts objetos.ts
interface Caixa {
  readonly codigo: string
  peso: number
  nota?: string
  abrir(): void
}

interface Refrigerada extends Caixa {
  graus: number
}

type Ponto = { x: number; y: number }
type Pesos = { [codigo: string]: number }
type Taxas = Record<'norte' | 'sul', number>
type Cheia = Ponto & { z: number }
```

[`type` ou `interface`](/conceitos/type-ou-interface)? Objetos: `interface`. Uniões e contas com tipos: `type`.

## Funções

```ts funcoes.ts
function frete(peso: number, urgente = false, nota?: string): number {
  return urgente ? peso * 2 : peso
}

const dobrar = (peso: number): number => peso * 2
const somar = (...pesos: number[]) => pesos.reduce((a, b) => a + b, 0)
const buscar = async (codigo: string): Promise<string> => codigo

type Conta = (peso: number) => number

function criar({ codigo, peso = 1 }: { codigo: string; peso?: number }) {
  return { codigo, peso }
}

function ler(valor: string): string
function ler(valor: number): number
function ler(valor: string | number) {
  return valor
}
```

## Uniões e estreitamento

```ts unioes.ts
type Volume = { tipo: 'caixa'; peso: number } | { tipo: 'carta' }

function preco(volume: Volume): number {
  switch (volume.tipo) {
    case 'caixa':
      return volume.peso * 3
    case 'carta':
      return 2
    default:
      return volume satisfies never
  }
}

const ehTexto = (valor: unknown): valor is string => typeof valor === 'string'

declare const caixa: { nota?: { numero: string } } | undefined
const numero = caixa?.nota?.numero ?? 'sem nota'
const certeza = caixa!.nota!.numero // promessa sua, sem conferência
```

| Pergunta | Para |
| --- | --- |
| `typeof x === 'string'` | [Texto, número, função](/conceitos/typeof-no-narrowing) |
| `x instanceof Date` | [Objeto de uma classe](/conceitos/instanceof-no-typescript) |
| `'peso' in x` | [Objeto com um campo](/conceitos/in-no-typescript) |
| `x === null`, `x != null` | [Ausência](/conceitos/igualdade-e-truthiness) |
| `Array.isArray(x)` | Lista |
| `x.tipo === 'caixa'` | [União discriminada](/conceitos/unioes-discriminadas) |

## Generics

```ts generics.ts
function ultimo<T>(fila: T[]): T | undefined {
  return fila.at(-1)
}

function ler<T, K extends keyof T>(objeto: T, campo: K): T[K] {
  return objeto[campo]
}

type Resposta<T = unknown> = { status: number; dados: T }

class Prateleira<T extends { codigo: string }> {
  itens: T[] = []
}

const fixo = <const T,>(valor: T) => valor
```

## Tipos a partir de outros

```ts derivados.ts
const taxas = { norte: 30, sul: 12 } as const
const zonas = ['norte', 'sul'] as const

type Taxas = typeof taxas
type Zona = keyof typeof taxas
type Item = (typeof zonas)[number]
type Valor = Taxas[Zona]

type Opcional<T> = { [K in keyof T]?: T[K] }
type Leitores<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] }
type ItemDe<T> = T extends readonly (infer I)[] ? I : never
type Codigo = `caixa-${number}`

const rotas = { inicio: '/' } satisfies Record<string, `/${string}`>
```

## Classes

```ts classes.ts
abstract class Entrega {
  static total = 0
  #segredo = 1
  protected passos: string[] = []
  readonly nome: string

  constructor(nome: string) {
    this.nome = nome
  }

  abstract transportar(): void

  get resumo() {
    return `${this.nome}: ${this.passos.length + this.#segredo}`
  }
}

class Moto extends Entrega {
  override transportar() {
    this.passos.push('avenida')
  }
}
```

## Módulos

| Escrita | Traz |
| --- | --- |
| `import { frete } from './frete.ts'` | O valor |
| `import type { Caixa } from './caixa.ts'` | Só o tipo |
| `import { frete, type Caixa } from './x.ts'` | Os dois |
| `export type { Caixa } from './caixa.ts'` | Repassa o tipo |

```text saída
todos os blocos acima compilam
```

## Comandos

| Comando | Faz |
| --- | --- |
| `npx tsc --init` | Cria o tsconfig |
| `npx tsc --noEmit` | Só confere |
| `npx tsc --watch` | Confere a cada mudança |
| `npx tsc --build` | Constrói projetos ligados |
| `npx tsc --showConfig` | Mostra a configuração final |
| `node arquivo.ts` | Roda, apagando os tipos, sem conferir |

> [!atencao] Compilar não é estar certo
>
> O TypeScript confere os **tipos**. O que chega de fora, e as regras do negócio, continuam pedindo validação e testes.
