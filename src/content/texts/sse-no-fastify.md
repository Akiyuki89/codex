> [!definicao]
>
> No **SSE** (*Server-Sent Events*), o navegador faz um pedido e o servidor **não encerra a resposta**. Vai escrevendo nela, um evento de cada vez, conforme as coisas acontecem. Serve para avisos, andamento de um pedido e textos de IA que aparecem aos poucos.

> [!analogia] O alto-falante do aeroporto
>
> Você se senta perto do portão e ouve: "voo 312, embarque no portão 7". Não precisa ir ao balcão perguntar a cada minuto. O alto-falante **só fala**: não adianta responder a ele. E quem chegou agora não ouve os avisos que já passaram, a não ser que alguém os repita.

```animacao
alto-falante-do-aeroporto-fastify
```

## O andamento da encomenda

```bash
npm install @fastify/sse
```

```ts servidor.ts
import { EventEmitter } from 'node:events'
import { fastifySSE } from '@fastify/sse'
import Fastify from 'fastify'

const avisos = new EventEmitter()
avisos.setMaxListeners(0)

const app = Fastify()
await app.register(fastifySSE, { closeOnShutdown: true })

app.get<{ Params: { id: string } }>('/encomendas/:id/avisos', { sse: 'only' }, async (request, reply) => {
  const { id } = request.params
  const enviar = (etapa: string) => {
    reply.sse.send({ event: 'etapa', data: { etapa } }).catch(() => {})
  }

  reply.sse.keepAlive()
  avisos.on(id, enviar)
  reply.sse.onClose(() => avisos.off(id, enviar))
  await reply.sse.send({ event: 'etapa', data: { etapa: 'recebida' } })
})

app.post<{ Params: { id: string; etapa: string } }>('/encomendas/:id/:etapa', async (request) => {
  avisos.emit(request.params.id, request.params.etapa)
  return { ok: true }
})

await app.listen({ port: 3000 })
```

O pacote exporta também um `default`, mas os tipos dele não casam com o `import` do ESM. Use o nome, `fastifySSE`.

- **`sse: 'only'`** diz que a rota só responde eventos.
- **`keepAlive()`** mantém a conexão aberta depois que a função termina.
- **`onClose`** tira o ouvinte quando a pessoa fecha a página. Sem ele, os ouvintes se acumulam na memória para sempre.

Num terminal, escute. Em outro, avance a encomenda:

```bash
curl -N http://localhost:3000/encomendas/42/avisos
```

```bash
command curl -sN http://localhost:3000/encomendas/42/avisos > saida.txt & C=$!
sleep 0.4; command curl -s -X POST http://localhost:3000/encomendas/42/no-forno; sleep 0.1; command curl -s -X POST http://localhost:3000/encomendas/42/pronta; sleep 0.3; kill $C
```

```bash
curl -X POST http://localhost:3000/encomendas/42/no-forno
curl -X POST http://localhost:3000/encomendas/42/pronta
```

No primeiro terminal, as linhas aparecem na hora em que cada coisa acontece:

```text
event: etapa
data: {"etapa":"recebida"}

event: etapa
data: {"etapa":"no-forno"}

event: etapa
data: {"etapa":"pronta"}
```

O formato é texto puro: `event`, `data` e uma linha em branco para fechar cada um.

## No navegador

Não é preciso biblioteca:

```js
const fonte = new EventSource('/encomendas/42/avisos')

fonte.addEventListener('etapa', (evento) => {
  const { etapa } = JSON.parse(evento.data)
  document.querySelector('#etapa').textContent = etapa
})
```

Caiu a internet, o `EventSource` **reconecta sozinho** em alguns segundos. Ele tem um limite: não deixa enviar cabeçalhos. A identificação vai por [cookie](/conceitos/cookies-e-sessoes-no-fastify).

## Não perder aviso na queda

Dê um `id` a cada evento. Ao voltar, o navegador manda o último que viu no cabeçalho `Last-Event-ID`, e o plugin entrega esse valor:

```ts
await reply.sse.replay(async (ultimo) => {
  for (const aviso of await avisosDepoisDe(ultimo)) {
    await reply.sse.send({ id: aviso.id, event: 'etapa', data: aviso })
  }
})
```

A função `avisosDepoisDe` é sua: consulta uma tabela onde os avisos foram guardados.

## SSE ou WebSocket

| | SSE | [WebSocket](/conceitos/websocket-no-fastify) |
| --- | --- | --- |
| Quem fala | Só o servidor | Os dois |
| Reconexão | Automática | Você escreve |
| Protocolo | HTTP comum | Próprio, depois de uma troca |
| Formato | Texto | Texto ou binário |

> [!nao] Os avisos chegam todos de uma vez
>
> Algum proxy está **juntando** a resposta antes de repassar. No nginx, desligue com `proxy_buffering off` nessa rota, ou envie o cabeçalho `x-accel-buffering: no`. A compressão no caminho causa o mesmo efeito.

> [!sim] closeOnShutdown
>
> Uma conexão que nunca termina impede o servidor de [encerrar](/conceitos/encerramento-limpo-no-fastify). Com `closeOnShutdown: true`, o plugin fecha todas quando você chama `app.close()`. O padrão é `false`.

> [!atencao] Um servidor só
>
> O `EventEmitter` avisa apenas quem está ligado **neste processo**. Com dois servidores, o aviso dado num não chega a quem está no outro. Aí entra um intermediário, como o Redis, que repassa o aviso a todos.
