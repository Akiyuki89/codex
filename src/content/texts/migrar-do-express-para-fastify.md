> [!definicao]
>
> Migrar do [Express](/tecnologias/express) para o Fastify é, na maior parte, trocar **formas de escrever**. As ideias são parecidas: rotas, pedido, resposta, funções no meio do caminho. Dá para fazer aos poucos, com os dois rodando juntos.

> [!analogia] A reforma com a família dentro
>
> Quem reforma morando na casa não derruba tudo. Faz a cozinha nova, muda o fogão, e só então quebra a antiga. Por uns meses há **duas cozinhas**, e o jantar sai todo dia. É mais lento do que derrubar tudo e mais seguro do que ficar sem casa.

```animacao
reforma-morando-na-casa-fastify
```

## O dicionário

| Express | Fastify |
| --- | --- |
| `express()` | `Fastify()` |
| `app.listen(3000)` | `app.listen({ port: 3000 })` |
| `(req, res) => res.json(x)` | `async (request, reply) => x` |
| `res.status(201).json(x)` | `reply.code(201).send(x)` |
| `res.set('x', '1')` | `reply.header('x', '1')` |
| `res.redirect(301, '/novo')` | `reply.redirect('/novo', 301)` |
| `app.use(express.json())` | Já vem ligado |
| `app.use(middleware)` | `addHook` ou um [plugin](/conceitos/plugins-do-fastify) |
| `express.Router()` com `app.use('/api', router)` | `register(rotas, { prefix: '/api' })` |
| `app.use((err, req, res, next) => …)` | `setErrorHandler` |
| `req.usuario = …` direto | `decorateRequest` antes |
| `express-validator` ou Zod na mão | Schema na rota |

E os pacotes: `cors`, `helmet`, `cookie-parser`, `express-session`, `express-rate-limit`, `multer` e `compression` têm o seu par oficial em `@fastify/…`.

## Os dois juntos

O app antigo, sem mudar uma linha:

```ts antigo.ts
import express from 'express'

export const antigo = express()
antigo.use(express.json())
antigo.get('/clientes', (_req, res) => { res.json({ de: 'express', clientes: ['Ana'] }) })
antigo.post('/clientes', (req, res) => { res.status(201).json({ de: 'express', criado: req.body }) })
antigo.get('/produtos', (_req, res) => { res.json({ de: 'express' }) })
```

O novo recebe todos os pedidos. O que já foi migrado, ele responde. O resto cai no antigo:

```ts servidor.ts
import expressPlugin from '@fastify/express'
import Fastify from 'fastify'
import { antigo } from './antigo.ts'

const app = Fastify()

app.register(async (novas) => {
  novas.get('/produtos', async () => ({ de: 'fastify', produtos: ['Sonho'] }))
})

app.register(async (velhas) => {
  await velhas.register(expressPlugin)
  velhas.use('/', antigo)
  velhas.setNotFoundHandler(async (_request, reply) => reply.code(404).send({ erro: 'Não encontrado' }))
}, { prefix: '/' })

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/clientes
curl --json '{"nome":"Bia"}' http://localhost:3000/clientes
curl http://localhost:3000/nada
```

```json
{"de":"fastify","produtos":["Sonho"]}
{"de":"express","clientes":["Ana"]}
{"de":"express","criado":{"nome":"Bia"}}
{"erro":"Não encontrado"}
```

O `/produtos` existe nos dois, e quem atendeu foi o Fastify. A cada semana, mova um grupo de rotas do `antigo.ts` para um plugin. Quando o arquivo esvaziar, desinstale o `express` e o `@fastify/express`.

## Três diferenças que mordem

**A ordem.** No Express, um middleware vale para o que vem **abaixo** dele no arquivo. No Fastify, um hook vale para o **plugin inteiro** onde foi criado, e para os de dentro. Não procure a linha certa, e sim o [contexto](/conceitos/encapsulamento-no-fastify) certo.

**O fim.** No Express, esquecer o `res.json` deixa o pedido pendurado. No Fastify, uma função `async` que não devolve nada responde 200 com o corpo **vazio**. É mais discreto e mais difícil de notar.

**Quem responde.** Não misture `return` de um valor com `reply.send`. Escolha [um dos dois](/conceitos/async-ou-reply-send).

> [!nao] Um middleware solto
>
> Para usar só um middleware antigo, sem o Express inteiro, há o **@fastify/middie**, que traz o `app.use`. Ele roda no `onRequest`, antes de o corpo ser lido, e recebe os objetos crus do Node. Trate como remendo.

> [!sim] Comece pelos testes
>
> Antes de mover uma rota, escreva um teste que confira status e corpo dela. Rode contra a versão antiga e depois contra a nova. O que passou nas duas está migrado.

> [!atencao] E se está tudo bem no Express?
>
> Então talvez não haja o que migrar. O Express 5 é mantido e trata erros de funções `async`. Migre por um motivo que você saiba dizer: validação junto da rota, resposta filtrada, plugins isolados. "É mais rápido" só vale se você [mediu](/conceitos/desempenho-no-fastify).
