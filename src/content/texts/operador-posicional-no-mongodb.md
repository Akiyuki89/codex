> [!definicao]
>
> O **operador posicional `$`** marca o lugar do item que o filtro encontrou. `"itens.$.qtd"` se lê: "a qtd do item que combinou".

> [!analogia] Dedo na lista
>
> Você passa o dedo pela lista de chamada até achar a Bia. O dedo **para** nela. "Neste aqui, mude a nota." Quem ouve não precisa saber que ela é a número 14.

```animacao
dedo-na-lista-mongodb
```

## Mudar um item

```js mongosh
db.pedidos.insertOne({ _id: 1, itens: [
  { produto: "Caneca", qtd: 2, preco: 30 },
  { produto: "Boné", qtd: 1, preco: 50 }
] }).acknowledged
db.pedidos.updateOne(
  { _id: 1, "itens.produto": "Boné" },
  { $set: { "itens.$.qtd": 4 } }
).modifiedCount
db.pedidos.findOne().itens
```

O resultado:

```text resposta
[
  { produto: 'Caneca', qtd: 2, preco: 30 },
  { produto: 'Boné', qtd: 4, preco: 50 }
]
```

O filtro parou no Boné. O `$` levou a mudança até ele. A Caneca ficou como estava.

Também dá para somar, em vez de trocar: `{ $inc: { "itens.$.qtd": 1 } }`.

## Duas condições no mesmo item

```js mongosh
db.turmas.insertOne({ _id: 1, provas: [
  { aluno: "Ana", materia: "história", nota: 5 },
  { aluno: "Bia", materia: "física", nota: 6 },
  { aluno: "Ana", materia: "física", nota: 4 }
] }).acknowledged
db.turmas.updateOne(
  { _id: 1, provas: { $elemMatch: { aluno: "Ana", materia: "física" } } },
  { $set: { "provas.$.nota": 9 } }
).modifiedCount
db.turmas.findOne().provas
```

O resultado:

```text resposta
[
  { aluno: 'Ana', materia: 'história', nota: 5 },
  { aluno: 'Bia', materia: 'física', nota: 6 },
  { aluno: 'Ana', materia: 'física', nota: 9 }
]
```

Sem o [`$elemMatch`](/conceitos/elemmatch), "aluno Ana" e "matéria física" poderiam ser achados em itens **diferentes**, e o dedo pararia no lugar errado.

## Os três cifrões

| Escrita | Muda |
| --- | --- |
| `itens.$.qtd` | O primeiro item que o filtro achou |
| `itens.$[].qtd` | Todos os itens |
| `itens.$[x].qtd` | Os itens que combinam com [`arrayFilters`](/conceitos/arrayfilters) |
| `itens.0.qtd` | O item da posição 0, seja qual for |

> [!nao] Esquecer o campo no filtro
>
> `updateOne({ _id: 1 }, { $set: { "itens.$.qtd": 4 } })` dá erro: `The positional operator did not find the match needed from the query`. O banco não sabe onde parar o dedo.

> [!atencao] Não funciona para criar
>
> Se o item não existe, o filtro não acha nada e nada muda. Para "muda ou acrescenta", tente a mudança primeiro; se `matchedCount` for zero, faça um `$push`.
