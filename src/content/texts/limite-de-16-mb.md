> [!definicao]
>
> Um documento do MongoDB pode ter no máximo **16 MB**. Passou disso, o banco recusa.

> [!analogia] Mala de mão
>
> A companhia aérea tem uma medida: se não cabe, não embarca. A regra parece chata, mas protege **todo mundo**: um passageiro com um guarda-roupa na mão travaria a fila inteira.

```animacao
mala-de-mao-mongodb
```

## Quanto é 16 MB?

| Coisa | Tamanho aproximado |
| --- | --- |
| Um cadastro de cliente | 1 KB |
| Um pedido com 20 itens | 3 KB |
| Um romance, só o texto | 1 MB |
| O teto da ficha | 16 MB |

Uma ficha comum usa **menos de um milésimo** do teto.

## Medir

```js mongosh
db.pedidos.insertOne({ _id: 1, itens: Array.from({ length: 20 }, (_, i) => ({ produto: `Produto ${i}`, quantidade: 1, preco: 30 })) }).acknowledged
db.pedidos.aggregate([{ $project: { _id: 0, bytes: { $bsonSize: "$$ROOT" } } }])
```

O resultado:

```text resposta
[ { bytes: 1206 } ]
```

## Quem são as maiores?

```js mongosh
db.pedidos.aggregate([
  { $project: { bytes: { $bsonSize: "$$ROOT" } } },
  { $sort: { bytes: -1 } },
  { $limit: 5 }
])
```

O resultado:

```text resposta
[ { _id: 1, bytes: 1206 } ]
```

Rode isso de vez em quando. Se a primeira da lista é mil vezes maior que as outras, há uma lista [crescendo sem limite](/conceitos/arrays-sem-limite).

## Passar do teto

```js mongosh
db.pedidos.insertOne({ texto: "a".repeat(16 * 1024 * 1024 + 50000) })
```

O resultado:

```text resposta
MongoServerError: object to insert too large. size in bytes: 16827250, max size: 16777216
```

A ficha foi recusada inteira. Nada foi gravado pela metade.

## O problema vem antes do teto

O banco lê e guarda a ficha **inteira**, mesmo que você só queira o nome. Uma ficha de 5 MB:

- ocupa 5 MB da memória a cada leitura;
- viaja 5 MB pela rede, se você não [escolher os campos](/conceitos/projecao-no-mongodb);
- vai inteira para as réplicas em algumas alterações.

## O que fazer

```ramos
Por que a ficha está tão grande?
Uma lista que só cresce -> Outra coleção, uma ficha por item
Medições ao longo do tempo -> Séries temporais ou o padrão balde
Um arquivo dentro do campo -> Serviço de arquivos ou GridFS
Muito detalhe que quase ninguém lê -> Padrão subconjunto
```

> [!nao] "Ainda faltam 10 MB, está tranquilo"
>
> Se a ficha cresce todo dia, ela vai chegar lá, e o erro aparece em produção, para o cliente mais ativo. Resolva quando ela passar de algumas centenas de KB.

> [!atencao] O teto vale também para o resultado de uma etapa
>
> Em uma agregação, se um `$group` junta tudo em uma lista gigante, o resultado também esbarra nos 16 MB.
