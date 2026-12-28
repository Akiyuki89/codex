> [!definicao]
>
> Esta é a segunda parte do [projeto da pousada](/conceitos/projeto-reservas-da-pousada-com-adonis). A API funciona na sua máquina. Agora ela ganha **testes**, que guardam as regras, e um caminho para a **produção**.

> [!analogia] O ensaio com a casa vazia
>
> Antes da estreia, a pousada convida amigos. Dois deles pedem o mesmo quarto **de propósito**, um tenta abrir a porta do outro. Se algo falhar, falha entre amigos. Depois disso, a porta abre para a rua.

## 1. A receita do quarto

```ts database/factories/quarto_factory.ts
import factory from '@adonisjs/lucid/factories'
import Quarto from '#models/quarto'

export const QuartoFactory = factory
  .define(Quarto, ({ faker }) => ({
    nome: faker.string.alpha(12),
    diariaCentavos: 20_000,
  }))
  .build()
```

## 2. As regras, em forma de teste

```ts tests/functional/reservas.spec.ts
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { QuartoFactory } from '#database/factories/quarto_factory'
import Reserva from '#models/reserva'
import User from '#models/user'

const pessoa = (nome: string) =>
  User.create({ fullName: nome, email: `${nome}@pousada.test`, password: 'so-para-treino' })

const maio = { entrada: '2030-05-10', saida: '2030-05-12' }

test.group('Reservas', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('cobra as noites pela diária do banco', async ({ client }) => {
    const quarto = await QuartoFactory.create()
    const resposta = await client
      .post('/reservas')
      .withGuard('api')
      .loginAs(await pessoa('bia'))
      .json({ quartoId: quarto.id, ...maio, totalCentavos: 1 })

    resposta.assertStatus(201)
    resposta.assertBodyContains({ totalCentavos: 40_000 })
  })

  test('dois pedidos juntos: só um ganha', async ({ client, assert, db }) => {
    const quarto = await QuartoFactory.create()
    const [bia, caio] = [await pessoa('bia'), await pessoa('caio')]
    const pedir = (user: User) =>
      client
        .post('/reservas')
        .withGuard('api')
        .loginAs(user)
        .json({ quartoId: quarto.id, ...maio })

    const respostas = await Promise.all([pedir(bia), pedir(caio)])

    assert.sameMembers(respostas.map((r) => r.status()), [201, 409])
    await db.assertCount('reservas', 1)
  })

  test('entrar no dia em que o outro sai pode', async ({ client }) => {
    const quarto = await QuartoFactory.create()
    const bia = await pessoa('bia')
    for (const periodo of [maio, { entrada: '2030-05-12', saida: '2030-05-13' }]) {
      const resposta = await client
        .post('/reservas')
        .withGuard('api')
        .loginAs(bia)
        .json({ quartoId: quarto.id, ...periodo })
      resposta.assertStatus(201)
    }
  })

  test('ninguém cancela a reserva do outro', async ({ client, db }) => {
    const quarto = await QuartoFactory.create()
    await client
      .post('/reservas')
      .withGuard('api')
      .loginAs(await pessoa('bia'))
      .json({ quartoId: quarto.id, ...maio })
    const { id } = await Reserva.firstOrFail()

    const resposta = await client
      .delete(`/reservas/${id}`)
      .withGuard('api')
      .loginAs(await pessoa('caio'))

    resposta.assertStatus(404)
    await db.assertCount('reservas', 1)
  })
})
```

```bash
node ace test functional
```

```text Saída
functional / Reservas (tests/functional/reservas.spec.ts)
  ✔ cobra as noites pela diária do banco (52.66ms)
  ✔ dois pedidos juntos: só um ganha (25.96ms)
  ✔ entrar no dia em que o outro sai pode (16.77ms)
  ✔ ninguém cancela a reserva do outro (19.77ms)
 PASSED
Tests  4 passed (4)
```

O segundo teste usa `truncate`, e não a transação global. Os dois pedidos precisam abrir as **próprias** transações, como na vida real.

> [!nao] Este teste no SQLite prova pouco
>
> No SQLite, as transações entram em fila de qualquer jeito. Tirar o `forUpdate` não faria o teste falhar. Se a produção é PostgreSQL, rode-o no PostgreSQL. É para isso que serve o próximo passo.

## 3. A cada envio

```yaml .github/workflows/testes.yml
name: testes
on: [push, pull_request]
jobs:
  testes:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:18
        env:
          POSTGRES_PASSWORD: so-para-o-teste
        ports: ['5432:5432']
        options: --health-cmd pg_isready --health-interval 5s --health-retries 10
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: cp .env.example .env
      - run: node ace generate:key
      - run: npm run typecheck
      - run: node ace test
```

O banco nasce e morre com o teste. Para usá-lo, troque a conexão em `config/database.ts` para `pg`, instale o pacote `pg` e ponha o endereço no `.env.test`. Deixe a senha de verdade fora do arquivo.

## 4. Publicar

```bash
npm run typecheck
node ace build
```

```text Saída
[ success ] build completed
```

Daí em diante, vale o que está em [deploy](/conceitos/deploy-do-adonis): levar a pasta `build`, rodar `npm ci --omit=dev`, migrar com `--force` e ligar com `node bin/server.js`.

## 5. Antes de abrir a porta

| Confira | Onde |
| --- | --- |
| `NODE_ENV=production` e uma `APP_KEY` só daqui | [Configuração](/conceitos/configuracao-no-adonis) |
| O erro 500 não conta detalhes | [Erros](/conceitos/erros-no-adonis) |
| Limite de tentativas no login e no cadastro | [Limite](/conceitos/limite-de-requisicoes-no-adonis) |
| A lista de sites em `config/cors.ts` | [CORS](/conceitos/cors-no-adonis) |
| `/health/live` e `/health/ready` respondem | [Health checks](/conceitos/health-checks-no-adonis) |
| Cópia do banco, e alguém já **testou restaurar** | Na hospedagem |

> [!sim] O primeiro dia
>
> Fique olhando os logs na primeira hora. Os erros que os testes não pegaram aparecem com o primeiro cliente de verdade.

> [!atencao] Cada defeito vira um teste
>
> Alguém reservou para ontem? Escreva o teste que repete o problema, veja falhar, conserte, veja passar. Em alguns meses, essa lista sabe mais sobre a pousada do que qualquer documento.
