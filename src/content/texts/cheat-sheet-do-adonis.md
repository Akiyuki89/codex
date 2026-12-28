> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Se um item for novidade, siga o link do título.

## [Comandos do dia](/conceitos/ace-do-adonis)

| Comando | Faz |
| --- | --- |
| `npm create adonisjs@latest pousada` | Cria o projeto |
| `node ace serve --hmr` | Liga em desenvolvimento |
| `node ace list` | Mostra todos os comandos |
| `node ace list:routes` | Mostra todas as rotas |
| `node ace repl` | Conversa com a aplicação ligada |
| `node ace add @adonisjs/mail` | Instala **e** configura um pacote |
| `node ace env:add` | Cria a variável nos três lugares |
| `node ace generate:key` | Cria a `APP_KEY` |
| `node ace test` | Roda os testes |
| `node ace build` | Gera a pasta de produção |

## O que o `make:` cria

| Comando | Pasta |
| --- | --- |
| `make:controller Quarto --api` | `app/controllers` |
| `make:model Quarto --migration --factory` | `app/models` e `database` |
| `make:validator quarto` | `app/validators` |
| `make:middleware cargo --stack=named` | `app/middleware`, e registra no kernel |
| `make:policy quarto` | `app/policies` |
| `make:job`, `make:event`, `make:listener`, `make:mail` | `app/…` |
| `make:command`, `make:provider` | `commands`, `providers` |
| `make:test quartos --suite=functional` | `tests/functional` |

## [Rotas](/conceitos/rotas-no-adonis)

```ts app/controllers/quartos_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Quarto from '#models/quarto'
import { quartoValidator } from '#validators/quarto'

export default class QuartosController {
  async index({ request }: HttpContext) {
    return Quarto.query().orderBy('id').paginate(request.input('pagina', 1), 10)
  }

  async show({ params }: HttpContext) {
    return Quarto.findOrFail(params.id)
  }

  async store({ request, response }: HttpContext) {
    const dados = await request.validateUsing(quartoValidator)
    return response.created(await Quarto.create(dados))
  }
}
```

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'

export const quartoValidator = vine.create({
  nome: vine.string().minLength(3).maxLength(80),
  capacidade: vine.number().min(1).max(8),
  diariaCentavos: vine.number().positive().withoutDecimals(),
  descricao: vine.string().optional(),
})
```

```ts start/routes.ts
import { middleware } from '#start/kernel'

router.get('/ola/:nome?', ({ params }) => `Olá, ${params.nome ?? 'visitante'}`)

router
  .group(() => {
    router
      .resource('quartos', controllers.Quartos)
      .only(['index', 'show', 'store'])
      .where('id', router.matchers.number())
      .use('store', middleware.auth())
  })
  .prefix('/api')
  .as('api')
```

```bash
curl http://localhost:3333/ola
curl -o /dev/null -w '%{http_code}' http://localhost:3333/api/quartos/1
curl -o /dev/null -w '%{http_code}' http://localhost:3333/api/quartos/abc
curl -o /dev/null -w '%{http_code}' -X POST http://localhost:3333/api/quartos
```

```text Saída
Olá, visitante
200
404
401
```

## [Pedido](/conceitos/request-do-adonis) e [resposta](/conceitos/response-do-adonis)

| Quero | Escrevo |
| --- | --- |
| Um campo, do corpo ou da URL | `request.input('nome', 'padrão')` |
| Só alguns campos | `request.only(['nome', 'cidade'])` |
| Só a URL | `request.qs()` |
| Um cabeçalho | `request.header('user-agent')` |
| Um arquivo | `request.file('foto', { size: '2mb', extnames: ['jpg'] })` |
| O pedido **conferido** | `await request.validateUsing(validador)` |
| Responder JSON | `return { … }` |
| 201, 204, 403, 404 | `response.created(x)`, `.noContent()`, `.forbidden()`, `.notFound()` |
| Outro status | `response.status(202)` |
| Redirecionar | `response.redirect().toRoute('api.quartos.index')` |

## [Regras do VineJS](/conceitos/regras-do-vinejs)

| Tipo | Regras comuns |
| --- | --- |
| `vine.string()` | `.minLength(3)`, `.email()`, `.url()`, `.regex(/…/)`, `.confirmed()` |
| `vine.number()` | `.min(1)`, `.max(8)`, `.positive()`, `.withoutDecimals()` |
| `vine.date()` | `.afterOrEqual('today')`, `.afterField('entrada')` |
| `vine.enum(['a', 'b'])` | Só um da lista |
| `vine.array(vine.string())` | `.minLength(1)`, `.distinct()` |
| `vine.object({ … })` | Um grupo de campos |
| Em qualquer um | `.optional()`, `.nullable()`, `.transform((v) => …)` |

## Quem é, e o que pode

| Quero | Escrevo |
| --- | --- |
| Exigir login | `.use(middleware.auth())` |
| A pessoa logada | `auth.getUserOrFail()` |
| Conferir e-mail e senha | `await User.verifyCredentials(email, senha)` |
| Criar um [token](/conceitos/tokens-de-acesso-no-adonis) | `await User.accessTokens.create(user)` |
| Abrir uma [sessão](/conceitos/login-com-sessao-no-adonis) | `await auth.use('web').login(user)` |
| Exigir uma [permissão](/conceitos/bouncer-no-adonis) | `await bouncer.authorize(cancelarReserva, reserva)` |

## Serviços prontos

```ts rascunho.ts
import hash from '@adonisjs/core/services/hash'
import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'
import app from '@adonisjs/core/services/app'
import cache from '@adonisjs/cache/services/main'
import env from '#start/env'

const guardada = await hash.make('so-para-treino')
console.log(await hash.verify(guardada, 'so-para-treino'))

console.log(encryption.decrypt(encryption.encrypt('RG 12.345.678-9')))

const total = await cache.getOrSet({ key: 'total', ttl: '10m', factory: () => 4 })
console.log(total, app.inProduction, env.get('NODE_ENV'))

logger.info({ quarto: 1 }, 'reserva criada')
```

```text Saída
true
RG 12.345.678-9
4 false development
```

## [Testes](/conceitos/testes-no-adonis)

```ts tests/functional/quartos.spec.ts
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

test.group('Quartos', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('sem login, não cria', async ({ client }) => {
    const resposta = await client.post('/api/quartos').json({ nome: 'Cedro' })
    resposta.assertStatus(401)
  })

  test('quarto que não existe', async ({ client }) => {
    const resposta = await client.get('/api/quartos/999')
    resposta.assertStatus(404)
  })
})
```

```bash
node ace test functional --files=quartos
```

```text Saída
  ✔ sem login, não cria (25.47ms)
  ✔ quarto que não existe (24.79ms)
 PASSED
Tests  2 passed (2)
```

> [!atencao] Quando travar
>
> Rode `node ace list:routes` para ver se a rota existe, e `npm run typecheck` para ver se o código fecha. Se ainda assim não andar, a página de [erros comuns](/conceitos/erros-comuns-no-adonis) tem as mensagens mais vistas.
