> [!definicao]
>
> O TypeScript aceita, de propósito, alguns códigos que podem **falhar ao rodar**. Conhecer esses lugares evita as piores tardes. Cada exemplo abaixo **compila sem erro**.

> [!analogia] As tábuas soltas do galpão
>
> O piso é firme. Mas quem trabalha ali há anos sabe: "a terceira tábua perto da doca **balança**". Ela não está marcada, e o novato pisa. Aqui está o mapa das tábuas.

```animacao
tabuas-soltas-ts
```

## 1. O índice que não existe

```ts indice.ts
const codigos: string[] = ['A1']
const terceiro = codigos[2]

console.log(typeof terceiro)
```

O resultado:

```text saída
undefined
```

O tipo dizia `string`. Ligue [`noUncheckedIndexedAccess`](/conceitos/nouncheckedindexedaccess).

## 2. O any que se espalha

```ts espalha.ts
const lido = JSON.parse('{"peso":"4"}')
const peso: number = lido.peso

console.log(peso + 1)
```

O resultado:

```text saída
41
```

Um `any` entrou, e a anotação `number` virou mentira. Receba como `unknown`.

## 3. O campo a mais que passa

```ts amais.ts
type Opcoes = { zona: string; limite?: number }

const listar = (opcoes: Opcoes) => opcoes.limite ?? 10

const pedido = { zona: 'sul', limit: 3 }
console.log(listar(pedido))
```

O resultado:

```text saída
10
```

O nome errado, `limit`, só é pego em um objeto escrito **direto** na chamada. Guardado antes em uma variável, passa.

## 4. readonly que não segura

```ts segura.ts
type Trava = { readonly peso: number }
type Solta = { peso: number }

const travada: Trava = { peso: 4 }
const solta: Solta = travada
solta.peso = 99

console.log(travada.peso)
```

O resultado:

```text saída
99
```

## 5. Número no lugar de enum

```ts enum.ts
enum Zona {
  Norte,
  Sul,
}

const numero: number = 7
const zona: Zona = numero

console.log(Zona[zona])
```

O resultado:

```text saída
undefined
```

Uma variável `number` entra em um enum numérico, mesmo com um valor que não existe. Prefira uma [união de textos](/conceitos/enum-ou-uniao-de-literais).

## 6. A função que ignora parâmetros

```ts ignora.ts
const textos = ['10', '10', '10']
console.log(textos.map(parseInt))
```

O resultado:

```text saída
[ 10, NaN, 2 ]
```

O `map` manda também a posição, e o `parseInt` a entende como base numérica. Os tipos combinam, e o resultado, não. Escreva `(texto) => parseInt(texto, 10)`.

## 7. A função guarda que mente

```ts guarda.ts
const ehNumero = (valor: unknown): valor is number => typeof valor === 'string'

const valor: unknown = 'quatro'
if (ehNumero(valor)) console.log(valor * 2)
```

O resultado:

```text saída
NaN
```

Ninguém confere se o corpo combina com o `is`.

## 8. A função que mexe por trás

```ts tras.ts
const caixa: { nota: string | null } = { nota: 'N-7' }
const limpar = () => {
  caixa.nota = null
}

if (caixa.nota) {
  limpar()
  console.log(typeof caixa.nota, caixa.nota)
}
```

O resultado:

```text saída
object null
```

Depois de `limpar()`, o conferente ainda acredita que `nota` é texto.

## 9. A lista que aceita o parente

```ts parente.ts
const textos: string[] = ['A1']
const mistura: (string | number)[] = textos
mistura.push(42)

console.log(textos)
```

O resultado:

```text saída
[ 'A1', 42 ]
```

Uma lista de textos ganhou um número. Peça `readonly` em parâmetros que só leem.

## O mapa

| Armadilha | Defesa |
| --- | --- |
| 1 | `noUncheckedIndexedAccess` |
| 2, 7 | Validar na entrada, `unknown`, linter |
| 3 | Anotar a variável: `const pedido: Opcoes` |
| 4 | `Object.freeze`, que vale ao rodar, ou uma cópia |
| 5 | União de textos no lugar de enum |
| 6 | Passar uma função sua ao `map` |
| 8 | Guardar em um `const` antes |
| 9 | `readonly string[]` nos parâmetros |

## Três estranhezas que são de propósito

- `Object.keys(taxas)` devolve `string[]`, porque o objeto pode ter mais campos que o tipo diz.
- [`{}`](/conceitos/object-e-chaves-vazias) aceita `42` e `'texto'`. Só recusa `null` e `undefined`.
- Uma função do tipo `() => void` pode devolver algo. O [`void`](/conceitos/void-no-typescript) ali quer dizer "não vou usar".

> [!atencao] A lista não é motivo para desistir
>
> São poucos casos, conhecidos, e quase todos têm uma defesa de uma linha. Sem o TypeScript, **todas** as outras tábuas também estariam soltas.
