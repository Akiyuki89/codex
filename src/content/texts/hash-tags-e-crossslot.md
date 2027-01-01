> [!definicao]
>
> No cluster, um comando que usa **várias chaves** só funciona se todas estiverem na **mesma gaveta**. Senão, vem o erro **`CROSSSLOT`**. A **hash tag** é um jeito de dizer: "para escolher a gaveta, olhe **só este pedaço** do nome". O pedaço vai entre chaves: `{cliente:7}`.

> [!analogia] A pasta do cliente
>
> Sessão da Rosa no quadro 1, carrinho no 3, pedidos no 2. Para mover um item do carrinho para os pedidos, a Ana teria de **correr entre três balcões**, e no meio do caminho alguém pode mexer. Solução: uma **pasta com o nome da Rosa** na capa. Tudo dela vai dentro. Para achar a pasta, olha-se **só a capa**.

```animacao
pasta-da-rosa-redis
```

## O erro

```text conversa
> CLUSTER KEYSLOT carrinho:7
(integer) 13529
> CLUSTER KEYSLOT pedidos:7
(integer) 15279
> MSET carrinho:7 a pedidos:7 b
(error) CROSSSLOT Keys in request don't hash to the same slot
```

Duas gavetas, dois donos possíveis. O Redis não junta respostas de servidores diferentes: ele recusa.

E atenção: recusa **mesmo que** as duas gavetas morem no mesmo nó. Amanhã uma delas pode mudar de casa.

## A hash tag

```text conversa
> CLUSTER KEYSLOT {cliente:7}:carrinho
(integer) 3872
> CLUSTER KEYSLOT {cliente:7}:pedidos
(integer) 3872
> CLUSTER KEYSLOT cliente:7
(integer) 3872
```

A mesma gaveta para todas. A conta usou só o que está **entre a primeira `{` e a primeira `}`**.

| Nome | O que entra na conta |
| --- | --- |
| `{cliente:7}:carrinho` | `cliente:7` |
| `sessao:{7}` | `7` |
| `cliente:7` | O nome inteiro |
| `{}cliente:7` | O nome inteiro: vazio não vale |
| `{a}{b}` | `a`, só a primeira |

## Agora funciona

```js juntas.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()

const daRosa = (o) => `{cliente:7}:${o}`
await cluster.hSet(daRosa('carrinho'), { calabresa: 2 })

const resultado = await cluster.multi()
  .rename(daRosa('carrinho'), daRosa('pedido:1'))
  .incr(daRosa('quantos-pedidos'))
  .exec()
console.log('Transação com tag:', resultado)

try {
  await cluster.multi().set('carrinho:7', 'x').set('pedidos:7', 'y').exec()
} catch (erro) {
  console.log('Sem tag:', erro.message)
}
cluster.destroy()
```

O resultado:

```text saída
Transação com tag: [ 'OK', 1 ]
Sem tag: CROSSSLOT Keys in request don't hash to the same slot
```

`MULTI`, scripts Lua, `RENAME`, `SINTER`, `LMOVE`: todos precisam das chaves na mesma gaveta.

## Escolher a tag

A tag decide **quem mora com quem**. Use o que amarra os dados:

| Sistema | Tag |
| --- | --- |
| Loja | `{cliente:7}` |
| Conversa | `{sala:33}` |
| Leilão | `{leilao:12}` |
| Fila | `{fila:email}:espera`, `{fila:email}:fazendo` |

### A tag larga demais

```js desigual.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
for (const no of cluster.masters) await (await cluster.nodeClient(no)).flushAll()

async function contar(titulo, nome) {
  for (let i = 0; i < 900; i++) await cluster.set(nome(i), 'x')
  const contas = []
  for (const no of cluster.masters) {
    const c = await cluster.nodeClient(no)
    contas.push(await c.dbSize())
    await c.flushAll()
  }
  console.log(titulo.padEnd(20), contas.join(' | '))
}
await contar('{loja}:cliente:N', (i) => `{loja}:cliente:${i}`)
await contar('{cliente:N}:dados', (i) => `{cliente:${i}}:dados`)
cluster.destroy()
```

O resultado:

```text saída
{loja}:cliente:N     0 | 0 | 900
{cliente:N}:dados    294 | 298 | 308
```

Com `{loja}` em tudo, **um servidor ficou com tudo** e os outros à toa. Você paga três e usa um.

## Comece já, mesmo sem cluster

Em um Redis comum, `{` e `}` são só letras do nome. Se há chance de crescer, usar a tag desde o começo evita renomear milhões de chaves depois.

> [!atencao] Cuidado com o que vem do visitante
>
> Se o nome da chave inclui texto digitado por alguém, e esse texto tem `{algo}`, é **ele** quem escolhe a gaveta. Um mal-intencionado põe tudo no mesmo nó de propósito. Valide ou troque as chaves antes de montar o nome.
