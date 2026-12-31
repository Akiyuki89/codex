> [!definicao]
>
> **`updateOne`** e **`updateMany`** mudam pedaços de fichas. **`replaceOne`** joga fora o conteúdo e põe outro no lugar.

> [!analogia] Reforma ou casa nova
>
> Pintar a sala é uma reforma: o resto da casa continua igual. Derrubar e construir outra no **mesmo endereço** é outra coisa. `updateOne` pinta a sala. `replaceOne` derruba.

```animacao
reforma-ou-casa-nova-mongodb
```

## Uma ficha

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", preco: 30, estoque: 8 },
  { _id: 2, nome: "Boné", preco: 50, estoque: 0 },
  { _id: 3, nome: "Mochila", preco: 180, estoque: 0 }
]).acknowledged
```

```js mongosh
db.produtos.updateOne({ _id: 1 }, { $set: { preco: 35 } })
```

O resultado:

```text resposta
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

| Número | O que conta |
| --- | --- |
| `matchedCount` | Quantas combinaram com o filtro |
| `modifiedCount` | Quantas mudaram de fato |

Se você gravar o mesmo preço de novo, combina uma e muda **zero**. Não é erro.

## Várias fichas

```js mongosh
db.produtos.updateMany({ estoque: 0 }, { $set: { esgotado: true } }).modifiedCount
db.produtos.find()
```

O resultado:

```text resposta
2
[
  { _id: 1, nome: 'Caneca', preco: 35, estoque: 8 },
  { _id: 2, nome: 'Boné', preco: 50, estoque: 0, esgotado: true },
  { _id: 3, nome: 'Mochila', preco: 180, estoque: 0, esgotado: true }
]
```

## Trocar a ficha inteira

```js mongosh
db.produtos.replaceOne({ _id: 2 }, { nome: "Boné azul" }).modifiedCount
db.produtos.findOne({ _id: 2 })
```

O resultado:

```text resposta
1
{ _id: 2, nome: 'Boné azul' }
```

Preço, estoque e a marca de esgotado **sumiram**. Só o `_id` ficou, porque ele não muda.

## Qual usar

```ramos
O que você tem em mãos?
Os campos que mudaram -> updateOne com $set
Uma regra para muitas fichas -> updateMany
A ficha completa, vinda de outro sistema -> replaceOne
Preciso da ficha de volta -> findOneAndUpdate
```

Prefira `updateOne` com `$set`. Se duas pessoas editam a mesma ficha, uma o telefone e outra o endereço, as duas mudanças sobrevivem. Com `replaceOne`, quem salvou por último **apaga** o trabalho da outra.

> [!nao] Esquecer o operador
>
> `updateOne({ _id: 1 }, { preco: 35 })` dá erro: `Update document requires atomic operators`. O erro protege você de trocar a ficha inteira sem querer. Escreva `{ $set: { preco: 35 } }`.

> [!atencao] `updateMany` não é tudo ou nada
>
> Cada ficha muda por inteiro, mas o conjunto não. Se o servidor cair no meio, uma parte mudou e outra não. Escreva a mudança de modo que rodar de novo não estrague nada.
