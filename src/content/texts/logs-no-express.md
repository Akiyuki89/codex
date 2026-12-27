> [!definicao]
>
> Um **log** é uma anotação do que o programa fez. Em um servidor, dezenas de pedidos se misturam no mesmo arquivo. O **ID de requisição** é um número dado a cada pedido, e com ele você junta de volta as linhas que são **da mesma história**.

> [!analogia] O diário de bordo
>
> O capitão anota: hora, posição, o que houve. Ninguém lê em dia calmo. Quando algo dá errado, é a **primeira coisa** que procuram. E como o porto tem muitos navios, cada página leva o **número da viagem**. Sem ele, as histórias se misturam.

```animacao
diario-de-bordo-express
```

## Uma linha por pedido

O **Pino** escreve logs em JSON e é muito rápido. O `pino-http` o liga ao Express:

```bash
npm install pino pino-http
```

```ts log.ts
import { AsyncLocalStorage } from 'node:async_hooks'
import pino, { type Logger } from 'pino'

const geral = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]', '*.senha'],
})

export const contexto = new AsyncLocalStorage<Logger>()

// o log do pedido atual ou, fora de um pedido, o geral
export const log = () => contexto.getStore() ?? geral
export { geral }
```

```ts http-log.ts
import { randomUUID } from 'node:crypto'
import { pinoHttp } from 'pino-http'
import { geral } from './log.ts'

const FORMATO = /^[\w-]{8,64}$/

export const registrarPedidos = pinoHttp({
  logger: geral,
  genReqId: (req, res) => {
    const recebido = req.headers['x-request-id']
    const id = typeof recebido === 'string' && FORMATO.test(recebido) ? recebido : randomUUID()
    res.setHeader('X-Request-Id', id)
    return id
  },
  serializers: {
    req: ({ id, method, url }) => ({ id, method, url }),
    res: ({ statusCode }) => ({ statusCode }),
  },
  customLogLevel: (req, res, erro) => {
    if (erro || res.statusCode >= 500) return 'error'
    return res.statusCode >= 400 ? 'warn' : 'info'
  },
})
```

```ts livros.ts
import { log } from './log.ts'

export async function buscarLivro(id: number) {
  log().info({ livroId: id }, 'procurando o livro')
  return id === 7 ? { id, titulo: 'Torto Arado' } : undefined
}
```

```ts app.ts
import express from 'express'
import { registrarPedidos } from './http-log.ts'
import { buscarLivro } from './livros.ts'
import { contexto } from './log.ts'

const app = express()
app.use(registrarPedidos) // o primeiro de todos
app.use((req, res, next) => contexto.run(req.log, next))

app.get('/livros/:id', async (req, res) => {
  const livro = await buscarLivro(Number(req.params.id))
  if (!livro) {
    res.sendStatus(404)
    return
  }
  res.json(livro)
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/7 -H 'X-Request-Id: pedido-da-ana'
```

```json Resposta
{"id":7,"titulo":"Torto Arado"}
```

```json No terminal do servidor
{"level":30,"time":1798407808534,"pid":377528,"hostname":"servidor","req":{"id":"pedido-da-ana","method":"GET","url":"/livros/7"},"livroId":7,"msg":"procurando o livro"}
{"level":30,"time":1798407808538,"pid":377528,"hostname":"servidor","req":{"id":"pedido-da-ana","method":"GET","url":"/livros/7"},"res":{"statusCode":200},"responseTime":4,"msg":"request completed"}
```

O `buscarLivro` não recebeu o pedido nem o ID. Mesmo assim, a linha dele saiu com o **mesmo `id`**. O **`AsyncLocalStorage`** guarda um valor que acompanha o pedido por todas as funções que ele chama, inclusive depois de um `await`.

O cliente recebe o número em `X-Request-Id`. Mostre-o na tela de erro: “algo deu errado, código **pedido-da-ana**”. Com esse código, você acha a história em segundos.

## Os níveis

| Nível | Quando |
| --- | --- |
| `error` | Alguém precisa olhar |
| `warn` | Estranho, mas o programa seguiu |
| `info` | O caminho normal: pedido atendido, livro emprestado |
| `debug` | Detalhe para investigar. Desligado em produção |

## O que nunca entra

Senha, token, cookie, número de cartão, documento. O `redact` troca o valor por `[Redacted]`. Mesmo assim, **não registre o corpo inteiro** do pedido: um campo novo escapa da lista. Cuidado também com segredos na **URL**, que quase todo log guarda.

## Onde guardar

Escreva na **saída padrão** e pare aí. Quem guarda, gira e envia é o ambiente: o Docker, o [systemd](/conceitos/systemd-e-servicos) ou a plataforma. Para ler em casa, `npm install --save-dev pino-pretty` e `node app.ts | npx pino-pretty` deixam tudo colorido.

> [!nao] Ficar com o console.log
>
> Ele não tem nível nem campos, e não esconde nada. Serve para aprender. Em produção, procurar “os erros do leitor 7 ontem à noite” em texto solto é trabalho perdido.

> [!atencao] E o Morgan?
>
> Ele só escreve a linha do pedido, em texto. Você o verá em muitos projetos, e ele funciona. O Pino faz isso e serve também para o **resto** do código.
