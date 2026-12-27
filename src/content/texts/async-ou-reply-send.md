> [!definicao]
>
> Há **dois jeitos** de responder no Fastify. Numa função `async`, você **devolve** o valor, e ele envia. Numa função comum, você **chama** `reply.send`. A regra é usar **um** deles em cada resposta.

> [!analogia] Entregar em mãos ou na portaria
>
> Você combina com a vizinha: ou entrega o bolo **em mãos**, ou deixa **na portaria**. Se fizer os dois, chegam dois bolos, e um vai sobrar. Se cada um achar que o outro entregou, não chega nenhum. O problema nunca é o jeito escolhido. É não escolher.

```animacao
maos-ou-portaria-fastify
```

## Os dois jeitos certos

```ts certos.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/com-return', async () => {
  return { sabor: 'fubá' }
})

app.get('/com-send', (request, reply) => {
  reply.send({ sabor: 'fubá' })
})

console.log((await app.inject('/com-return')).body)
console.log((await app.inject('/com-send')).body)
```

```bash
node certos.ts
```

```json
{"sabor":"fubá"}
{"sabor":"fubá"}
```

> [!sim] Prefira o primeiro
>
> Com `async`, um erro lançado em qualquer `await` vira [resposta de erro](/conceitos/erros-no-fastify) sozinho. Na função comum, um erro dentro de um *callback* escapa.

## send dentro de async

Às vezes você quer o `reply` por causa do status. Aí, **devolva** o reply:

```ts
app.get('/produtos/:id', async (request, reply) => {
  const produto = await buscar(request.params.id)
  if (!produto) return reply.code(404).send({ erro: 'não encontrado' })
  return produto
})
```

O `return reply` avisa: “já cuidei da entrega”. Também dá para só marcar o status, com `reply.code(201)`, e devolver o valor na linha seguinte.

## O que dá errado

```ts errados.ts
import Fastify from 'fastify'

const app = Fastify({ logger: { level: 'warn' } })

app.get('/duas', async (request, reply) => {
  reply.send({ entrega: 'na portaria' })
  return { entrega: 'em mãos' }
})

app.get('/continua', async (request, reply) => {
  const estoque = 0
  if (estoque === 0) reply.code(409).send({ erro: 'acabou' })
  reply.send({ ok: true })
})

console.log((await app.inject('/duas')).body)
console.log((await app.inject('/continua')).body)
```

```bash
node errados.ts | grep --invert-match '^{"level"'
```

```json
{"entrega":"na portaria"}
{"erro":"acabou"}
```

O visitante recebeu a **primeira** resposta nas duas vezes. No diário, ficou a reclamação da segunda:

```bash
node errados.ts | grep --only-matching '"code":"FST[A-Z_]*"' | sort --unique
```

```text
"code":"FST_ERR_REP_ALREADY_SENT"
```

No segundo caso, o `if` mandou o “acabou”, mas a função **continuou**. Se houvesse uma cobrança ali embaixo, ela aconteceria. Faltou o `return`.

## O silêncio

O contrário também acontece: ninguém responde.

```ts silencio.ts
import Fastify from 'fastify'

const app = Fastify({ handlerTimeout: 500 })

app.get('/esqueci', (request, reply) => {
  const pronto = { ok: true }
})

console.log((await app.inject('/esqueci')).body)
```

```bash
node silencio.ts
```

```json
{
  "statusCode": 503,
  "code": "FST_ERR_HANDLER_TIMEOUT",
  "error": "Service Unavailable",
  "message": "Request timed out after 500 ms on route '/esqueci'"
}
```

Sem o `handlerTimeout`, o navegador ficaria girando. Ele põe um [prazo](/conceitos/tempo-limite-no-fastify) para a rota toda, e o esquecimento vira um erro 503 que você enxerga.

| Situação | Escreva |
| --- | --- |
| Tenho o valor | `return valor` |
| Quero status e valor | `reply.code(201)` e `return valor` |
| Resposta antecipada num `if` | `return reply.code(404).send(…)` |
| Sem corpo | `return reply.code(204).send()` |
| Quem responde é um *callback* | `reply.send` lá dentro e `return reply` no fim |

> [!atencao] E devolver undefined?
>
> Uma função `async` que termina sem `return` equivale a uma resposta **vazia**, com status 200. Quase nunca é o que se queria. Se o objetivo é não mandar corpo, diga isso com o status 204.
