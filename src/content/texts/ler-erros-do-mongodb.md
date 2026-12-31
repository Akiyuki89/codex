> [!definicao]
>
> Todo erro tem um **remetente**. Pode ser o seu JavaScript, a rede ou o servidor. Saber quem reclamou já resolve metade do problema.

> [!analogia] Entrega que não chegou
>
> O endereço estava ilegível? A rua estava fechada? Ou o porteiro **recusou** o pacote? São três problemas diferentes, e cada um se resolve em um lugar.

```animacao
entrega-que-nao-chegou-mongodb
```

## Quem reclamou?

```ramos
Como começa a mensagem?
SyntaxError ou ReferenceError -> Você digitou algo errado
MongoServerSelectionError -> Ninguém atendeu no endereço
MongoNetworkError -> A conexão caiu no meio
MongoServerError -> O banco ouviu e recusou
MongoInvalidArgumentError -> O programa nem enviou; falta algo no comando
```

## 1. Erro de digitação

```js mongosh
db.produtos.insertone({ nome: "Caneca" })
```

O resultado:

```text resposta
TypeError: db.produtos.insertone is not a function
```

`is not a function` quer dizer "não existe comando com esse nome". O certo é `insertOne`, com O maiúsculo.

## 2. Ninguém atendeu

```bash
mongosh "mongodb://localhost:27099/?serverSelectionTimeoutMS=1000"
```

```text saída
MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27099
```

`ECONNREFUSED` significa "a porta está fechada". Confira, nesta ordem:

1. O servidor está ligado?
2. A porta e o nome estão certos?
3. No Atlas: o seu IP está na lista?

## 3. O banco recusou

```js mongosh
db.produtos.insertOne({ _id: 1, nome: "Caneca" })
db.produtos.insertOne({ _id: 1, nome: "Boné" })
```

O resultado:

```text resposta
{ acknowledged: true, insertedId: 1 }
MongoServerError: E11000 duplicate key error collection: loja.produtos index: _id_ dup key: { _id: 1 }
```

Leia por partes:

| Pedaço | O que diz |
| --- | --- |
| `E11000` | O código do erro. É o melhor texto para pesquisar |
| `duplicate key` | O motivo: valor repetido |
| `index: _id_` | Qual regra foi quebrada |
| `dup key: { _id: 1 }` | O valor que se repetiu |

## 4. O comando está mal montado

```js mongosh
db.produtos.updateOne({ _id: 1 }, { nome: "Caneca azul" })
db.produtos.find({ preco: { $maior: 10 } })
```

O resultado:

```text resposta
MongoInvalidArgumentError: Update document requires atomic operators
MongoServerError[BadValue]: unknown operator: $maior
```

No primeiro, faltou o `$set`. No segundo, o operador `$maior` não existe: o certo é `$gt`.

> [!nao] Tentar de novo até passar
>
> Repetir ajuda só nos erros de rede. Um valor repetido ou um operador que não existe vai falhar mil vezes seguidas. Veja [quais erros aceitam nova tentativa](/conceitos/erros-e-tentativas-no-mongodb).

> [!atencao] Pesquise o código, e não a frase
>
> `E11000` ou `code: 11000` levam à documentação. A frase inteira traz o nome da **sua** coleção, que ninguém mais tem.
