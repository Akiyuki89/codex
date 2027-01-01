> [!definicao]
>
> Um **tipo de texto montado** (em inglês, *template literal type*) usa a **crase** e **`${}`** para descrever textos que seguem uma forma: `` `caixa-${number}` `` aceita `'caixa-42'` e recusa `'caixa-azul'`.

> [!analogia] O código com espaços marcados
>
> No formulário de código há quadradinhos: "**ZONA** – **NÚMERO**". Você pode escrever `N-42`. Não pode escrever `42-N`, nem deixar o traço de fora. O formulário não diz **qual** é o código. Diz que **forma** ele tem.

```animacao
quadradinhos-do-codigo-ts
```

## Uma forma

```ts forma.ts
type Codigo = `caixa-${number}`

const certo: Codigo = 'caixa-42'
const errado: Codigo = 'caixa-azul'
```

O resultado:

```text saída
forma.ts:4:7 - error TS2322: Type '"caixa-azul"' is not assignable to type '`caixa-${number}`'.

4 const errado: Codigo = 'caixa-azul'
        ~~~~~~
```

| Trecho | Aceita |
| --- | --- |
| `${string}` | Qualquer texto, até vazio |
| `${number}` | Um texto que é um número |
| `${boolean}` | `'true'` ou `'false'` |
| `${Zona}` | Um dos textos da união |

## Combinações

Com uniões, sai **cada par possível**:

```ts pares.ts
type Zona = 'norte' | 'sul'
type Tamanho = 'p' | 'm' | 'g'

type Prateleira = `${Zona}-${Tamanho}`
//   ^?

const lugar: Prateleira = 'norte-g'
console.log(lugar)
```

O resultado:

```text saída
type Prateleira = "norte-g" | "norte-m" | "norte-p" | "sul-g" | "sul-m" | "sul-p"
norte-g
```

Duas zonas vezes três tamanhos dão seis nomes, e o editor oferece os seis.

## Medidas e cores

```ts medidas.ts
type Medida = `${number}${'px' | 'rem' | '%'}`

function largura(valor: Medida) {
  return `width: ${valor}`
}

console.log(largura('10px'), largura('1.5rem'))
largura('10')
```

O resultado:

```text saída
medidas.ts:8:9 - error TS2345: Argument of type '"10"' is not assignable to parameter of type '`${number}%` | `${number}px` | `${number}rem`'.

8 largura('10')
          ~~~~
```

## Ao montar um texto de verdade

Juntar pedaços com crase dá `string`, e o conferente perde a forma. Com `as const`, ele guarda:

```ts montar.ts
type Codigo = `caixa-${number}`

const numero = 42 as number

const solto = `caixa-${numero}`
//    ^?
const preso = `caixa-${numero}` as const
//    ^?
const direto: Codigo = `caixa-${numero}`

console.log(solto === preso, direto)
```

O resultado:

```text saída
const solto: string
const preso: `caixa-${number}`
true caixa-42
```

Na última linha nem foi preciso: como há um tipo esperando, o conferente já olha a forma.

## Textos que vêm de fora

Uma variável `string` qualquer não entra. É preciso conferir:

```ts conferir.ts
type Codigo = `caixa-${number}`

function ehCodigo(texto: string): texto is Codigo {
  return /^caixa-\d+$/.test(texto)
}

const digitado: string = 'caixa-7'
if (ehCodigo(digitado)) {
  const codigo: Codigo = digitado
  console.log(codigo)
}
```

O resultado:

```text saída
caixa-7
```

## O limite das combinações

```ts limite.ts
type Digito = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
type Cep = `${Digito}${Digito}${Digito}${Digito}${Digito}`
```

O resultado:

```text saída
limite.ts:2:12 - error TS2590: Expression produces a union type that is too complex to represent.

2 type Cep = `${Digito}${Digito}${Digito}${Digito}${Digito}`
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

Cinco dígitos são **cem mil** textos. O conferente tentaria listar todos e desiste. Para formatos assim, use `` `${number}` `` ou confira com o programa rodando.

> [!atencao] number aceita mais do que parece
>
> `'caixa--5'`, `'caixa-1e3'` e `'caixa-0.5'` passam em `` `caixa-${number}` ``. O tipo olha a forma por alto. Para regras exatas, use uma expressão regular.
