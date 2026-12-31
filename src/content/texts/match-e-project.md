> [!definicao]
>
> Na agregação, as fichas passam por **etapas**, uma depois da outra. `$match` deixa passar só as que servem. `$project` decide **quais campos** seguem adiante.

> [!analogia] Esteira de laranjas
>
> No começo da esteira, alguém tira as estragadas: é o `$match`. No fim, outra pessoa põe só o que vai na **etiqueta**: peso e preço. É o `$project`. Tirar as estragadas no fim seria lavar laranja que vai para o lixo.

```animacao
esteira-de-laranjas-mongodb
```

## As duas juntas

```js mongosh
db.pedidos.insertMany([
  { _id: 1, cliente: { nome: "Ana", cidade: "Santos" }, estado: "pago", total: 120, frete: 20 },
  { _id: 2, cliente: { nome: "Beto", cidade: "Recife" }, estado: "aberto", total: 80, frete: 15 },
  { _id: 3, cliente: { nome: "Caio", cidade: "Santos" }, estado: "pago", total: 45, frete: 0 }
]).acknowledged
db.pedidos.aggregate([
  { $match: { estado: "pago" } },
  { $project: { _id: 0, quem: "$cliente.nome", produtos: { $subtract: ["$total", "$frete"] } } }
])
```

O resultado:

```text resposta
[ { quem: 'Ana', produtos: 100 }, { quem: 'Caio', produtos: 45 } ]
```

Três coisas aconteceram no `$project`:

1. `_id: 0` tirou o código.
2. `quem: "$cliente.nome"` **renomeou** um campo de dentro.
3. `produtos` nem existia: foi **calculado**.

## O cifrão

Dentro de um pipeline, `"cliente"` é um texto e `"$cliente"` é **o valor do campo**. Esquecer o cifrão não dá erro. Só sai a palavra no lugar do dado:

```js mongosh
db.pedidos.aggregate([{ $limit: 1 }, { $project: { errado: "estado", certo: "$estado" } }])
```

O resultado:

```text resposta
[ { _id: 1, errado: 'estado', certo: 'pago' } ]
```

## `$match` usa índice

Se for a **primeira** etapa, o `$match` aproveita os [índices](/conceitos/indice-no-mongodb) como um `find`. No meio do caminho, as fichas já saíram da coleção, e não há índice para usar.

| Você quer | Use |
| --- | --- |
| Filtrar por um valor | `{ $match: { estado: "pago" } }` |
| Filtrar pelo resultado de uma conta | A conta antes, e o `$match` depois |
| Comparar dois campos da ficha | `{ $match: { $expr: { $gt: ["$total", "$frete"] } } }` |

## `$project` ou `$set`?

O `$project` guarda **só** o que você citar. O [`$set`](/conceitos/set-unset-e-replaceroot) acrescenta e mantém o resto. Para "tudo, mais um campo", prefira o `$set`.

> [!nao] `$project` logo no começo, "para aliviar"
>
> Não é preciso. O banco já descobre quais campos o pipeline usa e carrega só eles. Deixe o `$project` para o fim, como quem monta a resposta.

> [!atencao] Precisa mesmo de `aggregate`?
>
> Filtrar e escolher campos, o [`find`](/conceitos/find-e-findone) já faz. A agregação entra quando é preciso **agrupar**, juntar ou transformar.
