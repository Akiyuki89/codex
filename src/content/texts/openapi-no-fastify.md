> [!definicao]
>
> **OpenAPI** é um formato para descrever uma API: quais endereços existem, o que cada um recebe e o que devolve. O antigo nome era Swagger. Como as suas rotas já têm [schemas](/conceitos/json-schema-no-fastify), o Fastify consegue escrever essa descrição sozinho.

> [!analogia] O mapa do shopping
>
> Na entrada do shopping há um mapa: que lojas existem, em que andar, o que vendem. Um mapa desenhado uma vez e esquecido engana: a loja mudou. Aqui o mapa é **desenhado a partir das próprias lojas**, toda vez que o prédio abre. Mudou a loja, mudou o mapa.

```animacao
mapa-do-shopping-fastify
```

## Ligar

```bash
npm install @fastify/swagger @fastify/swagger-ui
```

```ts servidor.ts
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import Fastify from 'fastify'

const app = Fastify()

await app.register(swagger, {
  openapi: {
    openapi: '3.1.0',
    info: { title: 'Padaria', version: '1.0.0' },
    components: {
      securitySchemes: { token: { type: 'http', scheme: 'bearer' } },
    },
  },
})
await app.register(swaggerUi, { routePrefix: '/docs' })

app.get('/produtos/:id', {
  schema: {
    summary: 'Busca um produto',
    tags: ['Produtos'],
    params: { type: 'object', properties: { id: { type: 'integer' } } },
    response: {
      200: {
        description: 'O produto pedido',
        type: 'object',
        properties: { nome: { type: 'string' }, centavos: { type: 'integer' } },
      },
    },
  },
}, async () => ({ nome: 'Sonho', centavos: 650 }))

app.delete('/produtos/:id', {
  schema: { summary: 'Apaga um produto', tags: ['Produtos'], security: [{ token: [] }] },
}, async () => ({ ok: true }))

app.get('/interno', { schema: { hide: true } }, async () => 'fora do mapa')

await app.listen({ port: 3000 })
```

O `swagger` vem **antes das rotas**, com `await`. Ele anota cada rota no momento em que ela é declarada. As anteriores ficam de fora, e o sintoma é uma página de documentação vazia.

Abra `http://localhost:3000/docs`: a página lista as rotas, e o botão *Try it out* envia um pedido de verdade. O texto por trás dela está em `/docs/json`:

```bash
curl http://localhost:3000/docs/json
```

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Padaria",
    "version": "1.0.0"
  },
  "components": {
    "securitySchemes": {
      "token": {
        "type": "http",
        "scheme": "bearer"
      }
    },
    "schemas": {}
  },
  "paths": {
    "/produtos/{id}": {
      "get": {
        "summary": "Busca um produto",
        "tags": [
          "Produtos"
        ],
        "parameters": [
          {
            "schema": {
              "type": "integer"
            },
            "in": "path",
            "name": "id",
            "required": true
          }
        ],
        "responses": {
          "200": {
```

E assim por diante. Não há uma linha disso escrita à mão.

## O que cada campo faz

| Na rota | Na página |
| --- | --- |
| `summary` e `description` | O título e o texto longo |
| `tags` | O grupo em que ela aparece |
| `response` | As respostas possíveis, por status |
| `security` | O cadeado |
| `hide: true` | A rota some do mapa |

O `security` só **desenha** o cadeado. Quem confere o token é a sua [autenticação](/conceitos/jwt-no-fastify).

Esses campos também não atrapalham a validação: o Fastify olha só para `body`, `querystring`, `params`, `headers` e `response`.

## Schemas com nome

Um schema com `$id`, criado com `addSchema`, aparece na documentação como um modelo reutilizável. Por padrão ele se chama `def-0`, `def-1`. Para usar o nome de verdade:

```ts
await app.register(swagger, {
  openapi: { info: { title: 'Padaria', version: '1.0.0' } },
  refResolver: { buildLocalReference: (json, _baseUri, _fragment, i) => String(json.$id ?? `def-${i}`) },
})
```

Quem usa [Zod](/conceitos/zod-no-fastify) precisa passar também a função `transform` do pacote, que converte os schemas dele para JSON Schema.

## Um cliente com tipos, de graça

Com a descrição num arquivo, outras ferramentas leem a sua API. Este script grava o arquivo:

```ts
await app.ready()
await writeFile('openapi.json', JSON.stringify(app.swagger(), null, 2))
```

O pacote `openapi-typescript` transforma esse arquivo em tipos para o site. Se você renomear um campo na API, o projeto do site **para de compilar**, antes de quebrar na mão do cliente.

> [!nao] Documentação em produção
>
> Um mapa completo ajuda também quem ataca. Se a API não é pública, não registre o `swagger-ui` em produção, ou exija login nele com a opção `uiHooks: { onRequest: … }`.

> [!sim] Com o Helmet ligado
>
> A página da documentação usa um script embutido, e a CSP do [Helmet](/conceitos/helmet-no-fastify) pode barrá-lo. A opção `staticCSP: true` do `swagger-ui` acrescenta a regra certa, só para as páginas dele.

> [!atencao] Escreva a descrição, não o óbvio
>
> "Busca um produto pelo id" quase não ajuda. "Devolve 404 para produtos fora de linha" ajuda muito. A ferramenta cuida da forma. O que só você sabe é o porquê.
