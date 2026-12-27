> [!definicao]
>
> Um **hook** (gancho) é uma função sua que o Fastify chama em um **ponto marcado** do [ciclo de vida](/conceitos/ciclo-de-vida-no-fastify). É nele que mora o que se repete em muitas rotas: conferir quem é, contar tempo, preparar dados.

> [!analogia] Os postos da maratona
>
> Ao longo da corrida há **postos** em quilômetros marcados. Em um, alguém entrega água. Em outro, confere o número da camiseta, e quem está sem número **sai da prova ali**. O corredor não precisa saber quem está em cada posto. Ele só passa, e quem organiza decide o que acontece.

```animacao
postos-da-maratona-fastify
```

## Para um grupo de rotas

```ts servidor.ts
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'

declare module 'fastify' {
  interface FastifyRequest {
    cliente: string | null
  }
}

const app = Fastify()
app.decorateRequest('cliente', null)

app.addHook('onRequest', async (request) => {
  const nome = request.headers['x-cliente']
  request.cliente = typeof nome === 'string' ? nome : null
})

async function exigirCliente(request: FastifyRequest, reply: FastifyReply) {
  if (!request.cliente) {
    return reply.code(401).send({ erro: 'identifique-se' })
  }
}

app.get('/produtos', async (request) => ({ para: request.cliente ?? 'visitante' }))

app.get('/encomendas', { onRequest: exigirCliente }, async (request) => {
  return { encomendasDe: request.cliente }
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/encomendas
curl -H 'x-cliente: Ana' http://localhost:3000/encomendas
```

```json
{"para":"visitante"}
{"erro":"identifique-se"}
{"encomendasDe":"Ana"}
```

Há dois hooks aí. O do `addHook` roda em **todas** as rotas e só anota quem é. O `exigirCliente` está nas opções de **uma** rota e barra quem não se identificou.

Os da rota rodam **depois** dos do plugin, no mesmo ponto. Dá para passar uma lista: `onRequest: [exigirCliente, exigirPagamento]`.

## Três finais possíveis

| O hook | O que acontece |
| --- | --- |
| Termina normalmente | O pedido segue para o próximo |
| Lança um erro | Vai para o [tratador de erros](/conceitos/formato-de-erro-no-fastify) |
| Responde e devolve `reply` | A resposta sai, e a função da rota **não roda** |

O `return` da terceira linha não é enfeite. Veja sem ele:

```ts sem-return.ts
import { setTimeout as dormir } from 'node:timers/promises'
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onSend', async () => { await dormir(10) })

app.addHook('onRequest', async (request, reply) => {
  reply.code(401).send({ erro: 'identifique-se' })
})

app.get('/apagar-tudo', async () => {
  console.log('apagando tudo...')
  return { ok: true }
})

const r = await app.inject('/apagar-tudo')
console.log(r.statusCode, r.body)
```

```bash
node sem-return.ts
```

```text
apagando tudo...
401 {"erro":"identifique-se"}
```

O visitante recebeu 401 e acha que foi barrado. Mas a função **rodou**.

> [!nao] reply.send solto em hook async
>
> Pode funcionar hoje e falhar amanhã, quando alguém acrescentar outro hook. Escreva sempre `return reply.code(…).send(…)`.

## onRequest ou preHandler?

- **`onRequest`** para o que só precisa de cabeçalho ou cookie. Barra cedo, antes de ler um corpo de 20 MB.
- **`preValidation`** para completar ou ajustar o corpo antes da conferência.
- **`preHandler`** para o que precisa dos dados já conferidos: “esta encomenda é mesmo deste cliente?”.

## Onde o addHook alcança

O hook obedece ao [encapsulamento](/conceitos/encapsulamento-no-fastify). Na raiz, vale para tudo. Dentro de um plugin, vale para as rotas dali. É assim que se protege uma área inteira com uma linha.

Uma diferença em relação ao Express: a rota pode vir **antes** do `addHook` no arquivo. No mesmo plugin, o hook vale do mesmo jeito.

> [!sim] Um hook, uma tarefa
>
> “Identificar”, “exigir login” e “medir tempo” são três hooks. Separados, cada rota escolhe o que precisa.

## O estilo com done

```ts
app.addHook('onRequest', (request, reply, done) => {
  request.log.info('chegou')
  done()
})
```

Sem `async`, você avisa que acabou chamando `done()`. Para interromper com erro, `done(new Error('…'))`. Não junte `async` com `done` no mesmo hook: o Fastify recusa na partida.

> [!atencao] O this é o servidor
>
> Num hook escrito com `function`, o `this` é a instância do plugin em que a **rota** foi registrada. Com seta, não. Se precisar do servidor, `request.server` funciona nos dois casos.
