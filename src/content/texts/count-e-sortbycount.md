> [!definicao]
>
> `$count` diz **quantas** fichas chegaram até ali. `$sortByCount` diz quantas há **de cada valor**, em ordem.

> [!analogia] Votação da turma
>
> Levantar a mão e contar os presentes é o `$count`. Contar **quantos votos teve cada passeio** e anunciar do mais votado ao menos votado é o `$sortByCount`.

```animacao
votacao-da-turma-mongodb
```

## Quantos passaram

```js mongosh
db.livros.insertMany([
  { titulo: "O Mar", genero: "romance", temas: ["amor", "viagem"] },
  { titulo: "Café", genero: "culinária", temas: ["comida"] },
  { titulo: "A Ilha", genero: "romance", temas: ["viagem", "mistério"] },
  { titulo: "Bússola", genero: "aventura", temas: ["viagem"] }
]).acknowledged
db.livros.aggregate([{ $match: { temas: "viagem" } }, { $count: "quantos" }])
```

O resultado:

```text resposta
[ { quantos: 3 } ]
```

E sem nenhuma ficha? `{ $match: { genero: "terror" } }` antes do `$count` dá uma **lista vazia**, e não `{ quantos: 0 }`. No código, trate: `resultado[0]?.quantos ?? 0`.

## Quantos de cada

```js mongosh
db.livros.aggregate([{ $sortByCount: "$genero" }, { $limit: 1 }])
db.livros.aggregate([{ $unwind: "$temas" }, { $sortByCount: "$temas" }, { $limit: 1 }])
```

O resultado:

```text resposta
[ { _id: 'romance', count: 2 } ]
[ { _id: 'viagem', count: 3 } ]
```

No segundo, o [`$unwind`](/conceitos/unwind) abriu as listas, e a contagem foi por tema.

## O que eles são por baixo

| Atalho | O mesmo que |
| --- | --- |
| `{ $count: "n" }` | `$group` com `_id: null` e `n: { $sum: 1 }`, sem o `_id` no fim |
| `{ $sortByCount: "$x" }` | `$group` por `$x` com `count`, e um `$sort` decrescente |

Quer outra conta junto, como a soma? Volte ao [`$group`](/conceitos/group-e-acumuladores).

## Só contar, sem mais nada

```ramos
O que você precisa saber?
Quantas fichas há na coleção, por alto -> estimatedDocumentCount
Quantas passam em um filtro -> countDocuments
Quantas sobram no meio de um pipeline -> $count
Quantas de cada valor -> $sortByCount
```

> [!nao] Contar por um campo com milhões de valores
>
> `$sortByCount: "$email"` cria um grupo para cada e-mail e enche a memória. Pergunte antes se faz sentido: aqui, a resposta seria "um de cada".

> [!atencao] Achar repetidos
>
> `$sortByCount` pelo campo que deveria ser único, seguido de `{ $match: { count: { $gt: 1 } } }`, mostra os repetidos na hora.
