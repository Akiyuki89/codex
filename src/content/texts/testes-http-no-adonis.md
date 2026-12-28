> [!definicao]
>
> Um **teste HTTP** liga o seu servidor, envia um pedido e confere a resposta. Passa por tudo: rota, middleware, validação, controller e banco. Para uma API, é o que mais vale a pena.

> [!analogia] O cliente oculto
>
> A rede de lojas manda uma pessoa comum, que ninguém conhece. Ela entra, pergunta, compra e anota: foi bem atendida? O troco veio certo? Ela não olha o estoque nem a sala do gerente. O teste HTTP é esse cliente: só sabe o que qualquer um vê do balcão.

```animacao
cliente-oculto-adonisjs
```

## O que vamos testar

```ts start/routes.ts
import { middleware } from '#start/kernel'
import vine from '@vinejs/vine'
import Quarto from '#models/quarto'

const quartoValidator = vine.create({
  nome: vine.string().minLength(3),
  capacidade: vine.number().min(1),
  diariaCentavos: vine.number().positive(),
})

router
  .post('/quartos', async ({ request, auth, response }) => {
    if (auth.getUserOrFail().cargo !== 'gerente') return response.forbidden()
    const dados = await request.validateUsing(quartoValidator)
    return response.created(await Quarto.create(dados))
  })
  .as('quartos.store')
  .use(middleware.auth())
```

## O teste

```ts tests/functional/quartos.spec.ts
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'

const quarto = { nome: 'Cedro', capacidade: 2, diariaCentavos: 21_000 }

async function pessoa(cargo: 'gerente' | 'hospede') {
  const user = await User.create({
    fullName: 'Teste',
    email: `${cargo}@pousada.test`,
    password: 'so-para-treino',
  })
  return user.merge({ cargo }).save()
}

test.group('POST /quartos', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('a gerente cria um quarto', async ({ client }) => {
    const resposta = await client
      .visit('quartos.store')
      .withGuard('api')
      .loginAs(await pessoa('gerente'))
      .json(quarto)

    resposta.assertStatus(201)
    resposta.assertBodyContains({ nome: 'Cedro' })
  })

  test('quem não entrou recebe 401', async ({ client }) => {
    const resposta = await client.post('/quartos').json(quarto)
    resposta.assertStatus(401)
  })

  test('hóspede recebe 403', async ({ client }) => {
    const resposta = await client
      .post('/quartos')
      .withGuard('api')
      .loginAs(await pessoa('hospede'))
      .json(quarto)
    resposta.assertStatus(403)
  })

  test('nome curto é recusado', async ({ client }) => {
    const resposta = await client
      .post('/quartos')
      .withGuard('api')
      .loginAs(await pessoa('gerente'))
      .json({ ...quarto, nome: 'A' })

    resposta.assertStatus(422)
    resposta.assertBodyContains({ errors: [{ field: 'nome', rule: 'minLength' }] })
  })
})
```

```bash
node ace test functional
```

```text Saída
functional / POST /quartos (tests/functional/quartos.spec.ts)
  ✔ a gerente cria um quarto (35.71ms)
  ✔ quem não entrou recebe 401 (4.17ms)
  ✔ hóspede recebe 403 (7.01ms)
  ✔ nome curto é recusado (8.11ms)
 PASSED
Tests  4 passed (4)
```

Leia de novo os nomes dos testes. Eles contam a regra: **quem pode**, quem não pode e o que é recusado. Só o primeiro é o caminho feliz.

## As peças

| Peça | Para quê |
| --- | --- |
| `client.visit('nome')` | Chama pelo [nome da rota](/conceitos/rotas-nomeadas-no-adonis) e já sabe o verbo |
| `client.get`, `client.post`… | Chama pelo endereço |
| `.json()`, `.form()`, `.file()` | O que vai no pedido |
| `.loginAs(user)` | Entra como aquela pessoa |
| `.withSession({ ... })` | Já começa com dados na sessão |
| `assertBodyContains` | Confere **parte** do corpo |
| `assertBody` | Confere o corpo **inteiro** |

Prefira o `assertBodyContains`. Com o outro, um campo novo na resposta quebra testes que não têm nada com isso.

O `loginAs` pula a tela de login. Isso é bom: o login tem os testes dele, e os outros não precisam repetir.

## Páginas com formulário

Em um site com [Shield](/conceitos/shield-no-adonis), um `POST` sem o código do CSRF é barrado, também no teste. Ligue o plugin `shieldApiClient` no `tests/bootstrap.ts` e use `.withCsrfToken()`. Para telas em Inertia, há o `inertiaApiClient`, que confere a tela e os dados enviados a ela.

> [!nao] Testar o texto exato do erro
>
> `rule: 'minLength'` não muda. A frase muda quando alguém traduz ou melhora. Confira o que é contrato, e não o que é redação.

> [!sim] Algo estranho na resposta?
>
> `resposta.dump()` mostra tudo: status, cabeçalhos e corpo. Tire antes de guardar o teste.

> [!atencao] O teste conhece as suas rotas
>
> No kit de API, o `client.visit` completa os nomes das rotas, porque lê o mesmo [registro](/conceitos/cliente-tipado-do-adonis) do cliente tipado. Se você renomear uma rota, o TypeScript aponta os testes antigos.
