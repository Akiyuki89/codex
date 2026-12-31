> [!definicao]
>
> Um **documento aninhado** é uma ficha que mora dentro de um campo de outra ficha.

> [!analogia] Bolsa com nécessaire
>
> Na bolsa há a carteira, as chaves e uma nécessaire. Dentro **dela**, escova e batom. Para pedir o batom, você diz o caminho: "na bolsa, na nécessaire, o batom". O ponto do MongoDB é esse caminho.

```animacao
bolsa-com-necessaire-mongodb
```

## Uma ficha dentro da outra

```js mongosh
db.clientes.insertOne({
  _id: 1,
  nome: "Bia",
  endereco: { rua: "Rua das Flores, 10", cidade: "Santos", cep: "11000-000" }
}).acknowledged
db.clientes.findOne({ "endereco.cidade": "Santos" }, { "endereco.cidade": 1 })
```

O resultado:

```text resposta
{ _id: 1, endereco: { cidade: 'Santos' } }
```

`"endereco.cidade"` se lê "a cidade dentro do endereço". As **aspas são obrigatórias** quando há ponto.

## Mudar só um pedaço

```js mongosh
db.clientes.updateOne({ _id: 1 }, { $set: { "endereco.cep": "11010-200" } }).modifiedCount
db.clientes.findOne({ _id: 1 }).endereco
```

O resultado:

```text resposta
1
{ rua: 'Rua das Flores, 10', cidade: 'Santos', cep: '11010-200' }
```

Agora compare com o jeito que dá errado:

```js mongosh
db.clientes.updateOne({ _id: 1 }, { $set: { endereco: { cep: "11010-200" } } }).modifiedCount
db.clientes.findOne({ _id: 1 }).endereco
```

O resultado:

```text resposta
1
{ cep: '11010-200' }
```

A rua e a cidade **sumiram**. Você mandou trocar a nécessaire inteira por outra com um item só.

## Quando agrupar

Agrupe quando os campos fazem sentido juntos:

- `endereco`: rua, cidade, CEP.
- `periodo`: início e fim.
- `pagamento`: forma, parcelas, valor.

Um grupo com nome ajuda quem lê e evita `enderecoRua`, `enderecoCidade`, `enderecoCep`.

## Quantos níveis?

O banco aceita 100. Na prática, depois do terceiro nível, tanto a leitura quanto a alteração ficam penosas. `pedido.cliente.endereco.cidade` já está no limite do confortável.

> [!nao] Comparar a ficha de dentro inteira
>
> `find({ endereco: { cidade: "Santos" } })` procura um endereço que tenha **só** a cidade, exatamente igual, com os campos na mesma ordem. Não acha a Bia. Use o ponto.

> [!atencao] Nomes com ponto
>
> Um campo chamado literalmente `"v1.2"` confunde todo mundo, porque o ponto quer dizer "dentro". O banco até aceita, com regras especiais. Prefira `v1_2`.
