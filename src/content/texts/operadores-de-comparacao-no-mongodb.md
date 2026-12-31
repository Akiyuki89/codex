> [!definicao]
>
> **Operadores de comparação** trocam o "igual a" por outras perguntas: maior que, menor que, diferente, um destes.

> [!analogia] Régua do parquinho
>
> "Para entrar, mais de 1,20 m e menos de 1,60 m." O monitor não quer saber a altura exata. Ele olha se você está **dentro da faixa**.

```animacao
regua-do-parquinho-mongodb
```

## A tabela

| Operador | Lê-se | Vem do inglês |
| --- | --- | --- |
| `$eq` | igual a | *equal* |
| `$ne` | diferente de | *not equal* |
| `$gt` | maior que | *greater than* |
| `$gte` | maior ou igual | *greater than or equal* |
| `$lt` | menor que | *less than* |
| `$lte` | menor ou igual | *less than or equal* |
| `$in` | é um destes | *in* |
| `$nin` | não é nenhum destes | *not in* |

## Uma faixa

```js mongosh
db.brinquedos.insertMany([
  { nome: "Carrossel", altura: 0.8 },
  { nome: "Barco", altura: 1.2 },
  { nome: "Montanha-russa", altura: 1.4 },
  { nome: "Balanço" }
]).acknowledged
const nomes = f => db.brinquedos.find(f).toArray().map(b => b.nome).join(", ")
nomes({ altura: { $gte: 1, $lt: 1.4 } })
```

O resultado:

```text resposta
Barco
```

Os dois operadores ficam na **mesma** ficha: `{ $gte: 1, $lt: 1.4 }`.

## Um destes

```js mongosh
nomes({ nome: { $in: ["Barco", "Carrossel"] } })
nomes({ nome: { $nin: ["Barco", "Carrossel"] } })
```

O resultado:

```text resposta
Carrossel, Barco
Montanha-russa, Balanço
```

O `$in` é o jeito de buscar várias fichas pelo `_id` de uma vez: `{ _id: { $in: ids } }`.

## A surpresa do diferente

```js mongosh
nomes({ altura: { $ne: 1.2 } })
```

O resultado:

```text resposta
Carrossel, Montanha-russa, Balanço
```

O Balanço **não tem** altura, e veio junto. Para o banco, "não ter" também é "diferente de 1,2". Para deixar de fora:

```js mongosh
nomes({ altura: { $ne: 1.2, $exists: true } })
```

O resultado:

```text resposta
Carrossel, Montanha-russa
```

## Os tipos não se misturam

`{ altura: { $gt: 1 } }` só olha **números**. Uma ficha com altura `"1.4"`, entre aspas, fica de fora sem aviso. Se a busca vem com menos resultados do que devia, desconfie do [tipo](/conceitos/exists-e-type).

> [!nao] `$in` com lista gigante
>
> Mandar 50 mil valores em um `$in` deixa o pedido pesado e lento. Se a lista veio de outra busca, um [`$lookup`](/conceitos/lookup-no-mongodb) ou buscas em blocos resolvem melhor.

> [!atencao] Negação aproveita mal o índice
>
> `$ne` e `$nin` obrigam o banco a passar por quase tudo. Pergunte pelo que você **quer**, e não pelo que não quer: `estado: { $in: ["aberto", "pago"] }` no lugar de `$ne: "cancelado"`.
