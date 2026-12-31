> [!definicao]
>
> **`$all`** traz fichas cuja lista contém **todos** os valores pedidos. **`$size`** traz fichas cuja lista tem **exatamente** aquele número de itens.

> [!analogia] Kit de camping
>
> Para ir, a mochila precisa de barraca **e** lanterna. Pode ter mais coisas, não importa. Isso é o `$all`. "Leve três itens" é o `$size`.

```animacao
kit-de-camping-mongodb
```

## Todos estes

```js mongosh
db.mochilas.insertMany([
  { dono: "Ana", itens: ["barraca", "lanterna", "corda"] },
  { dono: "Beto", itens: ["lanterna"] },
  { dono: "Caio", itens: ["lanterna", "barraca"] },
  { dono: "Duda", itens: [] }
]).acknowledged
const donos = f => db.mochilas.find(f).toArray().map(m => m.dono).join(", ") || "ninguém"
donos({ itens: { $all: ["barraca", "lanterna"] } })
donos({ itens: { $in: ["barraca", "corda"] } })
```

O resultado:

```text resposta
Ana, Caio
Ana, Caio
```

A ordem não importa, e pode haver outros itens. O `$in` é diferente: basta **um**.

## Quantos itens

```js mongosh
donos({ itens: { $size: 2 } })
donos({ itens: { $size: 0 } })
```

O resultado:

```text resposta
Caio
Duda
```

## "Pelo menos dois"

O `$size` não aceita `$gte`. O truque é perguntar se existe um **segundo** item, na posição 1:

```js mongosh
donos({ "itens.1": { $exists: true } })
donos({ $expr: { $gte: [{ $size: "$itens" }, 2] } })
```

O resultado:

```text resposta
Ana, Caio
Ana, Caio
```

Os dois respondem igual. O segundo usa [`$expr`](/conceitos/expr-no-mongodb) e dá erro se uma ficha não tiver a lista.

## Se você pergunta isso sempre

Guarde o número ao lado da lista e mude os dois juntos:

```js exemplo
db.mochilas.updateOne(
  { dono: "Beto" },
  { $push: { itens: "corda" }, $inc: { totalItens: 1 } }
)
```

Assim, `{ totalItens: { $gte: 2 } }` é uma busca comum, que pode usar um índice. O `$size` **não usa** índice para o tamanho.

> [!nao] `{ itens: [] }` ou `$exists`?
>
> "Mochila sem nada" pode ser lista sem itens **ou** ficha sem o campo. Para pegar as duas: `{ "itens.0": { $exists: false } }`.

> [!atencao] `$all` com um valor
>
> `{ itens: { $all: ["corda"] } }` é o mesmo que `{ itens: "corda" }`. O `$all` só faz diferença a partir de dois.
