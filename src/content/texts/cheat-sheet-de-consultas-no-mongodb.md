> [!definicao]
>
> Uma **cola** com os filtros e opções do `find` mais usados.

> [!analogia] Lista de telefones na geladeira
>
> Ninguém decora. Está lá, à mão, no lugar em que você precisa, com **os dez de sempre** no alto.

## O básico

```js mongosh
db.p.find({ cidade: "Recife" });
db.p.findOne({ _id: 7 });
db.p.find({ cidade: "Recife", ativo: true });
db.p.find({ "endereco.cep": "50000-000" });
```

## Comparar

| Quero | Filtro |
| --- | --- |
| Igual | `{ a: 5 }` |
| Diferente | `{ a: { $ne: 5 } }` |
| Maior, maior ou igual | `{ a: { $gt: 5 } }`, `{ a: { $gte: 5 } }` |
| Menor, menor ou igual | `{ a: { $lt: 5 } }`, `{ a: { $lte: 5 } }` |
| Entre dois | `{ a: { $gte: 5, $lt: 10 } }` |
| Um destes | `{ a: { $in: [1, 2, 3] } }` |
| Nenhum destes | `{ a: { $nin: [1, 2] } }` |
| Tem o campo | `{ a: { $exists: true } }` |
| É de um tipo | `{ a: { $type: "string" } }` |
| Começa com | `{ a: /^Ana/ }` |
| Comparar dois campos | `{ $expr: { $gt: ["$gasto", "$limite"] } }` |

## Combinar

```js mongosh
db.p.find({ $or: [{ cidade: "Recife" }, { cidade: "Natal" }] });
db.p.find({ $and: [{ $or: [{ a: 1 }, { b: 1 }] }, { $or: [{ c: 1 }, { d: 1 }] }] });
db.p.find({ $nor: [{ ativo: false }, { bloqueado: true }] });
db.p.find({ idade: { $not: { $gt: 30 } } });
```

## Listas

| Quero | Filtro |
| --- | --- |
| Tem este item | `{ tags: "novo" }` |
| Tem todos estes | `{ tags: { $all: ["novo", "azul"] } }` |
| Exatamente 3 itens | `{ tags: { $size: 3 } }` |
| Um item com **as duas** coisas | `{ itens: { $elemMatch: { sku: "p1", qtd: { $gt: 2 } } } }` |
| O primeiro item | `{ "itens.0.sku": "p1" }` |

## Escolher campos

```js mongosh
db.p.find({}, { nome: 1, email: 1, _id: 0 });
db.p.find({}, { senha: 0 });
db.p.find({}, { itens: { $slice: 3 } });
db.p.find({}, { itens: { $elemMatch: { sku: "p1" } } });
```

## Ordenar, limitar, contar

```js mongosh
db.p.find().sort({ idade: -1, nome: 1 }).limit(10);
db.p.find().sort({ nome: 1 }).collation({ locale: "pt", strength: 1 });
db.p.countDocuments({ ativo: true });
db.p.estimatedDocumentCount();
db.p.distinct("cidade", { ativo: true });
```

## Datas

```js mongosh
db.p.find({ em: { $gte: ISODate("2026-12-01"), $lt: ISODate("2027-01-01") } });
db.p.find({ em: { $gte: new Date(Date.now() - 7 * 864e5) } });
```

## Conferir

```js mongosh
db.p.find({ cidade: "Recife" }).explain("executionStats").executionStats.totalDocsExamined;
db.p.find({ cidade: "Recife" }).maxTimeMS(2000).hint({ $natural: 1 });
```

> [!nao] Dois filtros no mesmo campo
>
> `{ a: { $gt: 1 }, a: { $lt: 9 } }` guarda **só o último**: um objeto não repete chave. Junte: `{ a: { $gt: 1, $lt: 9 } }`.

> [!atencao] No mongosh
>
> O resultado para em 20 fichas: digite `it` para mais. E `.toArray()` traz tudo de uma vez: cuidado em coleção grande.
