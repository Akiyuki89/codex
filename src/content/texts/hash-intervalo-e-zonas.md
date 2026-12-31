> [!definicao]
>
> Com a chave escolhida, falta decidir **como** repartir. Por **intervalo**, os valores vizinhos ficam juntos. Por **hash**, são embaralhados. Por **zona**, você diz qual faixa mora em quais servidores.

> [!analogia] Guardar um baralho em três caixas
>
> Pela **ordem**: do ás ao cinco em uma, do seis ao dez em outra. Fácil de pegar "do três ao cinco". **Embaralhado**: cada caixa fica com a mesma quantidade, mas para pegar do três ao cinco você abre todas. Por **naipe**: copas sempre na caixa vermelha, porque **é a regra**.

```animacao
baralho-em-caixas-mongodb
```

## Lado a lado

```js mongosh
const ns = (c) => db.getName() + "." + c;
sh.shardCollection(ns("ordem"), { n: 1 }).ok
sh.splitAt(ns("ordem"), { n: 500 }).ok
const aqui = db.getSiblingDB("config").databases.findOne({ _id: db.getName() }).primary;
sh.moveChunk(ns("ordem"), { n: 500 }, aqui === "a" ? "b" : "a").ok
sh.shardCollection(ns("mistura"), { n: "hashed" }).ok
const cartas = Array.from({ length: 1000 }, (_, n) => ({ n }));
db.ordem.insertMany(cartas.map((x) => ({ ...x }))).insertedCount
db.mistura.insertMany(cartas.map((x) => ({ ...x }))).insertedCount
```

Quantos shards são consultados para achar "do 10 ao 20"?

```js mongosh
const shards = (c, f) => db[c].find(f).explain().queryPlanner.winningPlan.shards.length;
({ intervalo: shards("ordem", { n: { $gte: 10, $lte: 20 } }), hash: shards("mistura", { n: { $gte: 10, $lte: 20 } }) })
({ intervalo: shards("ordem", { n: 10 }), hash: shards("mistura", { n: 10 }) })
```

O resultado:

```text resposta
{ intervalo: 1, hash: 2 }
{ intervalo: 1, hash: 1 }
```

Na faixa, o hash precisa perguntar a todos. Em um valor exato, os dois vão direto.

| | Intervalo | Hash |
| --- | --- | --- |
| Busca por faixa | Um ou poucos shards | Todos |
| Busca por valor exato | Um | Um |
| Chave que só cresce | Tudo cai em um | Espalha |

## Zonas

"Os dados dos brasileiros ficam em servidores no Brasil":

```js mongosh
sh.addShardToZone("a", "brasil").ok
sh.addShardToZone("b", "europa").ok
sh.updateZoneKeyRange(ns("clientes"), { pais: "BR", _id: MinKey() }, { pais: "BR", _id: MaxKey() }, "brasil").ok
sh.updateZoneKeyRange(ns("clientes"), { pais: "PT", _id: MinKey() }, { pais: "PT", _id: MaxKey() }, "europa").ok
sh.shardCollection(ns("clientes"), { pais: 1, _id: 1 }).ok
```

```js mongosh
db.clientes.insertMany([{ _id: 1, pais: "BR" }, { _id: 2, pais: "PT" }, { _id: 3, pais: "BR" }]).insertedCount
const mora = (f) => db.clientes.find(f).explain().queryPlanner.winningPlan.shards.map((s) => s.shardName).join();
"BR em " + mora({ pais: "BR" }) + ", PT em " + mora({ pais: "PT" })
```

O resultado:

```text resposta
BR em a, PT em b
```

O campo da zona precisa ser o **começo** da chave.

```ramos
Para que usar zonas?
A lei exige os dados no país -> Uma zona por país
Usuários longe -> Servidores perto de cada grupo
Dados velhos em disco barato -> Uma zona para o ano passado, outra para o atual
```

> [!nao] Zona sem espaço
>
> Se a zona "brasil" tem um shard só e ele encher, o balanceador **não pode** ajudar: a regra é sua. Planeje dois shards por zona, ou vigie o disco.

> [!atencao] Hash em um dos campos
>
> Dá para misturar: `{ clienteId: 1, _id: "hashed" }` mantém o cliente localizável e espalha as fichas dele.
