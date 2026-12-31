> [!definicao]
>
> **Projeção** é a escolha de quais campos voltam na resposta. É o **segundo argumento** do `find`.

> [!analogia] Cardápio e cozinha
>
> Você pediu o nome e o preço do prato. O garçom não traz a receita, a nota da feira e o contrato do cozinheiro. Traz **o que você pediu**, e a mesa fica livre.

```animacao
cardapio-e-cozinha-mongodb
```

## Ligar

```js mongosh
db.usuarios.insertOne({
  _id: 1, nome: "Bia", email: "bia@exemplo.com", senhaHash: "x9f3", bio: "um texto longo",
  endereco: { cidade: "Santos", cep: "11000-000" }, pedidos: [10, 11, 12, 13]
}).acknowledged
db.usuarios.find({}, { nome: 1, email: 1 })
db.usuarios.find({}, { _id: 0, nome: 1, "endereco.cidade": 1 })
```

O resultado:

```text resposta
[ { _id: 1, nome: 'Bia', email: 'bia@exemplo.com' } ]
[ { nome: 'Bia', endereco: { cidade: 'Santos' } } ]
```

- `1` quer dizer "traga este".
- O `_id` vem de brinde. Para tirar, `_id: 0`.
- Com ponto, você pega um campo [de dentro](/conceitos/documentos-aninhados).

## Desligar

"Tudo, menos estes":

```js mongosh
db.usuarios.find({}, { senhaHash: 0, bio: 0, pedidos: 0 })
```

O resultado:

```text resposta
[
  {
    _id: 1,
    nome: 'Bia',
    email: 'bia@exemplo.com',
    endereco: { cidade: 'Santos', cep: '11000-000' }
  }
]
```

## Não misture

```js mongosh
db.usuarios.find({}, { nome: 1, senhaHash: 0 })
```

O resultado:

```text resposta
MongoServerError[Location31254]: Cannot do exclusion on field senhaHash in inclusion projection
```

Ou você diz o que **quer**, ou o que **não quer**. A única exceção é o `_id`.

## Pedaço de lista

```js mongosh
db.usuarios.find({}, { _id: 0, pedidos: { $slice: -2 }, nome: 1 })
```

O resultado:

```text resposta
[ { nome: 'Bia', pedidos: [ 12, 13 ] } ]
```

Vieram os dois últimos pedidos.

## No Node.js, o lugar muda

```js exemplo
await usuarios.find({}, { projection: { nome: 1 } }).toArray();
await usuarios.find({}).project({ nome: 1 }).toArray();
```

No driver, o segundo argumento é uma ficha de **opções**. Se você escrever `find({}, { nome: 1 })` como no `mongosh`, ele ignora e traz tudo.

> [!nao] `{ senhaHash: 0 }` como proteção
>
> No dia em que alguém criar o campo `tokenDeRecuperacao`, ele vai junto para a tela. Prefira **ligar** os campos permitidos. O que é novo fica de fora sozinho.

> [!atencao] Pode ficar mais rápido ainda
>
> Se todos os campos pedidos estão no índice, o banco nem abre a ficha. É a [consulta coberta](/conceitos/consulta-coberta-no-mongodb), e o `_id: 0` costuma ser o detalhe que falta.
