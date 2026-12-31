> [!definicao]
>
> A **shard key** é o campo, ou os campos, que o MongoDB usa para decidir em qual **shard** cada ficha mora.

> [!analogia] Fila do banco por letra
>
> "Guichê 1: nomes de A a M. Guichê 2: de N a Z." Parece justo. Se separar por **"é cliente ou não é"**, só há dois guichês possíveis, para sempre. E, se for por **hora de chegada**, todo mundo que chega agora vai para o **mesmo** guichê.

```animacao
fila-por-letra-mongodb
```

## Quatro perguntas

| Pergunta | Ruim | Bom |
| --- | --- | --- |
| Há muitos valores? | `pais`, `estado` | `clienteId` |
| Algum valor tem fichas demais? | `loja`, se uma vende 80% | `clienteId` |
| Só cresce? | `criadoEm`, `ObjectId` | `clienteId`, ou um hash |
| As buscas usam? | Um código que ninguém procura | O campo que está em quase todo `find` |

## Ver o erro mais comum

Uma coleção dividida pela **data**. Todas as gravações de agora têm datas maiores que as antigas:

```js mongosh
const ns = (c) => db.getName() + "." + c;
sh.shardCollection(ns("porData"), { em: 1 }).ok
sh.splitAt(ns("porData"), { em: ISODate("2026-01-01") }).ok
const donoAtual = db.getSiblingDB("config").databases.findOne({ _id: db.getName() }).primary;
sh.moveChunk(ns("porData"), { em: ISODate("2025-01-01") }, donoAtual === "a" ? "b" : "a").ok
sh.shardCollection(ns("porCliente"), { cliente: "hashed" }).ok
const agora = Array.from({ length: 4000 }, (_, i) => ({ em: new Date(Date.UTC(2026, 7, 1) + i * 1000), cliente: i % 500 }));
db.porData.insertMany(agora.map((x) => ({ ...x }))).insertedCount
db.porCliente.insertMany(agora.map((x) => ({ ...x }))).insertedCount
```

```js mongosh
const onde = (c) => db[c].aggregate([{ $collStats: { count: {} } }, { $project: { _id: 0, shard: 1, count: 1 } }]).toArray().map((x) => x.shard + ": " + x.count).sort().join(", ");
onde("porData")
onde("porCliente")
```

O resultado:

```text resposta
a: 0, b: 4000
a: 2080, b: 1920
```

Pela data, **um** servidor recebeu tudo, e o outro ficou olhando. Você paga por dois e usa um.

## Dois campos juntos

`{ clienteId: 1, _id: 1 }` costuma ser uma ótima chave:

- As fichas de um cliente ficam **juntas**: a busca vai a um shard só.
- Se um cliente crescer demais, o `_id` permite **dividir** as fichas dele.

## Perguntar ao banco

O MongoDB tem um comando que lê os dados e as consultas de verdade e dá notas à chave que você está pensando:

```js exemplo
db.pedidos.analyzeShardKey({ clienteId: 1, _id: 1 })
```

Ele conta quantos valores existem, quais são os mais repetidos e se a chave só cresce. Para analisar também as buscas, ligue antes a amostragem, com `configureQueryAnalyzer`.

```ramos
Qual a cara do seu sistema?
Muitos clientes, cada um vê os seus dados -> { clienteId: 1, _id: 1 }
Sempre se busca por um código -> { codigo: "hashed" }
Medidas de sensores -> { sensorId: 1, em: 1 }
Um cliente é 60% de tudo -> { clienteId: 1, _id: 1 }, para poder dividi-lo
```

> [!nao] Muitas fichas com o mesmo valor
>
> Fichas com chave **idêntica** não podem ser separadas. Formam um bloco gigante (*jumbo*), preso a um shard. Se você já vê que isso vai acontecer, acrescente um segundo campo.

> [!atencao] Errou?
>
> Desde o MongoDB 5.0, dá para trocar com o [`reshardCollection`](/conceitos/reshardcollection). Custa tempo, disco e atenção. Pensar antes ainda é mais barato.
