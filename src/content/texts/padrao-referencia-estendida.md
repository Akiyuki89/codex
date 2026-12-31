> [!definicao]
>
> A **referência estendida** guarda o `_id` da outra ficha **e** uma cópia dos poucos campos usados o tempo todo.

> [!analogia] Cartão de visita
>
> No cartão há nome e telefone. Não há a história de vida. Para o dia a dia, **basta o cartão**. Para saber mais, você liga.

```animacao
cartao-de-visita-mongodb
```

## Sem e com

```js mongosh
db.clientes.insertOne({ _id: 7, nome: "Bia", email: "bia@exemplo.com", pontos: 320, nascimento: "1990-05-12" }).acknowledged
db.pedidos.insertMany([
  { _id: 1, cliente: { _id: 7, nome: "Bia" }, total: 65 },
  { _id: 2, cliente: { _id: 7, nome: "Bia" }, total: 180 }
]).acknowledged
db.pedidos.find({}, { "cliente.nome": 1, total: 1 })
```

O resultado:

```text resposta
[
  { _id: 1, cliente: { nome: 'Bia' }, total: 65 },
  { _id: 2, cliente: { nome: 'Bia' }, total: 180 }
]
```

A lista de pedidos mostra o nome sem tocar em `clientes`. Só com `clienteId`, cada tela precisaria de um [`$lookup`](/conceitos/lookup-no-mongodb).

Quem abre o pedido e quer o e-mail segue o `_id`:

```js mongosh
db.clientes.findOne({ _id: db.pedidos.findOne({ _id: 1 }).cliente._id }, { email: 1 })
```

O resultado:

```text resposta
{ _id: 7, email: 'bia@exemplo.com' }
```

## Que campos copiar

| Campo | Copiar? | Por quê |
| --- | --- | --- |
| Nome | Sim | Aparece em toda lista e muda raramente |
| Foto pequena | Sim | Idem |
| Pontos | Não | Muda toda hora |
| E-mail | Não | A lista não mostra, e é dado pessoal |
| Endereço de entrega | Sim, como **foto** do dia | Não deve mudar depois |

## Quando o nome muda

Atualize as cópias pelo `_id`, em segundo plano:

```js mongosh
db.pedidos.updateMany({ "cliente._id": 7 }, { $set: { "cliente.nome": "Bia Lima" } }).modifiedCount
```

O resultado:

```text resposta
2
```

Ou decida que **não** muda: no pedido de 2024, a pessoa se chamava assim. É uma decisão do negócio, então pergunte.

> [!nao] Estender demais
>
> Primeiro o nome, depois o e-mail, o telefone, a cidade… e o pedido carrega um cliente inteiro, desatualizado. A cada campo novo, pergunte: **qual tela** usa isto na lista?

> [!atencao] Um índice em `"cliente._id"`
>
> Sem ele, atualizar as cópias e abrir "pedidos da Bia" leem a coleção inteira. Crie junto com o campo.
