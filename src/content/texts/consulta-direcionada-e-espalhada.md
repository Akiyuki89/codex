> [!definicao]
>
> Uma consulta **direcionada** tem a [shard key](/conceitos/shard-key) no filtro, e o `mongos` a manda ao shard certo. Uma consulta **espalhada** não tem, e o `mongos` pergunta a **todos** e junta as respostas.

> [!analogia] Procurar no prédio
>
> "Ele mora no **302**": você sobe e toca uma campainha. "Procuro um homem de bigode": você toca em **todas** as portas e só termina quando a última pessoa, a mais lenta, atender.

```animacao
campainhas-do-predio-mongodb
```

```js mongosh
const ns = db.getName() + ".pedidos";
sh.shardCollection(ns, { cliente: "hashed" }).ok
db.pedidos.insertMany(Array.from({ length: 6000 }, (_, i) => ({ cliente: i % 300, estado: i % 50 ? "pago" : "aberto", total: i % 97 }))).insertedCount
db.pedidos.createIndex({ estado: 1 })
```

## Perguntar ao `explain`

```js mongosh
const ver = (f) => { const e = db.pedidos.find(f).explain("executionStats"); return { etapa: e.queryPlanner.winningPlan.stage, shards: e.queryPlanner.winningPlan.shards.length, achou: e.executionStats.nReturned }; };
ver({ cliente: 42 })
ver({ estado: "aberto" })
ver({ cliente: 42, estado: "pago" })
```

O resultado:

```text resposta
{ etapa: 'SINGLE_SHARD', shards: 1, achou: 20 }
{ etapa: 'SHARD_MERGE', shards: 2, achou: 120 }
{ etapa: 'SINGLE_SHARD', shards: 1, achou: 20 }
```

`SINGLE_SHARD` é a direcionada. `SHARD_MERGE` é a espalhada: o `mongos` juntou as partes.

## Por que a espalhada não cresce

| | 2 shards | 20 shards |
| --- | --- | --- |
| Direcionada: cada busca ocupa | 1 | 1 |
| 1.000 buscas por segundo, por shard | 500 | 50 |
| Espalhada: cada busca ocupa | 2 | 20 |
| 1.000 buscas por segundo, por shard | 1.000 | 1.000 |

Com buscas espalhadas, acrescentar servidores **não alivia ninguém**. E basta um deles estar lento para a busca toda ficar lenta.

## Nem toda espalhada é problema

- Um relatório por dia: tudo bem.
- Uma agregação grande até **ganha**: cada shard soma a sua parte ao mesmo tempo.
- A tela que abre mil vezes por minuto: essa precisa ser direcionada.

## Direcionar

```ramos
A tela busca por outro campo
A chave pode entrar no filtro -> Acrescente: { cliente, numero }
Sempre se busca só pelo número -> Ponha o cliente dentro do número: "C42-1001"
Uma coleção pequena que liga um ao outro -> { _id: numero, cliente }
Quase todas as buscas usam esse campo -> A chave está errada: reshardCollection
```

> [!nao] `updateOne` sem a chave
>
> Mudar ou apagar **uma** ficha sem a shard key no filtro obriga o cluster a combinar com todos quem vai fazer. Funciona desde o MongoDB 7.0, e é bem mais lento. Leve a chave junto.

> [!atencao] Ordenar e limitar
>
> `sort` com `limit: 10` espalhado faz **cada** shard devolver 10, e o `mongos` escolhe os 10 melhores. Já um `skip(10000)` faz cada um devolver 10.010. Use a [paginação por cursor](/conceitos/paginacao-por-cursor-no-mongodb).
