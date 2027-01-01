> [!definicao]
>
> Não adianta o Sentinel trocar o principal se o programa continua batendo na **porta antiga**. Um **cliente com suporte a Sentinel** não decora o endereço: ele **pergunta** quem é o principal, e pergunta de novo quando algo falha.

> [!analogia] Perguntar na portaria
>
> Um entregador decorou: "giz é com a Ana, no balcão 1". Ela saiu, e ele fica **parado na frente do balcão vazio**. Outro entregador faz diferente: passa na **portaria** e pergunta "**quem está com o giz hoje?**". Trocou a pessoa, ele volta à portaria e pergunta de novo. Para ele, a troca custa só uma volta.

```animacao
perguntar-na-portaria-redis
```

## A conexão

```js
import { createSentinel } from 'redis'

const redis = await createSentinel({
  name: 'pizzaria',
  sentinelRootNodes: [
    { host: '10.0.0.11', port: 26379 },
    { host: '10.0.0.12', port: 26379 },
    { host: '10.0.0.13', port: 26379 },
  ],
}).connect()
```

- `name` é o **apelido** do `sentinel monitor`.
- A lista traz **todos** os Sentinels: se um estiver fora, o programa pergunta a outro.
- **Não há** endereço do Redis em lugar nenhum.

## O teste que importa

O programa escreve a cada 100 milissegundos. No meio, derrubamos o principal:

```js resistir.js
import { createSentinel } from 'redis'
import { execSync } from 'node:child_process'
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

const redis = await createSentinel({
  name: 'pizzaria',
  sentinelRootNodes: [5001, 5002, 5003].map((port) => ({ host: '127.0.0.1', port })),
  scanInterval: 500,
}).on('error', () => {}).connect()

async function gravar(chave, valor, prazoFinal = Date.now() + 15000) {
  for (let espera = 50; ; espera = Math.min(espera * 2, 800)) {
    try {
      return await Promise.race([
        redis.set(chave, valor),
        esperar(1000).then(() => { throw new Error('demorou') }),
      ])
    } catch (erro) {
      if (Date.now() > prazoFinal) throw erro
      tentativas++
      await esperar(espera)
    }
  }
}

let tentativas = 0
let pior = 0
for (let i = 1; i <= 40; i++) {
  if (i === 10) execSync(process.env.DERRUBAR)
  const t = Date.now()
  await gravar(`pedido:${i}`, 'pizza')
  pior = Math.max(pior, Date.now() - t)
  await esperar(100)
}

let achados = 0
for (let i = 1; i <= 40; i++) achados += await redis.exists(`pedido:${i}`)
console.log('Pedidos gravados:', achados, 'de 40')
console.log('Novas tentativas:', tentativas > 0 ? 'sim' : 'não', '| pior espera:', (pior / 1000).toFixed(1), 's')
process.exit()
```

O resultado:

```text saída
Pedidos gravados: 40 de 40
Novas tentativas: sim | pior espera: 3.0 s
```

O programa não caiu nem foi reiniciado. Um pedido esperou alguns segundos, e os outros nem notaram. Quem fez isso foi a dupla: o cliente que **pergunta** e o código que **tenta de novo**.

## Tentar de novo com cuidado

Se a conexão caiu depois de mandar e antes da resposta, você **não sabe** se a escrita valeu. Repetir um `SET` é inofensivo. Repetir um `INCR` pode somar duas vezes. Para essas, use uma chave de idempotência.

E ponha sempre um **limite de tempo**: um visitante esperando trinta segundos é pior que uma mensagem de erro em três.

## Em outras linguagens

| Linguagem | Como |
| --- | --- |
| Node.js, ioredis | `new Redis({ sentinels: […], name: 'pizzaria' })` |
| Python, redis-py | `Sentinel([…]).master_for('pizzaria')` |
| Java, Lettuce | Endereço `redis-sentinel://…#pizzaria` |
| Spring Boot | `spring.data.redis.sentinel.master` e `.nodes` |
| Go, go-redis | `redis.NewFailoverClient` |

Destas, só a primeira família foi executada aqui, com o pacote `redis`; as demais seguem a documentação de cada biblioteca.

## Ler das réplicas pelo Sentinel

A maioria dos clientes aceita usar as réplicas para leitura (`replicaPoolSize` no pacote `redis`, `slave_for` no Python). Valem os cuidados de sempre com [dados atrasados](/conceitos/ler-das-replicas-no-redis).

> [!atencao] O cliente comum falha em silêncio até a troca
>
> Apontar um cliente comum para o endereço do principal funciona por meses. No dia da troca, ele recebe `READONLY` ou fica tentando um endereço morto. Procure no código por endereços fixos **antes**, e faça o ensaio com o sistema de verdade.
