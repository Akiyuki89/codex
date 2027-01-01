> [!definicao]
>
> `MGET` e `MSET` são o `GET` e o `SET` no **plural** (*M* de *multiple*, vários). Em vez de dez pedidos, você faz **um**, com dez nomes dentro.

> [!analogia] A bandeja do garçom
>
> Levar dez copos, **um por vez**, são dez caminhadas da cozinha à mesa. Com a **bandeja**, é uma. O peso dos copos é o mesmo; o que se economiza é o **caminho**.

```animacao
bandeja-de-copos-redis
```

## Gravar e ler

```text conversa
> MSET mesa:1 "atum" mesa:2 "milho" mesa:3 "calabresa"
OK
> MGET mesa:1 mesa:2 mesa:99 mesa:3
1) "atum"
2) "milho"
3) (nil)
4) "calabresa"
```

A resposta vem **na ordem em que você pediu**. A `mesa:99` não existe e ocupa o lugar dela com `(nil)`, então a contagem não se embaralha.

## Quanto isso economiza

Cem chaves, lidas uma a uma e depois juntas:

```js bandeja.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

const nomes = Array.from({ length: 100 }, (_, i) => `mesa:${i}`)
await redis.mSet(nomes.map((nome) => [nome, 'aberta']))

let inicio = performance.now()
for (const nome of nomes) await redis.get(nome)
console.log('100 GET:', (performance.now() - inicio).toFixed(1), 'ms')

inicio = performance.now()
const todas = await redis.mGet(nomes)
console.log('1 MGET: ', (performance.now() - inicio).toFixed(1), 'ms,', todas.length, 'valores')

redis.close()
```

O resultado:

```text saída
100 GET: 17.8 ms
1 MGET:  0.4 ms, 100 valores
```

Aqui o Redis está na mesma máquina. Com ele do outro lado da cidade, a 20 ms de distância, seriam 2 segundos contra 20 milissegundos.

## Tudo junto, sem ninguém no meio

`MSET` é **atômico**: ninguém vê metade gravada. E há uma versão cautelosa, que só grava se **nenhuma** das chaves existir:

```text conversa
> MSETNX assento:1 "Rosa" assento:2 "Rosa"
(integer) 1
> MSETNX assento:2 "Ivo" assento:3 "Ivo"
(integer) 0
> MGET assento:1 assento:2 assento:3
1) "Rosa"
2) "Rosa"
3) (nil)
```

O Ivo queria os assentos 2 e 3. O 2 estava ocupado, então ele não ficou com **nenhum**. Nada de meia reserva.

## Com prazo de validade

`MSET` não aceita prazo. Desde a versão 8.4, há o `MSETEX`, que começa com **quantas chaves** vêm:

```text conversa
> MSETEX 2 preco:atum 48 preco:milho 38 EX 300
(integer) 1
> TTL preco:atum
(integer) 300
> TTL preco:milho
(integer) 300
```

Em versões anteriores, use vários `SET … EX` em um pipeline.

## Os parentes

| Tipo | Um | Vários |
| --- | --- | --- |
| String | `GET`, `SET` | `MGET`, `MSET` |
| Hash | `HGET` | `HMGET`, e o `HSET` já aceita vários |
| Set | `SISMEMBER` | `SMISMEMBER` |
| Sorted set | `ZSCORE` | `ZMSCORE` |
| JSON | `JSON.GET` | `JSON.MGET`, `JSON.MSET` |

> [!atencao] Não exagere na bandeja
>
> Um `MGET` com 50 mil nomes monta uma resposta enorme, e a fila inteira espera. Divida em lotes de algumas centenas. E, em um Redis Cluster, as chaves precisam morar no mesmo nó, ou o comando é recusado com `CROSSSLOT`.
