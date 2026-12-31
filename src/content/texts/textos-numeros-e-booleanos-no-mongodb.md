> [!definicao]
>
> Os três tipos do dia a dia são **texto** (*string*), **número** (int, long, double) e **booleano** (*true* ou *false*).

> [!analogia] Potes da cozinha
>
> Açúcar no pote de açúcar, sal no de sal. Por fora, os grãos se parecem. Se alguém guarda sal no pote errado, ninguém nota… até o **bolo** sair. Número guardado como texto é sal no pote de açúcar.

```animacao
potes-da-cozinha-mongodb
```

## O estrago do número entre aspas

```js mongosh
db.precos.insertMany([
  { item: "A", preco: "9" },
  { item: "B", preco: "10" },
  { item: "C", preco: "100" }
]).acknowledged
db.precos.find({}, { _id: 0 }).sort({ preco: 1 })
db.precos.countDocuments({ preco: { $lt: 50 } })
```

O resultado:

```text resposta
[
  { item: 'B', preco: '10' },
  { item: 'C', preco: '100' },
  { item: 'A', preco: '9' }
]
0
```

Duas surpresas:

- A ordem ficou 10, 100, 9. Texto é ordenado letra por letra, como no dicionário.
- "Menor que 50" achou **zero**. Você perguntou por números, e não há nenhum.

Consertar uma coleção que já nasceu assim:

```js mongosh
db.precos.updateMany({ preco: { $type: "string" } }, [{ $set: { preco: { $toDouble: "$preco" } } }]).modifiedCount
db.precos.find({}, { _id: 0 }).sort({ preco: 1 })
```

O resultado:

```text resposta
3
[
  { item: 'A', preco: 9 },
  { item: 'B', preco: 10 },
  { item: 'C', preco: 100 }
]
```

## Os tipos de número

| Tipo | Guarda | No `mongosh` |
| --- | --- | --- |
| int | Inteiro até cerca de 2 bilhões | `Int32(5)` |
| long | Inteiro muito grande | `Long("5")` |
| double | Com casas, aproximado | `5.5` |
| decimal | Com casas, exato | [`Decimal128("5.50")`](/conceitos/decimal128) |

O `mongosh` e o Node.js escolhem sozinhos entre int e double. Na maioria dos sistemas, você não precisa pensar nisso.

## Cuidado com números gigantes no JavaScript

O JavaScript perde a precisão depois de 9.007.199.254.740.991:

```js mongosh
9007199254740993
Long("9007199254740993")
```

O resultado:

```text resposta
9007199254740992
Long('9007199254740993')
```

O primeiro virou outro número. Códigos muito longos, como o identificador de uma rede social, vão como `Long` ou como **texto**.

## Texto ou número?

```ramos
Você vai fazer conta com ele?
Sim, como preço, idade e quantidade -> Número
Não, como CPF, CEP e telefone -> Texto
```

CEP `01310-100` guardado como número perde o zero da frente.

> [!nao] `"true"` com aspas
>
> É um texto, e todo texto com letras conta como verdadeiro no JavaScript. Então `"false"` também "é verdade". Booleano se escreve sem aspas.

> [!atencao] Formulários mandam tudo como texto
>
> O que chega da tela é texto, até a idade. Converta e confira **antes** de guardar. A [validação do banco](/conceitos/validacao-com-json-schema-no-mongodb) serve como segunda barreira.
