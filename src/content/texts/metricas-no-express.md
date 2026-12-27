> [!definicao]
>
> Uma **métrica** é um número medido o tempo todo: quantos pedidos, quantos erros, quanto demoram. O log conta **uma** história. A métrica mostra o **conjunto**. O **Prometheus** visita o endereço `/metrics` do seu servidor a cada poucos segundos e guarda os números.

> [!analogia] O painel do carro
>
> Velocidade, combustível, temperatura. Você não abre o capô a cada quilômetro: dá uma **olhada no painel**. Quando o ponteiro da temperatura **começa a subir**, dá tempo de parar. Quem só olha quando sai fumaça já ficou na estrada.

```animacao
painel-do-carro-express
```

## Medir cada pedido

```bash
npm install @prometheus-io/client
```

```ts metricas.ts
import { collectDefaultMetrics, Histogram, register } from '@prometheus-io/client'
import type { RequestHandler } from 'express'

collectDefaultMetrics() // memória, processador, atraso do event loop

const duracao = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Tempo de resposta por rota',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.3, 1, 3],
})

export const medir: RequestHandler = (req, res, next) => {
  const parar = duracao.startTimer({ method: req.method })
  res.on('finish', () => {
    // '/livros/:id', e não '/livros/7'
    const route = req.route ? req.baseUrl + req.route.path : 'sem-rota'
    parar({ route, status: res.statusCode })
  })
  next()
}

export const mostrarMetricas: RequestHandler = async (req, res) => {
  res.set('Content-Type', register.contentType)
  res.send(await register.metrics())
}
```

```ts app.ts
import { setTimeout as esperar } from 'node:timers/promises'
import express from 'express'
import { medir, mostrarMetricas } from './metricas.ts'

const app = express()
app.get('/metrics', mostrarMetricas)
app.use(medir)

app.get('/livros/:id', async (req, res) => {
  if (req.params.id === '9') await esperar(400) // um livro demorado
  res.json({ id: Number(req.params.id) })
})

app.listen(3000)
```

Três pedidos rápidos, um lento e um para um endereço que não existe:

```bash
for caminho in livros/1 livros/2 livros/3 livros/9 nada; do
  curl -s -o /dev/null "http://localhost:3000/$caminho"
done
```

```bash
curl -s http://localhost:3000/metrics | grep http_request
```

```text Resposta resumida
# HELP http_request_duration_seconds Tempo de resposta por rota
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.01",method="GET",route="/livros/:id",status="200"} 3
http_request_duration_seconds_bucket{le="0.05",method="GET",route="/livros/:id",status="200"} 3
http_request_duration_seconds_bucket{le="0.1",method="GET",route="/livros/:id",status="200"} 3
http_request_duration_seconds_bucket{le="0.3",method="GET",route="/livros/:id",status="200"} 3
http_request_duration_seconds_bucket{le="1",method="GET",route="/livros/:id",status="200"} 4
http_request_duration_seconds_bucket{le="3",method="GET",route="/livros/:id",status="200"} 4
http_request_duration_seconds_bucket{le="+Inf",method="GET",route="/livros/:id",status="200"} 4
http_request_duration_seconds_sum{method="GET",route="/livros/:id",status="200"} 0.4046
http_request_duration_seconds_count{method="GET",route="/livros/:id",status="200"} 4
http_request_duration_seconds_sum{method="GET",route="sem-rota",status="404"} 0.0011
http_request_duration_seconds_count{method="GET",route="sem-rota",status="404"} 1
```

## Ler o histograma

Cada linha `bucket` diz: quantos pedidos levaram **até** aquele tempo (`le`, *less or equal*). Três couberam em 10 ms, e o quarto só aparece na faixa de 1 segundo. É assim que se acha o pedido lento **escondido** entre os rápidos.

A média enganaria: ela diria que todos levam uns 100 ms, e **nenhum** levou isso. Por isso se usa o **p95**: o tempo que 95 em cada 100 pedidos conseguem. No Prometheus:

```text Consulta do p95 por rota
histogram_quantile(0.95,
  sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))
```

## A etiqueta que derruba o Prometheus

Cada combinação de etiquetas vira uma **série** guardada para sempre na memória. Com `/livros/:id`, é uma série. Com o endereço real, é uma **por livro**. O `sem-rota` existe pelo mesmo motivo: um robô que tenta mil endereços criaria mil séries.

Nunca use como etiqueta o número da pessoa, o e-mail ou o ID do pedido. Isso é trabalho do [log](/conceitos/logs-no-express).

Com vários processos na mesma máquina, cada um tem os seus números. O `AggregatorRegistry`, do mesmo pacote, junta todos.

## Os quatro que bastam

| O que olhar | Pergunta |
| --- | --- |
| Pedidos por segundo | Quanta gente está usando? |
| Proporção de erros 5xx | Está quebrando? |
| p95 do tempo | Está lento para alguém? |
| Atraso do *event loop* | O processo está [travado](/conceitos/desempenho-no-express)? |

Some um número do **negócio**, como empréstimos por hora. Às vezes tudo está verde, e ninguém consegue emprestar um livro.

> [!nao] Deixar /metrics aberto na internet
>
> Ele conta as suas rotas, o volume e a versão do Node. Sirva em outra porta, só na rede interna, ou bloqueie no [proxy](/conceitos/deploy-do-express).

> [!sim] prom-client agora é @prometheus-io/client
>
> O pacote mudou de nome quando passou para o projeto oficial. Os tutoriais ainda mostram o antigo, e a API é quase a mesma.

> [!atencao] Alerta para gente, gráfico para o resto
>
> Só acorde alguém pelo que a **pessoa que usa** sente: erros e lentidão. Processador a 80% com tudo respondendo bem não é motivo para um telefonema às três da manhã.
