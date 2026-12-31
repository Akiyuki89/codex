> [!definicao]
>
> `$out` e `$merge` **gravam** o resultado da agregação em uma coleção. Vão sempre no **fim** do pipeline.

> [!analogia] Quadro do mural
>
> `$out` arranca o cartaz e prega **um novo** no lugar. `$merge` pega a caneta e corrige **só as linhas** que mudaram, e acrescenta as que faltavam.

```animacao
cartaz-do-mural-mongodb
```

## `$merge`: atualizar

```js mongosh
db.vendas.insertMany([{ mes: "2026-07", v: 50 }, { mes: "2026-08", v: 100 }, { mes: "2026-08", v: 30 }]).acknowledged
db.resumo.insertMany([{ _id: "2026-06", total: 999 }, { _id: "2026-08", total: 1, meta: 200 }]).acknowledged
db.vendas.aggregate([
  { $group: { _id: "$mes", total: { $sum: "$v" } } },
  { $merge: { into: "resumo", on: "_id", whenMatched: "merge", whenNotMatched: "insert" } }
])
db.resumo.find().sort({ _id: 1 })
```

O resultado:

```text resposta
[
  { _id: '2026-06', total: 999 },
  { _id: '2026-07', total: 50 },
  { _id: '2026-08', total: 130, meta: 200 }
]
```

- Junho **ficou**: o `$merge` não apaga quem não veio.
- Julho **entrou**.
- Agosto teve o total corrigido e manteve a `meta`.

## As opções

| `whenMatched` | Se já existe |
| --- | --- |
| `"merge"` (padrão) | Junta os campos |
| `"replace"` | Troca a ficha toda |
| `"keepExisting"` | Deixa como está |
| `"fail"` | Dá erro |
| Um pipeline | Calcula, como somar ao que havia |

`whenNotMatched`: `"insert"`, `"discard"` ou `"fail"`.

O campo de `on` precisa ter um **índice único**. Com `_id`, já tem.

## `$out`: trocar tudo

```js mongosh
db.vendas.aggregate([
  { $group: { _id: "$mes", total: { $sum: "$v" } } },
  { $out: "resumo" }
])
db.resumo.find().sort({ _id: 1 })
```

O resultado:

```text resposta
[ { _id: '2026-07', total: 50 }, { _id: '2026-08', total: 130 } ]
```

Junho e a `meta` se foram. A troca acontece **no fim**, de uma vez: quem lê durante o cálculo vê a versão antiga inteira. Se der erro no meio, a antiga continua.

## Qual usar

```ramos
O resultado é...
Uma foto completa, refeita do zero -> $out
Um pedaço, como os dados de hoje -> $merge
Grande, e a coleção tem outros campos -> $merge
```

| | `$out` | `$merge` |
| --- | --- | --- |
| Apaga o que não veio | Sim | Não |
| Destino pode ser a própria coleção de origem | Sim | Sim |
| Destino dividido em shards | Não | Sim |

> [!nao] Digitar o nome errado no `$out`
>
> `{ $out: "clientes" }` em vez de `"clientesResumo"` **apaga os seus clientes**. Rode primeiro sem a última etapa, veja o resultado e só então acrescente.

> [!atencao] Ele é parecido com um programa
>
> Vários `$merge` agendados formam uma linha de montagem de dados, dentro do banco e sem baixar nada. Só anote em algum lugar quem gera cada coleção.
