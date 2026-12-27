> [!definicao]
>
> O **WebSocket** começa como um pedido HTTP comum e vira uma **conversa aberta**, em que cliente e servidor enviam mensagens a qualquer momento. O **@fastify/websocket** liga isso às rotas do Fastify, usando por baixo o pacote `ws`.

> [!analogia] O telefone
>
> Carta é pergunta e resposta: você envia, espera e recebe. No **telefone**, alguém atende, e dali em diante os dois falam quando querem, até um desligar. Antes de atender, dá para ver quem está ligando e recusar. Depois, a conversa é por sua conta.

```animacao
telefone-da-padaria-fastify
```

## Um balcão com chat

```bash
npm install @fastify/websocket
npm install -D @types/ws
```

```ts servidor.ts
import websocket from '@fastify/websocket'
import Fastify from 'fastify'

const app = Fastify()
await app.register(websocket, { options: { maxPayload: 4096 } })

app.addHook('onRequest', async (request, reply) => {
  const origem = request.headers.origin
  if (origem && origem !== 'http://localhost:3000') return reply.code(403).send({ erro: 'Origem não permitida' })
})

app.get<{ Querystring: { nome: string } }>('/balcao', {
  websocket: true,
  schema: {
    querystring: {
      type: 'object', required: ['nome'], properties: { nome: { type: 'string', maxLength: 30 } },
    },
  },
}, (socket, request) => {
  const { nome } = request.query

  socket.on('message', (dados) => {
    const texto = dados.toString().trim()
    if (!texto) return
    for (const cliente of app.websocketServer.clients) {
      if (cliente.readyState === cliente.OPEN) cliente.send(JSON.stringify({ nome, texto }))
    }
  })
  socket.on('error', (erro) => request.log.warn(erro))
})

await app.listen({ port: 3000 })
```

O `app.websocketServer.clients` é a lista de quem está conectado. O laço repassa a mensagem a todos.

## Quem liga

O navegador e o Node já trazem o cliente `WebSocket`:

```ts cliente.ts
const ligar = (nome: string) => new WebSocket(`ws://localhost:3000/balcao?nome=${nome}`)
const aberto = (ws: WebSocket) => new Promise((ok) => ws.addEventListener('open', ok))

const ana = ligar('Ana')
const bia = ligar('Bia')
bia.addEventListener('message', (evento) => console.log('Bia recebeu', evento.data))
await Promise.all([aberto(ana), aberto(bia)])

ana.send('Tem sonho?')
setTimeout(() => { ana.close(); bia.close() }, 200)
```

```bash
node cliente.ts
```

```text
Bia recebeu {"nome":"Ana","texto":"Tem sonho?"}
```

## Antes de atender e depois

O pedido inicial passa pelo [ciclo de vida](/conceitos/ciclo-de-vida-no-fastify) normal: `onRequest`, validação, `preHandler`. É ali que se recusa quem não pode entrar, com um status HTTP. Falta o nome na ligação:

```bash
curl http://localhost:3000/balcao -H 'connection: upgrade' -H 'upgrade: websocket' -H 'sec-websocket-version: 13' -H 'sec-websocket-key: dGhlIHNhbXBsZSBub25jZQ=='
```

```json
{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"querystring must have required property 'nome'"}
```

Aberta a conexão, **nada disso vale mais**. Schema, `setErrorHandler` e `onSend` não veem as mensagens. Confira cada uma dentro do `on('message')`, e trate o erro ali mesmo: o `JSON.parse` de um texto quebrado, sem `try`, lança um erro que ninguém captura.

> [!nao] O site alheio também liga
>
> O navegador deixa **qualquer página** abrir um WebSocket no seu servidor, e manda os cookies junto. O [CORS](/conceitos/cors-no-fastify) não vale aqui. Por isso o exemplo confere o cabeçalho `origin`. Com login por cookie, essa conferência é obrigatória.

## Ouvintes primeiro

Se a função faz um `await` antes de `socket.on('message')`, as mensagens que chegarem nesse meio-tempo **se perdem**. Guarde a promessa e espere dentro do ouvinte:

```ts
(socket, request) => {
  const usuario = buscarUsuario(request) // começa já, sem await
  socket.on('message', async (dados) => responder(await usuario, dados))
}
```

## No teste

O plugin cria o `app.injectWS`, que conecta sem abrir porta:

```ts
const ws = await app.injectWS('/balcao?nome=Ana')
ws.send('oi')
ws.terminate()
```

> [!sim] Conexão que morreu sem avisar
>
> Se o celular perde o sinal, o servidor não fica sabendo. Um [heartbeat](/conceitos/heartbeat-do-websocket), que é um "ainda está aí?" a cada trinta segundos, descobre e fecha.

> [!atencao] Precisa mesmo dos dois lados?
>
> Se só o servidor tem novidades, o [SSE](/conceitos/sse-no-fastify) é mais simples de manter. E, com mais de um servidor, o laço do exemplo só alcança quem está neste processo. Veja [WebSocket em vários servidores](/conceitos/websocket-em-varios-servidores).
