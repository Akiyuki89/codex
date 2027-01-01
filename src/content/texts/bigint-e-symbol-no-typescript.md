> [!definicao]
>
> O JavaScript tem sete tipos primitivos. Cinco são comuns: `string`, `number`, `boolean`, `null` e `undefined`. Os outros dois são **bigint**, para números inteiros enormes, e **symbol**, para criar uma marca que nunca se repete.

> [!analogia] A balança e o lacre
>
> A balança comum do depósito erra quando passa de certo limite: mostra um número **quase** certo. Para cargas gigantes há uma balança industrial: é o `bigint`. E há os **lacres**: dois lacres podem ter a mesma palavra escrita, mas cada um tem uma ranhura só dele. É o `symbol`.

```animacao
balanca-e-lacre-ts
```

## bigint: quando o number erra

O `number` só garante inteiros exatos até pouco mais de 9 quatrilhões. Depois disso, ele arredonda em silêncio:

```ts grande.ts
const limite = Number.MAX_SAFE_INTEGER
console.log(limite, limite + 1, limite + 2)

const exato = 9007199254740991n
//    ^?
console.log(exato + 1n, exato + 2n)
```

O resultado:

```text saída
const exato: 9007199254740991n
9007199254740991 9007199254740992 9007199254740992
9007199254740992n 9007199254740993n
```

Na segunda linha da saída, `limite + 1` e `limite + 2` deram o **mesmo número**. Com o `n` no fim, a conta sai exata.

O conferente não deixa misturar as duas balanças:

```ts mistura.ts
const codigo: bigint = 10n

console.log(codigo + 5)

const outro: bigint = 20
```

O resultado:

```text saída
mistura.ts(3,13): error TS2365: Operator '+' cannot be applied to types 'bigint' and '5'.
mistura.ts(5,7): error TS2322: Type 'number' is not assignable to type 'bigint'.
```

Converta às claras: `codigo + BigInt(5)` ou `Number(codigo) + 5`.

| Use `bigint` para | Use `number` para |
| --- | --- |
| Ids gigantes vindos de um banco de dados | Preço, peso, quantidade |
| Contas inteiras acima de 9 quatrilhões | Qualquer coisa com vírgula |

O `bigint` **não tem casas decimais**, e o `JSON.stringify` não sabe gravá-lo: dá erro. Envie como texto.

## symbol: a marca que não se repete

```ts lacre.ts
const lacre1 = Symbol('deposito')
const lacre2 = Symbol('deposito')

const caixa = { peso: 4, [lacre1]: 'conferida por Téo' }

console.log(Object.keys(caixa))
console.log(caixa[lacre1])
console.log(lacre1.description === lacre2.description)
```

O resultado:

```text saída
[ 'peso' ]
conferida por Téo
true
```

Os dois lacres têm a mesma descrição, mas são marcas diferentes. Usado como chave, o símbolo **não aparece** na lista de campos e não pisa em um campo de mesmo nome.

E comparar os dois? O conferente nem deixa:

```ts compara.ts
const lacre1 = Symbol('deposito')
const lacre2 = Symbol('deposito')

console.log(lacre1 === lacre2)
```

O resultado:

```text saída
compara.ts:4:13 - error TS2367: This comparison appears to be unintentional because the types 'typeof lacre1' and 'typeof lacre2' have no overlap.

4 console.log(lacre1 === lacre2)
              ~~~~~~~~~~~~~~~~~
```

Ele sabe que a resposta será sempre "não". Essa esperteza tem nome, `unique symbol`, e é assunto do próximo artigo.

> [!atencao] Número grande não é sempre bigint
>
> CPF, telefone e código de barras parecem números, mas ninguém soma CPFs. Guarde como `string`. Assim o zero da frente não some.
