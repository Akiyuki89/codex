> [!definicao]
>
> Este projeto junta o que a trilha mostrou em separado: [configuração](/conceitos/configuracao-no-fastify), [plugins](/conceitos/plugins-do-fastify), [schemas](/conceitos/typebox-no-fastify), [PostgreSQL](/conceitos/postgresql-no-fastify), [transações](/conceitos/transacoes-no-fastify), autorização e [documentação](/conceitos/openapi-no-fastify). Copie os arquivos na ordem, e no fim ela responde.

## O que vamos construir

| Rota | Quem usa | Faz |
| --- | --- | --- |
| `GET /produtos` | Todos | Lista o cardápio |
| `POST /produtos` | Equipe | Cadastra um produto |
| `POST /encomendas` | Todos | Reserva o estoque e grava o pedido |
| `GET /encomendas` | Equipe | Lista os pedidos |

```arvore
padaria/
  servidor.ts        # liga
  app.ts             # monta
  tabelas.sql
  plugins/
    config.ts        # variáveis
    equipe.ts        # quem pode
  rotas/
    produtos.ts
    encomendas.ts
```

```bash
npm install fastify fastify-plugin typebox close-with-grace pg \
  @fastify/env @fastify/helmet @fastify/postgres @fastify/sensible \
  @fastify/swagger @fastify/swagger-ui @fastify/type-provider-typebox
```

## As tabelas

```sql tabelas.sql
CREATE TABLE IF NOT EXISTS produtos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL UNIQUE,
  centavos integer NOT NULL CHECK (centavos > 0),
  estoque integer NOT NULL CHECK (estoque >= 0)
);
CREATE TABLE IF NOT EXISTS encomendas (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produto_id integer NOT NULL REFERENCES produtos,
  cliente text NOT NULL,
  quantidade integer NOT NULL CHECK (quantidade > 0),
  total integer NOT NULL,
  criada_em timestamptz NOT NULL DEFAULT now()
);
```

## Os dois plugins

```ts plugins/config.ts
import env from '@fastify/env'
import fp from 'fastify-plugin'
import { Type, type Static } from 'typebox'

const schema = Type.Object({
  PORT: Type.Integer({ default: 3000 }),
  HOST: Type.String({ default: 'localhost' }),
  DATABASE_URL: Type.String(),
  CHAVE_DA_EQUIPE: Type.String({ minLength: 32 }),
})

declare module 'fastify' {
  interface FastifyInstance {
    config: Static<typeof schema>
  }
}

export default fp(async (app) => {
  await app.register(env, { schema })
}, { name: 'config' })
```

A equipe se identifica com uma chave longa. Para pessoas com senha, troque este arquivo pelo que está em [login](/conceitos/login-no-fastify). As rotas não mudam:

```ts plugins/equipe.ts
import { createHash, timingSafeEqual } from 'node:crypto'
import type { FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance {
    soEquipe: (request: FastifyRequest) => Promise<void>
  }
}

const resumo = (texto: string) => createHash('sha256').update(texto).digest()

export default fp(async (app) => {
  const certa = resumo(app.config.CHAVE_DA_EQUIPE)
  app.decorate('soEquipe', async (request) => {
    if (!timingSafeEqual(resumo(String(request.headers['x-chave'])), certa)) {
      throw app.httpErrors.unauthorized('Só para a equipe')
    }
  })
}, { name: 'equipe', dependencies: ['config', '@fastify/sensible'] })
```

## As rotas

```ts rotas/produtos.ts
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

const Novo = Type.Object({
  nome: Type.String({ minLength: 1, maxLength: 80 }),
  centavos: Type.Integer({ minimum: 1 }),
  estoque: Type.Integer({ minimum: 0 }),
})
const Produto = Type.Object({ id: Type.Integer(), ...Novo.properties })

const produtos: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/', { schema: { tags: ['Produtos'], response: { 200: Type.Array(Produto) } } }, async () => {
    const { rows } = await app.pg.query('SELECT id, nome, centavos, estoque FROM produtos ORDER BY nome')
    return rows
  })

  app.post('/', {
    onRequest: app.soEquipe,
    schema: { tags: ['Produtos'], body: Novo, response: { 201: Produto } },
  }, async (request, reply) => {
    const { nome, centavos, estoque } = request.body
    const { rows } = await app.pg.query(
      `INSERT INTO produtos (nome, centavos, estoque) VALUES ($1, $2, $3)
       ON CONFLICT (nome) DO NOTHING RETURNING *`,
      [nome, centavos, estoque],
    )
    if (!rows[0]) throw app.httpErrors.conflict('Já existe um produto com esse nome')
    return reply.code(201).send(rows[0])
  })
}

export default produtos
```

