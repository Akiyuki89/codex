> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Se um item for novidade, siga o link do bloco.

## O servidor mínimo completo

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify({ logger: true, handlerTimeout: 10_000 })

app.get<{ Params: { id: number } }>('/produtos/:id', {
  schema: {
    params: { type: 'object', properties: { id: { type: 'integer' } } },
    response: { 200: { type: 'object', properties: { id: { type: 'integer' }, nome: { type: 'string' } } } },
  },
}, async (request) => ({ id: request.params.id, nome: 'Sonho' }))

app.setNotFoundHandler(async (_request, reply) => reply.code(404).send({ erro: 'Não encontrado' }))

await app.listen({ port: 3000 })
```

## Comandos

| Comando | Faz |
| --- | --- |
| `npm install fastify` | Instala |
| `node --watch servidor.ts` | Liga e reinicia ao salvar |
| `node --env-file=.env servidor.ts` | Liga lendo o `.env` |
| `node --test` | Roda os testes |
| `npx tsc --noEmit` | Confere os tipos |

## [Rotas](/conceitos/rotas-no-fastify)

| Escrito | Casa com |
| --- | --- |
| `/produtos/:id` | `/produtos/7` |
| `/dia/:ano-:mes` | `/dia/2026-12` |
| `/item/:id(^\\d+$)` | Só números |
| `/arquivos/*` | O resto, em `request.params['*']` |
| `/blog/:slug?` | Com ou sem o último pedaço |

`app.route({ method, url, schema, onRequest, handler })` é a forma longa. O [prefixo](/conceitos/prefixos-de-rota-no-fastify) vem do `register(rotas, { prefix: '/api' })`.

## [Pedido](/conceitos/objeto-request-do-fastify) e [resposta](/conceitos/objeto-reply-do-fastify)

| `request` | `reply` |
| --- | --- |
| `.params`, `.query`, `.body` | `.code(201)` |
| `.headers`, `.cookies` (plugin) | `.header('x', '1')`, `.type('text/html')` |
| `.ip`, `.host`, `.protocol` | `.send(dados)` |
| `.id`, `.log` | `.redirect('/x', 302)` |
| `.routeOptions.url` | `.elapsedTime` |
| `.signal`, para cancelar | `.hijack()`, para assumir a conexão |

Em função `async`: devolva o valor, **ou** `return reply.send(valor)`. Nunca os dois.

## [Schema](/conceitos/json-schema-no-fastify)

```ts
schema: {
  params, querystring, headers,  // conferem a entrada
  body: {
    type: 'object',
    required: ['nome'],
    additionalProperties: false,
    properties: {
      nome: { type: 'string', minLength: 1, maxLength: 80 },
      tipo: { type: 'string', enum: ['doce', 'salgado'] },
      tags: { type: 'array', items: { type: 'string' }, maxItems: 10 },
    },
  },
  response: { 200: Produto, '4xx': Erro },  // filtra a saída
}
```

## [Plugins](/conceitos/plugins-do-fastify)

| Escrito | Efeito |
| --- | --- |
| `app.register(async (app, opts) => {})` | Contexto novo, só para dentro |
| `fp(async (app, opts) => {}, { name })` | Vale para quem registrou |
| `fp(plugin, { dependencies: ['banco'] })` | Falha na partida se faltar |
| `app.decorate('db', db)` | `app.db` |
| `app.decorateRequest('usuario', null)` | `request.usuario`, preenchido num hook |
| `await app.register(plugin)` | O plugin já está pronto na linha seguinte |

## [Hooks](/conceitos/hooks-do-fastify), na ordem

**Do pedido à resposta**

```fluxo
onRequest: autenticar
preParsing: mexer no corpo cru
preValidation: antes do schema
preHandler: depois do schema
a sua rota
preSerialization: mudar o objeto
onSend: mudar o texto
onResponse: medir e anotar
```

À parte: `onError`, `onTimeout`, `onRequestAbort`. Da aplicação: `onRoute`, `onRegister`, `onReady`, `onListen`, `preClose`, `onClose`.

## [Erros](/conceitos/erros-no-fastify)

| Código | Quer dizer |
| --- | --- |
| `FST_ERR_VALIDATION` | A entrada não passou no schema (400) |
| `FST_ERR_CTP_INVALID_MEDIA_TYPE` | Formato sem leitor (415) |
| `FST_ERR_CTP_BODY_TOO_LARGE` | Corpo acima do `bodyLimit` (413) |
| `FST_ERR_HANDLER_TIMEOUT` | Passou do `handlerTimeout` (503) |
| `FST_ERR_REP_ALREADY_SENT` | Respondeu duas vezes |
| `FST_ERR_DEC_ALREADY_PRESENT` | Decorator repetido |
| `FST_ERR_PLUGIN_TIMEOUT` | Plugin que não termina |

## [Teste](/conceitos/testes-no-fastify)

```ts
const resposta = await app.inject({ method: 'POST', url: '/produtos', payload: { nome: 'Sonho' } })
assert.equal(resposta.statusCode, 201)
resposta.json()
```

> [!atencao] Padrões que valem lembrar
>
> `bodyLimit` de 1 MiB, `host` em `localhost`, parâmetro de rota com até 100 caracteres, `pluginTimeout` de 10 segundos, `handlerTimeout` e `requestTimeout` **desligados**.
