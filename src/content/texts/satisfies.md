> [!definicao]
>
> **`satisfies`** ("satisfaz") pergunta ao conferente: "este valor cumpre aquele tipo?". Se não cumprir, dá erro. Se cumprir, o valor **continua com o tipo exato** que já tinha, sem ser trocado pelo tipo mais largo.

> [!analogia] Vistoria sem trocar a etiqueta
>
> A lei exige que todo volume tenha peso e destino. Um fiscal antigo **trocava** a etiqueta detalhada por uma genérica: "volume conforme". Perdia-se a informação. O fiscal novo confere as exigências, diz "está certo" e **deixa a etiqueta original**, com a cor, o lote e tudo.

```animacao
vistoria-sem-trocar-ts
```

## O dilema

Uma tabela de cores. Cada cor é um texto **ou** uma lista com três números:

```ts anotada.ts
type Cor = string | [number, number, number]

const cores: Record<string, Cor> = {
  fragil: 'vermelho',
  urgente: [255, 200, 0],
}

cores.fragil.toUpperCase()
cores.naoExiste
```

O resultado:

```text saída
anotada.ts:8:14 - error TS2339: Property 'toUpperCase' does not exist on type 'Cor'.
  Property 'toUpperCase' does not exist on type '[number, number, number]'.

8 cores.fragil.toUpperCase()
               ~~~~~~~~~~~
```

Com a anotação, o TypeScript **esqueceu** que `fragil` era um texto. E aceitou `naoExiste` sem reclamar, porque qualquer chave serve.

Sem anotação nenhuma, ele lembraria de tudo, mas um erro de digitação em uma cor passaria.

## Os dois ao mesmo tempo

```ts satisfeita.ts
type Cor = string | [number, number, number]

const cores = {
  fragil: 'vermelho',
  urgente: [255, 200, 0],
} satisfies Record<string, Cor>

console.log(cores.fragil.toUpperCase())
console.log(cores.urgente[0])
```

O resultado:

```text saída
VERMELHO
255
```

Ele conferiu cada cor e **lembrou** de cada uma. Agora os enganos aparecem nos dois sentidos:

```ts enganos.ts
type Cor = string | [number, number, number]

const cores = {
  fragil: 'vermelho',
  urgente: [255, 200],
} satisfies Record<string, Cor>

cores.naoExiste
```

O resultado:

```text saída
enganos.ts:5:3 - error TS2322: Type '[number, number]' is not assignable to type 'Cor'.
  Type '[number, number]' is not assignable to type '[number, number, number]'.
    Source has 2 element(s) but target requires 3.

5   urgente: [255, 200],
    ~~~~~~~

enganos.ts:8:7 - error TS2339: Property 'naoExiste' does not exist on type '{ fragil: string; urgente: [number, number]; }'.

8 cores.naoExiste
        ~~~~~~~~~
```

## Exigir todas as chaves

Com uma união de chaves, ele cobra que nenhuma falte nem sobre:

```ts prazos.ts
type Zona = 'norte' | 'sul' | 'leste'

const prazos = {
  norte: 7,
  sul: 3,
} satisfies Record<Zona, number>
```

O resultado:

```text saída
prazos.ts:6:3 - error TS2741: Property 'leste' is missing in type '{ norte: number; sul: number; }' but required in type 'Record<Zona, number>'.

6 } satisfies Record<Zona, number>
    ~~~~~~~~~
```

Criou uma zona nova? O conferente lista as tabelas que ficaram incompletas.

## Três escritas, três efeitos

| Escrita | Confere? | O tipo fica |
| --- | --- | --- |
| `const x: T = valor` | Sim | `T`, mais largo |
| `const x = valor satisfies T` | Sim | O do valor, exato |
| `const x = valor as T` | Quase nada | `T`, mesmo que seja mentira |

## Com as const

Os dois combinam. `as const` deixa tudo exato, e `satisfies` confere:

```ts rotas.ts
const rotas = {
  inicio: '/',
  pedido: '/pedidos/:id',
} as const satisfies Record<string, `/${string}`>

type Caminho = (typeof rotas)[keyof typeof rotas]
//   ^?
```

O resultado:

```text saída
type Caminho = "/" | "/pedidos/:id"
```

`` `/${string}` `` quer dizer "um texto que começa com barra". Uma rota sem a barra seria recusada.

## Quando usar

```ramos
O que eu quero?
Uma variável que pode receber outros valores do mesmo tipo -> Anotação com dois-pontos
Uma tabela fixa, conferida e com detalhes -> satisfies
Afirmar algo que só eu sei -> as, com cuidado
```

> [!atencao] Não serve para parâmetros
>
> `satisfies` confere um **valor** que já existe. Em parâmetros e em campos de classe, continue com a anotação normal.
