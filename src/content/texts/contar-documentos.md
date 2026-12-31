> [!definicao]
>
> **`countDocuments`** conta as fichas que combinam com um filtro. **`estimatedDocumentCount`** devolve o total que o banco já tem anotado.

> [!analogia] Placa do estacionamento
>
> Você pode andar pelo pátio contando os carros **azuis**. Demora, mas é exato. Ou olhar a placa da entrada: "312 carros". Na hora, só que ela não sabe a cor.

```animacao
placa-do-estacionamento-mongodb
```

## Os dois

```js mongosh
db.carros.insertMany(Array.from({ length: 300 }, (_, i) => ({ _id: i, cor: i % 3 ? "preto" : "azul" }))).acknowledged
db.carros.countDocuments({ cor: "azul" })
db.carros.countDocuments()
db.carros.estimatedDocumentCount()
```

O resultado:

```text resposta
100
300
300
```

| | `countDocuments` | `estimatedDocumentCount` |
| --- | --- | --- |
| Filtro | Sim | Não |
| Como responde | Conta agora | Lê um número já guardado |
| Coleção com 100 milhões | Pode demorar muito | Instantâneo |
| Pode errar? | Não | Um pouco, depois de uma queda do servidor |

## Contar com filtro custa

Para contar os azuis, o banco precisa passar por todos os azuis. Com um [índice](/conceitos/indice-simples-no-mongodb) em `cor`, ele conta no índice, sem abrir as fichas. Sem índice, lê **a coleção inteira**.

## "Mais de 99"

Ninguém precisa saber que há 48.211 notificações. Pare de contar cedo:

```js mongosh
const n = db.carros.countDocuments({ cor: "azul" }, { limit: 51 })
n > 50 ? "50+" : n
```

O resultado:

```text resposta
50+
```

O banco para no 51.

## Existe algum?

```js mongosh
db.carros.findOne({ cor: "azul" }, { _id: 1 }) !== null
```

O resultado:

```text resposta
true
```

Uma ficha basta para responder. Contar todas para saber se é "maior que zero" é trabalho jogado fora.

> [!nao] `find().toArray().length`
>
> Traz **todas** as fichas pela rede só para saber quantas são. Com dez mil, já trava a tela. Peça a conta ao banco.

> [!atencao] O antigo `count()`
>
> Tutoriais velhos usam `db.carros.count()`. Ele foi trocado pelos dois acima, justamente porque às vezes contava e às vezes adivinhava, sem dizer qual.
