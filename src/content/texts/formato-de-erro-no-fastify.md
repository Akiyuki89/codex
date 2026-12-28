> [!definicao]
>
> O **tratador de erros** é uma função única por onde **todo erro lançado** passa antes de virar resposta. Nela você decide o formato, a frase e o que vai para o diário. Ele é definido com `setErrorHandler`.

> [!analogia] O boletim de ocorrência
>
> Batida, furto ou documento perdido: na delegacia, o formulário é **o mesmo**. Data, local, tipo, número do registro. Quem lê sabe onde procurar cada coisa. A versão entregue à pessoa traz o **número**. O relatório completo, com os detalhes da investigação, fica **guardado lá dentro**.

```animacao
boletim-de-ocorrencia-fastify
```

## O tratador central

```ts servidor.ts
import Fastify, { type FastifyError } from 'fastify'

const app = Fastify({ logger: { level: 'error' } })

app.setErrorHandler((erro: FastifyError, request, reply) => {
  const status = erro.statusCode ?? 500

  if (status >= 500) {
    request.log.error({ err: erro }, 'falha inesperada')
    return reply.code(status).send({
      codigo: 'ERRO_INTERNO',
      mensagem: 'Algo deu errado do nosso lado.',
      pedido: request.id,
    })
  }

  return reply.code(status).send({
    codigo: erro.code ?? 'PEDIDO_INVALIDO',
    mensagem: erro.message,
    pedido: request.id,
  })
})

app.setNotFoundHandler((request, reply) => {
  return reply.code(404).send({
    codigo: 'ROTA_INEXISTENTE',
    mensagem: `${request.method} neste endereço não existe`,
    pedido: request.id,
  })
})

app.get('/relatorio', async () => {
  throw new Error('conexão com 10.0.0.12:5432 recusada')
})

app.get('/produtos/:id', {
  schema: { params: { type: 'object', properties: { id: { type: 'integer' } } } },
}, async (request) => request.params)

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/relatorio
curl http://localhost:3000/produtos/pao
curl http://localhost:3000/tortas
```

```json
{"codigo":"ERRO_INTERNO","mensagem":"Algo deu errado do nosso lado.","pedido":"req-1"}
{"codigo":"FST_ERR_VALIDATION","mensagem":"params/id must be integer","pedido":"req-2"}
{"codigo":"ROTA_INEXISTENTE","mensagem":"GET neste endereço não existe","pedido":"req-3"}
```

Os três têm a mesma cara. O endereço do banco sumiu da resposta, mas não se perdeu. No diário:

```json
{
  "level": 50,
  "reqId": "req-1",
  "err": {
    "message": "conexão com 10.0.0.12:5432 recusada"
  },
  "msg": "falha inesperada"
}
```

(Só os campos que interessam aqui. O original vem numa linha só e traz também o horário e a pilha do erro.)

A pessoa informa o `pedido`, e você acha a linha exata pelo `reqId`. É a ponte entre a tela e o diário.

## Duas funções, dois assuntos

O 404 de rota desconhecida **não passa** pelo `setErrorHandler`, porque ninguém lançou nada. Por isso há dois tratadores. Já um 404 que **você** lançou, como “produto não existe”, passa pelo primeiro.

## Um tratador por área

O `setErrorHandler` obedece ao [encapsulamento](/conceitos/encapsulamento-no-fastify). O site pode responder com uma página, e a API, com JSON:

```ts areas.ts
import Fastify, { type FastifyError } from 'fastify'

const app = Fastify()

app.register(async function site(app) {
  app.setErrorHandler((erro: FastifyError, request, reply) => {
    return reply.code(500).type('text/html; charset=utf-8').send('<h1>Ops!</h1>')
  })
  app.get('/vitrine', async () => { throw new Error('x') })
})

app.register(async function api(app) {
  app.get('/vitrine', async () => { throw new Error('x') })
}, { prefix: '/api' })

console.log((await app.inject('/vitrine')).body)
console.log((await app.inject('/api/vitrine')).body)
```

```bash
node areas.ts
```

```text
<h1>Ops!</h1>
{"statusCode":500,"error":"Internal Server Error","message":"x"}
```

Se um tratador lança ou envia um **erro**, ele sobe para o tratador do plugin de fora. Um `throw erro` lá dentro quer dizer “este não é comigo”.

O `setNotFoundHandler` também pode mudar por área, desde que o plugin tenha um `prefix`.

## O formato padrão

Em vez de inventar campos, você pode seguir um padrão da internet, o **Problem Details** (RFC 9457). Ele usa `type`, `title`, `status`, `detail` e `instance`, com o tipo `application/problem+json`:

```ts problema.ts
import { createRFC9457Error } from '@fastify/error'

const SemEstoque = createRFC9457Error('SEM_ESTOQUE', 'Restam %d unidades', 409, {
  type: 'https://padaria.example/erros/sem-estoque',
  title: 'Sem estoque',
})

console.log(new SemEstoque(2).toProblemDetails('/encomendas/42'))
```

```bash
node problema.ts
```

```text
{
  type: 'https://padaria.example/erros/sem-estoque',
  title: 'Sem estoque',
  status: 409,
  detail: 'Restam 2 unidades',
  instance: '/encomendas/42',
  code: 'SEM_ESTOQUE',
  details: {}
}
```

> [!sim] Escolha um e documente
>
> Padrão da internet ou formato seu, tanto faz. O que cansa quem usa a API é cada rota errar de um jeito.

> [!nao] Responder 200 com erro dentro
>
> `{ "sucesso": false }` com status 200 engana o navegador, o cache, o monitoramento e quem lê o diário. O status é a primeira coisa que todos olham.

> [!atencao] Um por área, e só um
>
> Chamar `setErrorHandler` duas vezes no mesmo plugin faz o segundo **apagar** o primeiro, com um aviso. Crie o servidor com `allowErrorHandlerOverride: false` e isso vira erro na partida.
