> [!definicao]
>
> Em um cluster, uma coleção **não dividida** fica inteira em um shard, o **shard primário** do banco. O **`moveCollection`** a leva para outro, e o **`unshardCollection`** desfaz uma divisão.

> [!analogia] Móveis pela casa
>
> Tudo o que chega fica na **sala**: sofá, estante, bicicleta. A sala lota, e o quarto está vazio. Não é preciso serrar o sofá ao meio: basta **levar a estante para o quarto**.

```animacao
moveis-pela-casa-mongodb
```

```js mongosh
const mora = (c) => db[c].aggregate([{ $collStats: { count: {} } }]).toArray().map((x) => x.shard).sort().join(" e ");
db.produtos.insertMany(Array.from({ length: 500 }, (_, i) => ({ i }))).insertedCount
db.registros.insertMany(Array.from({ length: 500 }, (_, i) => ({ i }))).insertedCount
```

## Mudar uma de lugar

As duas nasceram no mesmo shard. Levo uma para o outro:

```js mongosh
const ns = (c) => db.getName() + "." + c;
const outro = mora("registros") === "a" ? "b" : "a";
db.adminCommand({ moveCollection: ns("registros"), toShard: outro }).ok
mora("produtos") !== mora("registros") ? "agora estão em shards diferentes" : "no mesmo shard"
```

O resultado:

```text resposta
1
agora estão em shards diferentes
```

As cargas se separaram, **sem escolher shard key** nenhuma. Para muitos sistemas, isso já basta.

## Dividir e desdividir

```js mongosh
db.produtos.createIndex({ _id: "hashed" })
sh.shardCollection(ns("produtos"), { _id: "hashed" }).ok
db.adminCommand({ reshardCollection: ns("produtos"), key: { _id: "hashed" }, numInitialChunks: 4, forceRedistribution: true }).ok
mora("produtos")
db.adminCommand({ unshardCollection: ns("produtos") }).ok
mora("produtos").length === 1 ? "de volta a um shard só" : mora("produtos")
db.produtos.countDocuments()
```

O resultado:

```text resposta
_id_hashed
1
1
a e b
1
de volta a um shard só
500
```

O `reshardCollection` com a mesma chave e `forceRedistribution` serviu para espalhar as fichas na hora, sem esperar o balanceador.

Antes do MongoDB 8.0, dividir era uma decisão **sem volta**. Hoje, dá para se arrepender.

## Os três comandos

| Comando | Move | Desde |
| --- | --- | --- |
| `moveCollection` | Uma coleção não dividida | 8.0 |
| `unshardCollection` | Junta uma dividida em um shard | 8.0 |
| `movePrimary` | **Tudo** o que não é dividido em um banco | Antigo |

O `movePrimary` ainda serve para esvaziar um shard que vai ser aposentado. Ele é mais bruto: as gravações nas coleções que estão sendo movidas falham enquanto dura.

```ramos
Um shard está sobrecarregado
Duas coleções grandes no mesmo lugar -> moveCollection em uma delas
Uma coleção enorme -> Divida essa
Muitos bancos pequenos, um por cliente -> Espalhe os bancos entre os shards
```

> [!nao] Fazer junção entre shards diferentes
>
> Um `$lookup` entre duas coleções no mesmo shard é local. Depois de separá-las, vira conversa pela rede. Mova **juntas** as que são sempre lidas juntas.

> [!atencao] Por trás, é o resharding
>
> O `moveCollection` copia tudo e troca no fim, como o [`reshardCollection`](/conceitos/reshardcollection). Precisa de disco livre no destino, leva pelo menos uns cinco minutos e tem a mesma pausa curta.
