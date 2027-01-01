> [!definicao]
>
> Quase todo comando funciona no cluster. O que muda é o **alcance**: uns olham uma chave, outros **várias**, outros **o servidor inteiro**. Cada grupo tem a sua regra.

> [!analogia] Três quadros, três perguntas
>
> "O que tem na **mesa 4**?" Um quadro responde. "**Quantas mesas** temos?" Nenhum quadro sabe sozinho: você passa nos **três** e soma. "**Troque** a mesa 4 com a 9"? Se estão em quadros diferentes, ninguém consegue fazer de uma vez só. Saber que tipo de pergunta é a sua evita surpresa.

```animacao
tres-perguntas-redis
```

## A tabela

| Família | No cluster |
| --- | --- |
| `GET`, `HSET`, `LPUSH`, `ZADD`… (uma chave) | Igual |
| `MGET`, `MSET`, `DEL a b`, `SINTER`, `LMOVE`, `RENAME` | Mesma gaveta |
| `MULTI`, `WATCH`, `EVAL`, `FCALL` | Mesma gaveta, e as chaves **declaradas** |
| `SCAN`, `KEYS`, `DBSIZE`, `RANDOMKEY` | Só as do nó perguntado |
| `FLUSHALL`, `CONFIG`, `INFO`, `SCRIPT LOAD` | Só naquele nó |
| `PUBLISH`, `SUBSCRIBE` | Funciona em todos, com custo |
| `SELECT`, `MOVE`, `SWAPDB` | Só o banco 0 |

## Várias chaves

O servidor recusa gavetas misturadas. Alguns **clientes** ajudam, repartindo o pedido:

```js varias.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
await cluster.mSet({ 'mesa:1': 'calabresa', 'mesa:2': 'atum', 'mesa:3': 'bacon' })
console.log(await cluster.mGet(['mesa:1', 'mesa:2', 'mesa:3']))
try {
  await cluster.rename('mesa:1', 'mesa:9')
} catch (erro) {
  console.log('RENAME:', erro.message)
}
cluster.destroy()
```

O resultado:

```text saída
[ 'calabresa', 'atum', 'bacon' ]
RENAME: CROSSSLOT Keys in request don't hash to the same slot
```

Aqui o pacote `redis` (versão 6) mandou um pedaço a cada nó e juntou as respostas. **Nem toda biblioteca faz isso**, e há um preço: o `MSET` deixa de ser tudo de uma vez. Um nó pode falhar e os outros não.

## Percorrer tudo

Cada nó só conhece as suas chaves. Para ver todas, passe por **cada principal**:

```js percorrer.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
for (let i = 0; i < 600; i++) await cluster.set(`sessao:${i}`, 'x')

let total = 0
for (const no of cluster.masters) {
  const c = await cluster.nodeClient(no)
  let aqui = 0
  for await (const chaves of c.scanIterator({ MATCH: 'sessao:*', COUNT: 200 })) aqui += chaves.length
  console.log(no.address, aqui)
  total += aqui
}
console.log('Total:', total)
cluster.destroy()
```

O resultado:

```text saída
127.0.0.1:7001 211
127.0.0.1:7002 191
127.0.0.1:7003 198
Total: 600
```

No terminal, `redis-cli --cluster call` repete um comando em todos:

```bash
redis-cli --cluster call 127.0.0.1:7001 DBSIZE --cluster-only-masters
```

```text saída
127.0.0.1:7001: 212
127.0.0.1:7003: 199
127.0.0.1:7002: 192
```

## Scripts Lua

Passe **todas** as chaves em `KEYS`. É por elas que o cliente descobre a que nó ir:

```bash
redis-cli -c -p 7001 EVAL "return redis.call('GET', KEYS[1])" 1 sessao:5
redis-cli -c -p 7001 EVAL "return redis.call('GET', 'sessao:5') or 'vazio'" 0
redis-cli -c -p 7002 EVAL "return redis.call('GET', 'sessao:5') or 'vazio'" 0
```

```text saída
x
ERR Script attempted to access a non local key in a cluster node script: 61b16e5aaf077e994
x
ERR Script attempted to access a non local key in a cluster node script: 61b16e5aaf077e994
```

Com a chave declarada, funciona de qualquer nó. Com o nome escondido no meio do script, depende da sorte de cair no nó certo (o último comando foi repetido nos três): nos errados, vem um erro.

## Pub/Sub

`PUBLISH` avisa **todos os nós**, mesmo os que não têm nenhum ouvinte. Com muitas mensagens, a rede entre eles enche. Desde a 7.0 há o Pub/Sub **fragmentado**: o canal mora em uma gaveta, como uma chave:

| Comum | Fragmentado |
| --- | --- |
| `SUBSCRIBE` | `SSUBSCRIBE` |
| `PUBLISH` | `SPUBLISH` |
| `UNSUBSCRIBE` | `SUNSUBSCRIBE` |
| `PSUBSCRIBE` (padrões) | Não existe |

Ele só viaja entre o principal e as réplicas daquela gaveta.

## Pipelines

Um pipeline com chaves de vários nós precisa ser repartido: um para cada nó. O `Promise.all` no cliente de cluster faz isso por você, porque cada ordem segue para o seu dono.

> [!atencao] Funcionou no meu computador
>
> Na sua máquina há um Redis comum, e o `MULTI` com três chaves soltas funciona. Em produção há um cluster, e ele falha. Rode os testes contra um cluster de verdade, mesmo que pequeno: um único nó com `cluster-enabled yes` e todas as gavetas já acusa o `CROSSSLOT`.
