> [!definicao]
>
> **Instrumentar** é colocar medidores **dentro do seu código**, para que o programa conte o que faz. Em Node.js, a biblioteca usada para isso é a **`prom-client`**: ela guarda os contadores na memória e escreve a página `/metrics`.

> [!analogia] A catraca do ônibus
>
> O motorista não precisa contar passageiros. A **catraca na entrada** conta todo mundo, sem que ninguém pense nisso. Um medidor em cada poltrona daria muito mais trabalho e diria menos. No código, a catraca é o **middleware**.

```animacao
catraca-do-onibus
```

## Instalar

```bash
npm install express prom-client
```

## As métricas em um arquivo só

```js metricas.js
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client'

export const registro = new Registry()
collectDefaultMetrics({ register: registro })

const duracao = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições, em segundos.',
  labelNames: ['metodo', 'rota', 'status'],
  buckets: [0.01, 0.025, 0.05, 0.1, 0.3, 0.5, 1, 3],
  registers: [registro],
})

export const pedidos = new Counter({
  name: 'pizzaria_pedidos_total',
  help: 'Pedidos aceitos.',
  labelNames: ['pagamento'],
  registers: [registro],
})

// a catraca: roda em volta de todas as rotas
export function medir(req, res, next) {
  const parar = duracao.startTimer({ metodo: req.method })
  res.on('finish', () => {
    parar({ rota: req.route?.path ?? 'outra', status: res.statusCode })
  })
  next()
}
```

- **`startTimer`** liga o cronômetro e devolve uma função que o para.
- **`finish`** é o aviso de que a resposta terminou de sair. Medir ali inclui tudo.
- Não há um contador de requisições separado. O histograma já traz o `_count`.

## A API

```js api.js
import express from 'express'
import { medir, pedidos, registro } from './metricas.js'

const app = express()
app.use(medir)
app.use(express.json())

app.get('/cardapio', (req, res) => res.json(['calabresa', 'margherita']))

app.get('/pedidos/:id', (req, res) => res.json({ id: req.params.id, situacao: 'no forno' }))

app.post('/pedidos', (req, res) => {
  const pagamento = req.body.pagamento === 'pix' ? 'pix' : 'cartao'
  pedidos.inc({ pagamento })
  res.status(201).json({ ok: true })
})

app.listen(8000)

// métricas em outra porta, que não fica aberta ao público
const interno = express()
interno.get('/metrics', async (req, res) => {
  res.type(registro.contentType).send(await registro.metrics())
})
interno.listen(9100)
```

O **middleware** é uma função pela qual todo pedido passa. Como ele vem primeiro, mede também o que falha no caminho.

## Usando

```bash
node api.js &
curl -s localhost:8000/pedidos/8123
curl -s localhost:8000/pedidos/8124
curl -s localhost:8000/nao-existe
curl -s -H 'Content-Type: application/json' -d '{"pagamento":"pix"}' localhost:8000/pedidos
```

```bash
curl -s localhost:9100/metrics | grep -E 'seconds_count|pedidos_total\{'
```

```text saída
http_request_duration_seconds_count{metodo="GET",rota="/pedidos/:id",status="200"} 4
http_request_duration_seconds_count{metodo="GET",rota="outra",status="404"} 2
http_request_duration_seconds_count{metodo="POST",rota="/pedidos",status="201"} 2
pizzaria_pedidos_total{pagamento="pix"} 2
```

Os pedidos 8123 e 8124 foram para a **mesma** linha, `/pedidos/:id`. É o que `req.route.path` faz: devolve o **modelo** da rota. Se tivéssemos usado `req.url`, cada pedido criaria uma série nova, para sempre.

E o endereço que não existe virou `outra`. Assim um robô que testa mil caminhos não cria mil séries.

## O Node por dentro

O `collectDefaultMetrics` acrescenta a saúde do próprio Node:

```text saída
process_resident_memory_bytes 78061568
nodejs_eventloop_lag_p99_seconds 0.010231807
nodejs_active_handles_total 3
nodejs_heap_size_used_bytes 12614920
```

A mais importante é o **atraso do event loop**. O Node faz tudo em uma fila só. Se uma função pesada segura essa fila, **todos** os clientes esperam. O atraso mostra isso antes de qualquer reclamação.

Um exemplo real. Uma conta pesada trava a fila por quase um segundo. O maior atraso visto, em segundos:

```text saída
antes:  nodejs_eventloop_lag_max_seconds 0.010600447
depois: nodejs_eventloop_lag_max_seconds 0.908591103
```

## Vários processos

Com `cluster` ou PM2, cada processo tem a **própria** memória e os próprios contadores. O Prometheus acerta um deles por visita, e os números pulam. Duas saídas: rodar um processo por contêiner e aumentar as cópias, que é o mais simples, ou usar o `AggregatorRegistry` da biblioteca, que soma todos.

> [!nao] Colocar o id do usuário como rótulo
>
> Parece útil para investigar e derruba o Prometheus. O detalhe do cliente vai para o **log**.

> [!atencao] NestJS e Fastify também servem
>
> A ideia é a mesma. Só muda onde a catraca fica: um interceptor no NestJS, um gancho `onResponse` no Fastify. No Fastify, o modelo da rota está em `request.routeOptions.url`.
