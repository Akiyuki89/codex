> [!definicao]
>
> O campo **`_id`** é obrigatório, único na coleção e **não pode mudar** depois. Se você informar um valor, o banco usa o seu.

> [!analogia] Placa ou nome
>
> O carro tem uma placa. Ela é única, e ele fica com ela por muito tempo. A cor não serve: há milhares de carros brancos, e alguém pode pintar. Escolher um `_id` é procurar a **placa** do seu dado.

```animacao
placa-ou-cor-mongodb
```

## Quando o código já existe

A sigla de um estado, o código de um aeroporto, o número de uma nota: já são únicos lá fora.

```js mongosh
db.estados.insertMany([
  { _id: "SP", nome: "São Paulo" },
  { _id: "BA", nome: "Bahia" }
]).acknowledged
db.estados.findOne({ _id: "BA" })
```

O resultado:

```text resposta
{ _id: 'BA', nome: 'Bahia' }
```

Você ganha duas coisas: a busca por sigla usa o índice que o `_id` já tem, e ninguém cadastra "BA" duas vezes.

## Uma ficha como `_id`

Quando a identidade é a soma de duas coisas, junte as duas:

```js mongosh
db.presencas.insertOne({ _id: { aluno: 12, dia: "2026-08-03" }, presente: true }).acknowledged
db.presencas.insertOne({ _id: { aluno: 12, dia: "2026-08-03" }, presente: false })
```

O resultado:

```text resposta
MongoServerError: E11000 duplicate key error collection: loja.presencas index: _id_ dup key: { _id: { aluno: 12, dia: "2026-08-03" } }
```

O banco impediu marcar duas vezes o mesmo aluno no mesmo dia.

A **ordem** dos campos faz parte da identidade: `{ aluno, dia }` e `{ dia, aluno }` são diferentes. Escolha uma e use sempre.

## O que usar

```ramos
Seu dado já tem um código único que nunca muda?
Sim, como sigla ou número de nota -> Use esse código
Não -> Deixe o ObjectId nascer sozinho
Precisa criar o código no celular, sem internet -> UUID
A pessoa quer um número curto, como pedido 1001 -> ObjectId no _id e o número em outro campo
```

## O caso do 1, 2, 3…

O MongoDB não numera sozinho. Quem precisa faz um contador:

```js mongosh
const proximo = nome => db.contadores.findOneAndUpdate(
  { _id: nome }, { $inc: { valor: 1 } }, { upsert: true, returnDocument: "after" }
).valor
proximo("pedido")
proximo("pedido")
```

O resultado:

```text resposta
1
2
```

Funciona, mas todos os pedidos do sistema passam a disputar **uma** ficha. Use só quando a pessoa precisa do número, e deixe o `_id` fora disso.

> [!nao] E-mail como `_id`
>
> A pessoa troca de e-mail, e o `_id` não troca. Você teria de criar outra ficha, copiar tudo e consertar cada lugar que apontava para a antiga. Coloque o e-mail em um campo com [índice único](/conceitos/indice-unico-no-mongodb).

> [!atencao] Não use lista
>
> O `_id` aceita quase tudo, menos listas e expressões regulares.
