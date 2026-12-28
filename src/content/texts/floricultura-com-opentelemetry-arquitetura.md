> [!definicao]
>
> O OpenTelemetry tem duas partes. A **API** é o que o seu código chama: “começou um trecho, terminou um trecho”. O **SDK** é quem junta e envia. Sem o SDK, as chamadas da API não fazem nada. Essa separação permite espalhar pouco e ligar de fora.

> [!analogia] O narrador do jogo
>
> O jogador joga, sem parar para explicar a jogada. O narrador, na cabine, conta o que vê. Se a rádio sair do ar, **o jogo continua igual**. E ninguém pede ao atacante que narre o próprio gol enquanto chuta.

```animacao
narrador-na-cabine-opentelemetry
```

## O núcleo

```ts servicos/src/nucleo/pedido.ts
export type Flor = { tipo: string; quantidade: number }
export type Pedido = { id: string; flores: Flor[]; bairro: string }
export type Resposta = { situacao: 'aceito'; centavos: number } | { situacao: 'sem-flor' | 'recusado' }

export type Portas = {
  orcar(flores: Flor[]): Promise<number>
  reservar(id: string, flores: Flor[]): Promise<boolean>
  soltar(id: string): Promise<void>
  cobrar(id: string, centavos: number): Promise<boolean>
  mandarMontar(pedido: Pedido): Promise<void>
}

export async function fazerPedido(pedido: Pedido, portas: Portas): Promise<Resposta> {
  const centavos = await portas.orcar(pedido.flores)
  if (!(await portas.reservar(pedido.id, pedido.flores))) return { situacao: 'sem-flor' }
  try {
    if (!(await portas.cobrar(pedido.id, centavos))) {
      await portas.soltar(pedido.id)
      return { situacao: 'recusado' }
    }
  } catch (erro) {
    await portas.soltar(pedido.id) // cobrança quebrada não prende flor
    throw erro
  }
  await portas.mandarMontar(pedido)
  return { situacao: 'aceito', centavos }
}
```

A regra mais delicada está no `catch`: se a cobrança quebrar, a flor volta para a prateleira, e o erro continua subindo. Nada disso depende de como o pedido é observado. A conta do preço também mora aqui:

```ts servicos/src/nucleo/orcamento.ts
import type { Flor } from './pedido.ts'

const TABELA: Record<string, number> = { rosa: 900, lirio: 1200, girassol: 700, tulipa: 1000, orquidea: 4500 }

/** Flor colhida há dois dias ou mais sai pela metade. */
export function orcar(flores: Flor[], diasDeColhida: Record<string, number>): number {
  return flores.reduce((soma, { tipo, quantidade }) => {
    const cheio = (TABELA[tipo] ?? 800) * quantidade
    return soma + (diasDeColhida[tipo] >= 2 ? Math.round(cheio / 2) : cheio)
  }, 0)
}
```

## Os sinais

```ts servicos/src/comum/sinais.ts
// O que o resto do código usa para contar o que faz. Conhece a API, que sem SDK não faz nada.
import { logs, metrics, SeverityNumber, SpanStatusCode, trace, type Attributes } from '@opentelemetry/api'

const rastreador = trace.getTracer('floricultura')
const diario = logs.getLogger('floricultura')
const pedidos = metrics.getMeter('floricultura').createCounter('floricultura.pedidos', { description: 'Pedidos por desfecho' })

/** Um trecho de trabalho com nome próprio dentro do rastro. */
export function passo<T>(nome: string, atributos: Attributes, fazer: () => Promise<T>): Promise<T> {
  return rastreador.startActiveSpan(nome, { attributes: atributos }, async (trecho) => {
    try {
      return await fazer()
    } catch (erro) {
      trecho.recordException(erro as Error)
      trecho.setStatus({ code: SpanStatusCode.ERROR, message: (erro as Error).message })
      throw erro
    } finally {
      trecho.end()
    }
  })
}

/** Acrescenta um dado ao trecho que já está aberto. */
export const anotar = (atributos: Attributes) => trace.getActiveSpan()?.setAttributes(atributos)

export function registrar(nivel: 'info' | 'erro', mensagem: string, dados: Attributes = {}) {
  const trace_id = trace.getActiveSpan()?.spanContext().traceId
  console.log(JSON.stringify({ hora: new Date().toISOString(), nivel, mensagem, ...dados, trace_id }))
  diario.emit({
    severityNumber: nivel === 'erro' ? SeverityNumber.ERROR : SeverityNumber.INFO,
    severityText: nivel === 'erro' ? 'ERROR' : 'INFO',
    body: mensagem,
    attributes: dados, // o identificador do rastro entra sozinho
  })
}

export const contarPedido = (desfecho: string) => pedidos.add(1, { desfecho })
```

São quatro funções para os três sinais:

