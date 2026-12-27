> [!definicao]
>
> Em produção, o log precisa de três cuidados: **não vazar** segredos, **não fazer barulho** à toa e permitir **seguir um pedido** por mais de um sistema. O Fastify e o Pino têm uma opção para cada um.

> [!analogia] A tarja preta
>
> Antes de mostrar um documento ao público, alguém passa a **tarja preta** nos nomes e endereços. O documento continua útil: dá para entender o caso. Só o que é particular fica coberto. E a tarja vai **antes** da cópia, porque depois de distribuída a folha não volta.

```animacao
tarja-preta-fastify
```

## Cobrir o que é segredo

```ts servidor.ts
import { randomUUID } from 'node:crypto'
import Fastify, { LogController } from 'fastify'

const app = Fastify({
  logger: {
    redact: {
      paths: ['req.headers.authorization', 'cliente.cpf', '*.senha'],
      censor: '[coberto]',
    },
    serializers: {
      req: (request) => ({
        method: request.method,
        rota: request.routeOptions?.url,
        headers: { authorization: request.headers.authorization },
      }),
    },
  },
  logController: new LogController({
    disableRequestLogging: (request) => request.url === '/saude',
  }),
  genReqId: () => randomUUID(),
})

app.get('/saude', async () => 'ok')

app.get('/clientes/:id', async (request) => {
  const cliente = { nome: 'Ana', cpf: '000.000.000-00' }
  request.log.info({ cliente, login: { senha: 'pao123' } }, 'consultou')
  return { nome: cliente.nome }
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/saude
curl -H 'authorization: Bearer abc123' 'http://localhost:3000/clientes/7?token=xyz'
```

Um pedido a `/saude` e outro a `/clientes/7`, com um token no cabeçalho e outro no endereço. No diário:

```json
{"level":30,"time":1798408254983,"pid":390998,"hostname":"padaria","reqId":"88800d28-aec4-4249-ad21-804298a88ff8","req":{"method":"GET","rota":"/clientes/:id","headers":{"authorization":"[coberto]"}},"msg":"incoming request"}
{"level":30,"time":1798408254984,"pid":390998,"hostname":"padaria","reqId":"88800d28-aec4-4249-ad21-804298a88ff8","cliente":{"nome":"Ana","cpf":"[coberto]"},"login":{"senha":"[coberto]"},"msg":"consultou"}
```

- O **`redact`** cobriu os três campos. O asterisco vale por qualquer nome naquele nível.
- O **`serializers.req`** escolheu o que anotar de cada pedido. A `rota` não leva o `?token=xyz`, que o padrão anotaria inteiro no campo `url`.
- O pedido de **`/saude`** não apareceu. Um [monitor](/conceitos/health-check-no-fastify) que pergunta a cada cinco segundos não enche o diário.

> [!nao] Corpo inteiro no log
>
> `request.log.info({ body: request.body })` guarda senha, CPF e cartão em texto puro. Anote o `id` do que foi feito, e não o conteúdo.

## Seguir o pedido entre sistemas

O id padrão é `req-1`, `req-2`, e recomeça a cada partida. Com `genReqId`, ele vira único no mundo. Se há um [proxy](/conceitos/proxy-reverso-no-fastify) que já numera os pedidos, use o número dele:

```ts
const app = Fastify({ logger: true, requestIdHeader: 'x-request-id' })
```

Ligue isso **só** se o proxy sobrescreve esse cabeçalho. Do contrário, qualquer visitante escolhe o que vai no seu diário.

## Longe do request

Uma função que salva no banco não recebe o `request`. Como ela anota com o número certo? O **@fastify/request-context** guarda dados que acompanham o pedido por todas as chamadas:

```ts contexto.ts
import { fastifyRequestContext, requestContext } from '@fastify/request-context'
import Fastify, { type FastifyBaseLogger } from 'fastify'

declare module '@fastify/request-context' {
  interface RequestContextData {
    log: FastifyBaseLogger
  }
}

async function salvarEncomenda() {
  requestContext.get('log')?.info('encomenda salva')
}

const app = Fastify({ logger: true })
app.register(fastifyRequestContext, {
  defaultStoreValues: (request) => ({ log: request.log }),
})
app.post('/encomendas', async () => {
  await salvarEncomenda()
  return { ok: true }
})

await app.inject({ method: 'POST', url: '/encomendas' })
```

```bash
node contexto.ts
```

```json
{"level":30,"time":1798408255295,"pid":391032,"hostname":"padaria","reqId":"req-1","msg":"encomenda salva"}
```

A linha saiu com o `reqId`, embora `salvarEncomenda` não saiba de pedido nenhum.

## Além do log

| Pergunta | Ferramenta |
| --- | --- |
| O que houve com **este** pedido? | Log |
| Quantos por minuto, e com que demora? | Métrica |
| Onde o tempo foi gasto, entre serviços? | *Trace* |

Para as duas últimas, o caminho é o [OpenTelemetry](/conceitos/o-que-e-opentelemetry). O plugin oficial **@fastify/otel** mede cada hook e cada rota do Fastify, dentro da [configuração do Node](/conceitos/opentelemetry-em-cada-linguagem).

> [!sim] Defina o nível por fora
>
> Leia o nível de uma [variável de ambiente](/conceitos/configuracao-no-fastify). No dia do problema, você muda para `debug` sem publicar código novo.

> [!atencao] Opções que mudaram de lugar
>
> Tutoriais mostram `disableRequestLogging` e `requestIdLogLabel` direto no `Fastify({ … })`. Na versão atual isso ainda funciona, com um aviso de que sairá na 6. O lugar novo é o `logController`.
