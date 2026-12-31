> [!definicao]
>
> `$lookup` pega cada ficha, procura em **outra coleção** as que combinam e guarda o que achou em uma **lista** dentro dela.

> [!analogia] Recepcionista do consultório
>
> Para cada pessoa da agenda, a recepcionista vai ao arquivo e **prende a pasta** com um clipe. Se o arquivo está em ordem, é rápido. Se não, ela folheia tudo, uma vez **para cada paciente**.

```animacao
recepcionista-do-consultorio-mongodb
```

## Juntar

```js mongosh
db.clientes.insertMany([{ _id: 7, nome: "Ana", cidade: "Santos" }, { _id: 8, nome: "Beto", cidade: "Recife" }]).acknowledged
db.pedidos.insertMany([
  { _id: 1, clienteId: 7, total: 120 }, { _id: 2, clienteId: 8, total: 80 }, { _id: 3, clienteId: 99, total: 45 }
]).acknowledged
db.pedidos.aggregate([
  { $lookup: { from: "clientes", localField: "clienteId", foreignField: "_id", as: "cliente" } }
])
```

O resultado:

```text resposta
[
  {
    _id: 1,
    clienteId: 7,
    total: 120,
    cliente: [ { _id: 7, nome: 'Ana', cidade: 'Santos' } ]
  },
  {
    _id: 2,
    clienteId: 8,
    total: 80,
    cliente: [ { _id: 8, nome: 'Beto', cidade: 'Recife' } ]
  },
  { _id: 3, clienteId: 99, total: 45, cliente: [] }
]
```

| Campo | Quer dizer |
| --- | --- |
| `from` | A outra coleção |
| `localField` | O campo **daqui** |
| `foreignField` | O campo **de lá** |
| `as` | O nome da lista que nasce |

O pedido 3 tem um cliente que não existe, e ficou com a lista **vazia**. Não some.

## De lista para ficha

Quando só pode haver um, tire da lista:

```js mongosh
db.pedidos.aggregate([
  { $lookup: { from: "clientes", localField: "clienteId", foreignField: "_id", as: "cliente" } },
  { $set: { cliente: { $first: "$cliente" } } },
  { $project: { total: 1, quem: { $ifNull: ["$cliente.nome", "desconhecido"] } } }
])
```

O resultado:

```text resposta
[
  { _id: 1, total: 120, quem: 'Ana' },
  { _id: 2, total: 80, quem: 'Beto' },
  { _id: 3, total: 45, quem: 'desconhecido' }
]
```

## O índice do outro lado

Aqui, `foreignField` é o `_id`, que já tem índice. Ao contrário, "clientes com os seus pedidos", o campo é `clienteId`:

```js mongosh
db.pedidos.createIndex({ clienteId: 1 })
db.clientes.aggregate([
  { $lookup: { from: "pedidos", localField: "_id", foreignField: "clienteId", as: "pedidos" } },
  { $project: { nome: 1, quantos: { $size: "$pedidos" } } }
])
```

O resultado:

```text resposta
clienteId_1
[
  { _id: 7, nome: 'Ana', quantos: 1 },
  { _id: 8, nome: 'Beto', quantos: 1 }
]
```

Sem esse índice, mil clientes e um milhão de pedidos podem custar mil leituras da coleção inteira.

## Filtre antes

Corte com `$match` e `$limit` **antes** do `$lookup`. Juntar 20 fichas é barato. Juntar 200 mil para depois mostrar 20, não.

> [!nao] Tela principal com três `$lookup`
>
> É sinal de tabelas do SQL dentro do MongoDB. Copie para o pedido os dois ou três campos que a tela mostra: é a [referência estendida](/conceitos/padrao-referencia-estendida).

> [!atencao] Tipos iguais dos dois lados
>
> `clienteId: "7"`, texto, não combina com `_id: 7`, número. O resultado é uma lista vazia, sem aviso. Aliás, essa é a causa mais comum de "o meu lookup não funciona".