- **`passo`** cria um trecho com nome de negócio, como “falar com a operadora”.
- **`anotar`** acrescenta um dado ao trecho aberto. É a mais usada: muitas vezes, um dado a mais vale mais do que um trecho a mais.
- **`registrar`** escreve o log no terminal e o envia, já com o identificador do rastro.
- **`contarPedido`** soma num contador. O desfecho tem quatro valores possíveis, e o número do pedido **não** entra ali.

## Quem liga tudo

```ts servicos/src/telemetria.ts
// Carregado antes do programa, com --import. É o único arquivo que conhece o SDK.
import { register } from 'node:module'
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'
import { UndiciInstrumentation } from '@opentelemetry/instrumentation-undici'
import { startNodeSdk } from '@opentelemetry/sdk-node'

register('@opentelemetry/instrumentation/hook.mjs', import.meta.url) // sem isto, "import" escapa da instrumentação

const sdk = startNodeSdk({
  logLevel: 'warn',
  instrumentations: [
    new HttpInstrumentation({ ignoreIncomingRequestHook: (pedido) => pedido.url === '/saude' }),
    new UndiciInstrumentation(), // o fetch do Node
  ],
})

for (const sinal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(sinal, async () => {
    await sdk.shutdown().catch(() => {}) // manda o que ainda está na memória
    process.exit(0)
  })
}
```

O destino, o nome do serviço e a parte sorteada vêm de variáveis `OTEL_…`, que o SDK lê sozinho. Os seis programas usam o mesmo arquivo.

Dois cuidados que custam uma tarde a quem não sabe:

- **`register(…)`.** Com `import` no lugar de `require`, a biblioteca `http` escapa da instrumentação. Esse gancho a traz de volta.
- **O desligamento.** Os trechos saem em lotes. Sem o `shutdown`, os últimos segundos antes de cada publicação somem.

Uma imagem serve para os seis:

```dockerfile servicos/Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY src ./src
USER node
# O compose escolhe qual dos seis sobe e se a telemetria entra (NODE_OPTIONS).
CMD ["node", "src/balcao.ts"]
```

```json servicos/package.json
{
  "name": "floricultura",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": { "teste": "node --test testes/*.test.ts" },
  "dependencies": {
    "@opentelemetry/api": "1.10.0",
    "@opentelemetry/instrumentation-http": "0.303.0",
    "@opentelemetry/instrumentation-undici": "0.37.0",
    "@opentelemetry/sdk-node": "0.303.0",
    "amqplib": "2.4.5"
  }
}
```

## O servidor HTTP

```ts servicos/src/comum/http.ts
import { createServer } from 'node:http'
import { SpanStatusCode, trace } from '@opentelemetry/api'
import { registrar } from './sinais.ts'

type Rota = (corpo: any, url: URL) => unknown

export function servir(rotas: Record<string, Rota>) {
  createServer(async (pedido, resposta) => {
    const url = new URL(pedido.url!, 'http://interno')
    const nome = `${pedido.method} ${url.pathname}`
    const responder = (status: number, corpo: unknown) =>
      resposta.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(corpo))
    if (nome === 'GET /saude') return responder(200, { ok: true })
    const rota = rotas[nome]
    if (!rota) return responder(404, { erro: 'não existe' })
    trace.getActiveSpan()?.updateName(nome).setAttribute('http.route', url.pathname)
    try {
      let texto = ''
      for await (const parte of pedido) texto += parte
      responder(200, await rota(texto ? JSON.parse(texto) : undefined, url))
    } catch (erro) {
      trace.getActiveSpan()?.setStatus({ code: SpanStatusCode.ERROR, message: (erro as Error).message })
      registrar('erro', (erro as Error).message, { rota: nome })
      responder(500, { erro: 'falhou aqui dentro' })
    }
  }).listen(3000)
}

export async function chamar(url: string, corpo?: unknown): Promise<any> {
  const resposta = await fetch(url, {
    method: corpo ? 'POST' : 'GET',
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(3_000),
  })
  if (!resposta.ok) throw new Error(`${new URL(url).host} respondeu ${resposta.status}`)
  return resposta.json()
}
```

A instrumentação dá ao trecho o nome “POST”, porque não sabe qual é a rota. `updateName` põe a rota no lugar. Nunca ponha ali um endereço com número, como `/pedidos/8812`: cada pedido viraria um nome diferente.

> [!nao] Trecho para tudo
>
> Um rastro com quatrocentos trechos de funções pequenas é tão ilegível quanto um sem nenhum. Crie trecho para o que **espera por alguém** (rede, disco, fila) ou para o que tem nome no negócio.

> [!atencao] A versão 3 do SDK
>
> Usamos a API 1.10 e o SDK 0.303, com `startNodeSdk`. Muitos exemplos na internet ainda usam `new NodeSDK(…)` e o pacote `api-logs`, que parou de acompanhar as versões: os logs agora vêm na própria API. O guia do pacote diz que `startNodeSdk` continua em desenvolvimento: fixe a versão.