```ts rotas/encomendas.ts
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

const Encomenda = Type.Object({ id: Type.Integer(), total: Type.Integer() })

const encomendas: FastifyPluginAsyncTypebox = async (app) => {
  app.post('/', {
    schema: {
      tags: ['Encomendas'],
      body: Type.Object({
        produto: Type.Integer(),
        cliente: Type.String({ minLength: 1, maxLength: 80 }),
        quantidade: Type.Integer({ minimum: 1, maximum: 100 }),
      }),
      response: { 201: Encomenda },
    },
  }, async (request, reply) => {
    const { produto, cliente, quantidade } = request.body
    const nova = await app.pg.transact(async (banco) => {
      const baixa = await banco.query<{ centavos: number }>(
        'UPDATE produtos SET estoque = estoque - $2 WHERE id = $1 AND estoque >= $2 RETURNING centavos',
        [produto, quantidade],
      )
      if (!baixa.rows[0]) throw app.httpErrors.conflict('Não há estoque para esse pedido')
      const { rows } = await banco.query<{ id: number; total: number }>(
        'INSERT INTO encomendas (produto_id, cliente, quantidade, total) VALUES ($1, $2, $3, $4) RETURNING id, total',
        [produto, cliente, quantidade, baixa.rows[0].centavos * quantidade],
      )
      return rows[0]
    })
    return reply.code(201).send(nova)
  })

  app.get('/', { onRequest: app.soEquipe, schema: { tags: ['Encomendas'] } }, async () => {
    const { rows } = await app.pg.query(
      'SELECT id, cliente, quantidade, total FROM encomendas ORDER BY id DESC LIMIT 50',
    )
    return rows
  })
}

export default encomendas
```

O cliente não manda preço. Se mandasse, alguém compraria um bolo por um centavo.

## Montar e ligar

```ts app.ts
import helmet from '@fastify/helmet'
import postgres from '@fastify/postgres'
import sensible from '@fastify/sensible'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify'
import config from './plugins/config.ts'
import equipe from './plugins/equipe.ts'
import encomendas from './rotas/encomendas.ts'
import produtos from './rotas/produtos.ts'

export async function criarApp(opcoes: FastifyServerOptions = {}) {
  const app = Fastify({ handlerTimeout: 10_000, ...opcoes })

  app.setErrorHandler((erro: FastifyError, request, reply) => {
    const status = erro.statusCode ?? 500
    if (status >= 500) request.log.error(erro)
    return reply.code(status).send({ erro: status >= 500 ? 'Erro interno' : erro.message })
  })

  await app.register(config)
  await app.register(sensible)
  await app.register(equipe)
  await app.register(helmet)
  await app.register(postgres, { connectionString: app.config.DATABASE_URL, connectionTimeoutMillis: 3000 })
  await app.register(swagger, { openapi: { info: { title: 'Padaria', version: '1.0.0' } } })
  await app.register(swaggerUi, { routePrefix: '/docs', staticCSP: true })

  app.get('/vivo', { schema: { hide: true } }, async () => ({ ok: true }))
  app.register(produtos, { prefix: '/produtos' })
  app.register(encomendas, { prefix: '/encomendas' })
  return app
}
```

```ts servidor.ts
import closeWithGrace from 'close-with-grace'
import { criarApp } from './app.ts'

const app = await criarApp({ logger: true })
closeWithGrace({ delay: 10_000 }, async ({ err }) => {
  if (err) app.log.error(err)
  await app.close()
})
await app.listen({ port: app.config.PORT, host: app.config.HOST })
```

## Experimentar

Ponha `DATABASE_URL` e `CHAVE_DA_EQUIPE` no `.env`, crie as tabelas e ligue:

```bash
psql "$DATABASE_URL" -f tabelas.sql
node --env-file=.env servidor.ts
```

```bash
curl -H "x-chave: $CHAVE_DA_EQUIPE" --json '{"nome":"Sonho","centavos":650,"estoque":10}' http://localhost:3000/produtos
curl --json '{"produto":1,"cliente":"Ana","quantidade":4}' http://localhost:3000/encomendas
curl --json '{"produto":1,"cliente":"Bia","quantidade":7}' http://localhost:3000/encomendas
curl http://localhost:3000/produtos
curl http://localhost:3000/encomendas
curl -H "x-chave: $CHAVE_DA_EQUIPE" http://localhost:3000/encomendas
```

```json
{"id":1,"nome":"Sonho","centavos":650,"estoque":10}
{"id":1,"total":2600}
{"erro":"Não há estoque para esse pedido"}
[{"id":1,"nome":"Sonho","centavos":650,"estoque":6}]
{"erro":"Só para a equipe"}
[{"id":1,"cliente":"Ana","quantidade":4,"total":2600}]
```

A Ana levou quatro, e restaram seis. A Bia pediu sete, e a transação recusou. A lista de encomendas só abriu com a chave. A documentação está em `http://localhost:3000/docs`.

> [!sim] Para continuar
>
> Um cancelamento que devolve o estoque, um [limite de pedidos](/conceitos/limite-de-requisicoes-no-fastify) nas encomendas, a foto do produto com [upload](/conceitos/upload-no-fastify) e um [aviso ao vivo](/conceitos/sse-no-fastify) quando a encomenda sair do forno.

> [!atencao] Próximo passo
>
> Falta provar que funciona e pôr no ar. É a [segunda parte](/conceitos/projeto-api-da-padaria-testes-e-deploy).
