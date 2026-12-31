> [!definicao]
>
> `$cond`, `$switch` e `$ifNull` **escolhem um valor** olhando a ficha: um "se… então… senão" dentro da agregação.

> [!analogia] Triagem do hospital
>
> Febre alta? Pulseira **amarela**. Dor no peito? **Vermelha**. Nenhuma das duas? **Verde**. A primeira regra que serve decide, e ninguém fica sem pulseira.

```animacao
triagem-do-hospital-mongodb
```

## As três

```js mongosh
db.pedidos.insertMany([
  { _id: 1, total: 250, cupom: "OI10", estado: "pago" },
  { _id: 2, total: 80, estado: "pago" },
  { _id: 3, total: 30, cupom: null, estado: "cancelado" }
]).acknowledged
db.pedidos.aggregate([
  { $project: {
    frete: { $cond: [{ $gte: ["$total", 200] }, "grátis", "pago"] },
    faixa: { $switch: {
      branches: [
        { case: { $gte: ["$total", 200] }, then: "alto" },
        { case: { $gte: ["$total", 50] }, then: "médio" }
      ],
      default: "baixo"
    } },
    cupom: { $ifNull: ["$cupom", "sem cupom"] }
  } }
])
```

O resultado:

```text resposta
[
  { _id: 1, frete: 'grátis', faixa: 'alto', cupom: 'OI10' },
  { _id: 2, frete: 'pago', faixa: 'médio', cupom: 'sem cupom' },
  { _id: 3, frete: 'pago', faixa: 'baixo', cupom: 'sem cupom' }
]
```

- `$cond`: condição, valor se sim, valor se não.
- `$switch`: testa **em ordem** e para na primeira verdadeira. Por isso o maior vem antes.
- `$ifNull`: serviu para o cupom que **falta** e para o que é `null`.

## Contar só alguns

O truque mais útil: `$cond` dentro do `$sum`.

```js mongosh
db.pedidos.aggregate([
  { $group: {
    _id: null,
    pagos: { $sum: { $cond: [{ $eq: ["$estado", "pago"] }, 1, 0] } },
    cancelados: { $sum: { $cond: [{ $eq: ["$estado", "cancelado"] }, 1, 0] } },
    receita: { $sum: { $cond: [{ $eq: ["$estado", "pago"] }, "$total", 0] } }
  } }
])
```

O resultado:

```text resposta
[ { _id: null, pagos: 2, cancelados: 1, receita: 330 } ]
```

Três contas diferentes em **uma** leitura.

## Comparar é diferente do filtro

| No `$match` | Na expressão |
| --- | --- |
| `{ total: { $gte: 200 } }` | `{ $gte: ["$total", 200] }` |
| `{ estado: "pago" }` | `{ $eq: ["$estado", "pago"] }` |

Na expressão, os dois lados vêm em uma **lista**, e o campo leva o cifrão.

## Tirar o campo de vez

O valor especial `"$$REMOVE"` faz o campo não aparecer:

```js mongosh
db.pedidos.aggregate([{ $project: { cupom: { $cond: [{ $gt: ["$cupom", null] }, "$cupom", "$$REMOVE"] } } }])
```

O resultado:

```text resposta
[ { _id: 1, cupom: 'OI10' }, { _id: 2 }, { _id: 3 } ]
```

> [!nao] `$switch` sem `default`
>
> Se nenhuma condição serve, a consulta inteira dá erro. Sempre escreva o `default`, nem que seja `"outro"`.

> [!atencao] Um campo que falta não é zero
>
> `$sum` ignora quem não tem o campo, e isso ajuda. Já `{ $add: ["$a", "$b"] }` vira **`null`** se um dos dois faltar. Envolva com `$ifNull`.
