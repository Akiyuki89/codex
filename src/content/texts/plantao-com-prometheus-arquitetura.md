> [!definicao]
>
> Numa plataforma de vigilância, **arquitetura limpa** é separar quatro trabalhos: **medir** (o serviço), **decidir** (as regras), **avisar** (o Alertmanager) e **mostrar** (o Grafana). Trocar um não mexe nos outros.

> [!analogia] O juiz de linha e o placar
>
> O juiz de linha só levanta a bandeira: “a bola saiu”. Ele não apita, não marca ponto nem escreve no placar. Outra pessoa decide o que aquilo vale, e outra mostra ao estádio. Se o juiz de linha decidisse o jogo, trocar a regra exigiria **trocar o juiz**.

```animacao
juiz-de-linha-prometheus
```

## Quem pode conhecer o quê

| Peça | Sabe | Não sabe |
| --- | --- | --- |
| `servico/` | O que aconteceu com cada pedido | O que é grave |
| `1-medidas.yml` | Fazer a conta da promessa | Quem será avisado |
| `2-alertas.yml` | Quando interromper alguém | O número do telefone |
| `alertmanager.yml` | Quem recebe cada gravidade | O que é uma recarga |
| `grafana/` | Desenhar as contas prontas | Refazer a conta por conta própria |

A última linha evita uma confusão comum: o painel mostrar 0,9% enquanto o alerta diz 1,4%. Os dois leem **a mesma medida gravada**.

## A regra

```ts servico/src/recarga.ts
// A regra: recarregar o bilhete do ônibus. Não sabe que está sendo medida pelo Prometheus.
export type Desfecho =
  | { resultado: 'ok'; motivo: 'nenhum' }
  | { resultado: 'recusada'; motivo: 'valor' | 'cartao' } // o pedido é que estava errado
  | { resultado: 'erro'; motivo: 'banco' | 'tempo' | 'desconhecido' } // a culpa é nossa

export interface Banco { cobrar(cartao: string, centavos: number): Promise<'aprovado' | 'negado'> }
export interface Medidor { terminou(desfecho: Desfecho, segundos: number): void }
export class TempoEsgotado extends Error {}
export class BancoFora extends Error {}

export function caixa(banco: Banco, medidor: Medidor, agora: () => number) {
  return async function recarregar(cartao: string, centavos: number): Promise<Desfecho> {
    const inicio = agora()
    const desfecho = await tentar(cartao, centavos)
    medidor.terminou(desfecho, (agora() - inicio) / 1000)
    return desfecho
  }

  async function tentar(cartao: string, centavos: number): Promise<Desfecho> {
    if (!Number.isInteger(centavos) || centavos < 500 || centavos > 50_000) return { resultado: 'recusada', motivo: 'valor' }
    try {
      const resposta = await banco.cobrar(cartao, centavos)
      return resposta === 'aprovado' ? { resultado: 'ok', motivo: 'nenhum' } : { resultado: 'recusada', motivo: 'cartao' }
    } catch (erro) {
      const motivo = erro instanceof TempoEsgotado ? 'tempo' : erro instanceof BancoFora ? 'banco' : 'desconhecido'
      return { resultado: 'erro', motivo }
    }
  }
}
```

O tipo `Desfecho` é a decisão mais importante do projeto. Ele separa **recusada** de **erro**:

- Cartão sem saldo é o sistema funcionando. Não gasta a promessa.
- Banco fora do ar é culpa nossa. Gasta.

Sem essa separação, um golpista testando cartões roubados acordaria o plantão.

A regra recebe um `Medidor`, uma porta com um método. No teste, ele é uma lista.

## O medidor

```ts servico/src/medidor-prometheus.ts
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client'
import type { Desfecho, Medidor } from './recarga.ts'

const DESFECHOS: Desfecho[] = [
  { resultado: 'ok', motivo: 'nenhum' },
  { resultado: 'recusada', motivo: 'valor' },
  { resultado: 'recusada', motivo: 'cartao' },
  { resultado: 'erro', motivo: 'banco' },
  { resultado: 'erro', motivo: 'tempo' },
  { resultado: 'erro', motivo: 'desconhecido' },
]

export function medidorPrometheus(): Medidor & { registro: Registry } {
  const registro = new Registry()
  collectDefaultMetrics({ register: registro })
  const recargas = new Counter({
    name: 'recargas_total',
    help: 'Pedidos de recarga, por resultado e motivo.',
    labelNames: ['resultado', 'motivo'],
    registers: [registro],
  })
  const duracao = new Histogram({
    name: 'recarga_duracao_segundos',
    help: 'Tempo até responder um pedido de recarga.',
    labelNames: ['resultado'],
    // 0.3 é o limite prometido: precisa existir como degrau para a conta sair exata.
    buckets: [0.025, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2, 5],
    registers: [registro],
  })
  // Todo desfecho nasce em zero. Um contador que surge já com valor 1 esconde o primeiro erro.
  for (const d of DESFECHOS) recargas.inc(d, 0)

  return {
    registro,
    terminou(desfecho, segundos) {
      recargas.inc(desfecho)
      duracao.observe({ resultado: desfecho.resultado }, segundos)
    },
  }
}
```

