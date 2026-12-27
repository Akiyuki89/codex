> [!definicao]
>
> O **corpo** é o conteúdo que o cliente envia num `POST`, `PUT` ou `PATCH`. Ele chega como bytes. O cabeçalho `content-type` diz o formato, e um **parser** (leitor) transforma os bytes em algo que o seu código usa: o `request.body`.

> [!analogia] O intérprete
>
> Num congresso, cada palestrante fala uma língua. Na cabine, há um **intérprete para cada uma**, e a plateia ouve tudo em português. Chegou alguém falando uma língua sem intérprete, a organização avisa logo: não temos como ouvir você. No Fastify, esse aviso é o status 415.

```animacao
interprete-da-cabine-fastify
```

## O que vem de fábrica

```ts servidor.ts
import formbody from '@fastify/formbody'
import Fastify, { type FastifyRequest } from 'fastify'

const app = Fastify()
app.register(formbody)

app.post('/eco', async (request) => ({ recebi: request.body }))

//@CSV
await app.listen({ port: 3000 })
```

```bash
curl -H 'content-type: application/json' -d '{"nome":"Sonho"}' http://localhost:3000/eco
curl -H 'content-type: text/plain' -d 'oi' http://localhost:3000/eco
curl -d 'nome=Sonho&preco=6.5' http://localhost:3000/eco
curl -H 'content-type: application/xml' -d '<nome/>' http://localhost:3000/eco
```

```json
{"recebi":{"nome":"Sonho"}}
{"recebi":"oi"}
{"recebi":{"nome":"Sonho","preco":"6.5"}}
{"statusCode":415,"code":"FST_ERR_CTP_INVALID_MEDIA_TYPE","error":"Unsupported Media Type","message":"Unsupported Media Type"}
```

O terceiro é um **formulário HTML**, que o `curl -d` envia por padrão. Quem entende esse formato é o `@fastify/formbody`. Note que `preco` chegou como texto: em formulário tudo é texto, e quem converte é o [schema](/conceitos/validacao-no-fastify).

O último não tem intérprete.

## Quando o corpo vem com defeito

| Situação | Status | Código |
| --- | --- | --- |
| Formato sem leitor | 415 | `FST_ERR_CTP_INVALID_MEDIA_TYPE` |
| JSON malformado | 400 | `FST_ERR_CTP_INVALID_JSON_BODY` |
| Diz ser JSON e vem vazio | 400 | `FST_ERR_CTP_EMPTY_JSON_BODY` |
| Maior que o limite | 413 | `FST_ERR_CTP_BODY_TOO_LARGE` |

O limite padrão é de 1 MiB. Aumente só onde precisa:

```ts
app.post('/importar', { bodyLimit: 5 * 1024 * 1024 }, importar)
```

O corpo é guardado na memória enquanto é lido. Um limite alto no servidor todo é um convite a derrubá-lo.

## Ensinar uma língua nova

A fornecedora de farinha manda a lista em CSV:

```ts servidor.ts
app.addContentTypeParser('text/csv', { parseAs: 'string' }, async (_request: FastifyRequest, texto: string) => {
  const [cabecalho, ...linhas] = texto.trim().split('\n').map((l) => l.split(','))
  return linhas.map((l) => Object.fromEntries(cabecalho.map((c, i) => [c, l[i]])))
})
```

```bash
curl -H 'content-type: text/csv' --data-binary $'item,kg\ntrigo,50\ncenteio,10' http://localhost:3000/eco
```

```json
{"recebi":[{"item":"trigo","kg":"50"},{"item":"centeio","kg":"10"}]}
```

O que a função devolve vira o `request.body`, e a validação da rota roda sobre ele. Esse leitor corta em toda vírgula. Para CSV de verdade, com aspas, use um pacote próprio.

O leitor segue o [encapsulamento](/conceitos/encapsulamento-no-fastify): criado dentro de um plugin, só vale ali.

## Webhook: o corpo cru

Um sistema de pagamento avisa a padaria e **assina** o aviso. A assinatura é calculada sobre os bytes exatos. Se o JSON for lido e remontado, um espaço a menos já muda a conta. Nesse grupo de rotas, então, o leitor de JSON não lê nada:

```ts webhook.ts
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { FastifyPluginAsync, FastifyRequest } from 'fastify'

const webhook: FastifyPluginAsync<{ segredo: string }> = async (app, { segredo }) => {
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, async (_request: FastifyRequest, corpo: Buffer) => corpo)

  app.post<{ Body: Buffer }>('/pagamentos', async (request, reply) => {
    const esperada = createHmac('sha256', segredo).update(request.body).digest()
    const recebida = Buffer.from(String(request.headers['x-assinatura']), 'hex')
    if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) {
      return reply.code(401).send({ erro: 'Assinatura inválida' })
    }
    const aviso = JSON.parse(request.body.toString())
    return { recebido: aviso.pedido }
  })
}

export default webhook
```

O `timingSafeEqual` compara sem dar pista pelo tempo de resposta. Cada serviço tem o seu cabeçalho e a sua conta: siga a documentação dele.

> [!sim] GET não leva corpo
>
> Filtros vão na [query string](/conceitos/parametros-de-rota-no-fastify). Um `schema.body` num `GET` faz o Fastify recusar a rota na partida.

> [!atencao] request.body indefinido
>
> Quase sempre falta o `content-type`, ou ele está errado. Olhe o pedido de verdade com `curl -v`, ou na aba de rede do navegador, antes de mexer no servidor.
