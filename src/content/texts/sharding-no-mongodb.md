> [!definicao]
>
> **Sharding** (fragmentação) é **dividir** uma coleção entre vários grupos de servidores. Cada grupo, chamado **shard**, guarda uma parte. A aplicação fala com um porteiro, que sabe onde está cada ficha.

> [!analogia] Lista telefônica em volumes
>
> A lista de uma cidade grande não cabe em um livro só. Então há o volume **A–H**, o **I–P** e o **Q–Z**. Para achar o Beto, você abre só o primeiro. Se copiasse a lista inteira três vezes, seria outra coisa: **cópias**, e não volumes.

```animacao
lista-em-volumes-mongodb
```

## Dividir não é copiar

| | Réplica | Sharding |
| --- | --- | --- |
| Cada servidor tem | Tudo | Uma parte |
| Serve para | Aguentar a queda de um | Caber e aguentar mais gravações |
| Com 3 servidores de 1 TB | 1 TB de dados | 3 TB de dados |

Na prática, usam-se os dois juntos: **cada shard é uma réplica** de três servidores.

## Ver acontecer

Este cluster de estudo tem dois shards, `a` e `b`. Quem conversa com a aplicação é o `mongos`:

```js mongosh
sh.shardCollection(db.getName() + ".pessoas", { _id: "hashed" }).ok
const muitas = Array.from({ length: 10000 }, (_, i) => ({ _id: i, nome: "Pessoa " + i }));
db.pessoas.insertMany(muitas).insertedCount
```

```js mongosh
Object.fromEntries(db.pessoas.aggregate([{ $collStats: { count: {} } }, { $project: { _id: "$shard", count: 1 } }]).toArray().map((x) => ["shard " + x._id, x.count]))
db.pessoas.countDocuments()
db.pessoas.findOne({ _id: 42 })
```

O resultado:

```text resposta
{ 'shard a': 5008, 'shard b': 4992 }
10000
{ _id: 42, nome: 'Pessoa 42' }
```

As 10 mil fichas se dividiram quase ao meio. O `find` e a contagem são os de sempre: a aplicação **não mudou**.

## O que melhora e o que piora

```ramos
Com sharding
Espaço em disco -> Soma dos servidores
Gravações por segundo -> Divididas entre eles
Busca pelo campo da divisão -> Vai a um só: rápida
Busca por outro campo -> Pergunta a todos: mais lenta
Operação e custo -> Mais servidores, mais peças, mais alertas
```

O campo que divide é a [shard key](/conceitos/shard-key). É a decisão mais importante de todas, e errar nela custa caro.

> [!nao] Fragmentar para ficar rápido
>
> Se a busca é lenta por falta de índice, ela será lenta em **vários** servidores. Sharding resolve **volume**, e não consulta ruim. Veja se você [precisa dele](/conceitos/preciso-de-sharding).

> [!atencao] Só o que é grande
>
> A divisão é por **coleção**. Os pedidos, que são bilhões, são divididos. A lista de países fica inteira em um shard, e tudo bem.