Três cuidados que valem para qualquer serviço:

1. **Lista fechada.** São seis desfechos, portanto seis séries. O número do cartão **nunca** vira rótulo. O preço disso está no [artigo de desempenho](/conceitos/plantao-com-prometheus-desempenho).
2. **Nascer em zero.** O Prometheus calcula **diferenças**. Um contador que aparece já valendo 1 não tem antes, e o primeiro erro do dia some.
3. **Um degrau no limite.** O histograma guarda contagens por degrau. Se prometemos 0,3 segundo, precisa haver um degrau **em** 0,3, ou a conta vira estimativa.

## A coleta

```yaml prometheus/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
rule_files: [regras/*.yml]
alerting:
  alertmanagers:
    - static_configs: [{ targets: [alertmanager:9093] }]
scrape_configs:
  - job_name: recarga
    # Um serviço com rótulos demais é cortado aqui, em vez de derrubar o Prometheus.
    sample_limit: 2000
    label_value_length_limit: 200
    static_configs: [{ targets: [recarga:3000] }]
  - job_name: prometheus
    static_configs: [{ targets: [localhost:9090] }]
  - job_name: alertmanager
    static_configs: [{ targets: [alertmanager:9093] }]
```

O Prometheus **vai buscar** os números, a cada quinze segundos. `sample_limit` é o fusível: se uma versão nova publicar mais de duas mil séries, a coleta dela é recusada inteira. Perdemos a visão de um serviço, e o alerta `RecargaSumiu` toca. Sem o fusível, perderíamos o Prometheus.

## O resto do serviço

```ts servico/src/banco-de-treino.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { BancoFora, TempoEsgotado, type Banco } from './recarga.ts'

export type Defeito = { fora: number; lento: number } // de 0 a 1: parte dos pedidos atingida

export function bancoDeTreino(defeito: Defeito): Banco {
  return {
    async cobrar(cartao) {
      await esperar(20 + Math.random() * 40)
      if (Math.random() < defeito.fora) throw new BancoFora()
      if (Math.random() < defeito.lento) {
        await esperar(800)
        if (Math.random() < 0.2) throw new TempoEsgotado()
      }
      return cartao.endsWith('0') ? 'negado' : 'aprovado'
    },
  }
}
```

```ts servico/src/main.ts
import { createServer } from 'node:http'
import { bancoDeTreino } from './banco-de-treino.ts'
import { medidorPrometheus } from './medidor-prometheus.ts'
import { caixa } from './recarga.ts'

const STATUS = { ok: 201, recusada: 422, erro: 503 } as const
const defeito = { fora: 0, lento: 0 }
const medidor = medidorPrometheus()
const recarregar = caixa(bancoDeTreino(defeito), medidor, () => performance.now())

const servidor = createServer(async (pedido, resposta) => {
  const url = new URL(pedido.url!, 'http://recarga')
  if (pedido.method === 'GET' && url.pathname === '/metrics') {
    resposta.writeHead(200, { 'content-type': medidor.registro.contentType }).end(await medidor.registro.metrics())
  } else if (pedido.method === 'POST' && url.pathname === '/recargas') {
    const desfecho = await recarregar(url.searchParams.get('cartao') ?? '', Number(url.searchParams.get('centavos')))
    resposta.writeHead(STATUS[desfecho.resultado], { 'content-type': 'application/json' }).end(JSON.stringify(desfecho))
  } else if (process.env.DEFEITOS === 'sim' && pedido.method === 'POST' && url.pathname === '/defeito') {
    for (const nome of ['fora', 'lento'] as const) defeito[nome] = Number(url.searchParams.get(nome) ?? 0)
    resposta.end(JSON.stringify(defeito))
  } else resposta.writeHead(404).end()
}).listen(3000)
process.once('SIGTERM', () => servidor.close(() => process.exit(0)))
```

```json servico/package.json
{
  "name": "recarga",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" },
  "dependencies": { "prom-client": "15.1.3" }
}
```

```dockerfile servico/Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY src src
USER node
CMD ["node", "src/main.ts"]
```

Crie a lista exata de pacotes com `npm install --package-lock-only` na pasta `servico/`.

> [!nao] Publicar o /metrics na internet
>
> A página conta nomes de rotas, volume de vendas e versões. Ela serve ao Prometheus, pela rede interna. No Nginx, bloqueie o caminho. A porta `/defeito`, então, só existe com `DEFEITOS=sim`, e essa variável não vai para a produção.

> [!atencao] Recusada também merece um gráfico
>
> Ela não gasta a promessa, mas uma subida de 10% para 60% quer dizer alguma coisa: uma operadora fora, um formulário quebrado. Fica no painel e vira conversa de manhã.
