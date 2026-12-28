> [!definicao]
>
> Um teste que grava no banco precisa de duas coisas: um **banco separado** e um jeito de **limpar** depois. O Adonis traz as duas prontas, no serviço `testUtils`.

> [!analogia] A caixa de areia
>
> Uma criança por vez. Quando ela sai, alguém **alisa a areia**. A próxima não encontra buracos nem meio castelo. Se ninguém alisar, a segunda tropeça no que a primeira deixou, e a culpa parece ser dela.

```animacao
caixa-de-areia-adonisjs
```

## O banco dos testes

O `.env.test` do kit já traz outro nome de banco. Antes de tudo, o `tests/bootstrap.ts` cria as tabelas:

```ts tests/bootstrap.ts (trecho)
export const runnerHooks: Required<Pick<Config, 'setup' | 'teardown'>> = {
  setup: [() => testUtils.db().migrate()],
  teardown: [],
}
```

## Alisar a areia

| Jeito | Como funciona | Quando |
| --- | --- | --- |
| `wrapInGlobalTransaction()` | Abre uma [transação](/conceitos/transacoes-no-lucid) e desfaz no fim | O padrão: é o mais rápido |
| `truncate()` | Esvazia as tabelas | Testes de navegador, ou quando outro processo lê o banco |

```ts app/services/quartos.ts
import Quarto from '#models/quarto'

export const quartosLivres = (pessoas: number) =>
  Quarto.query().where('ativo', true).where('capacidade', '>=', pessoas).orderBy('nome')

export const aposentar = (id: number) =>
  Quarto.query().where('id', id).update({ ativo: false })
```

```ts tests/functional/quartos_livres.spec.ts
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { QuartoFactory } from '#database/factories/quarto_factory'
import { aposentar, quartosLivres } from '#services/quartos'

test.group('Quartos livres', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('só os ativos em que cabe todo mundo', async ({ assert }) => {
    await QuartoFactory.merge([
      { nome: 'Grande', capacidade: 4 },
      { nome: 'Pequeno', capacidade: 1 },
      { nome: 'Fechado', capacidade: 4, ativo: false },
    ]).createMany(3)

    const livres = await quartosLivres(3)
    assert.deepEqual(livres.map((q) => q.nome), ['Grande'])
  })

  test('aposentar tira da lista, sem apagar', async ({ db }) => {
    const quarto = await QuartoFactory.create()
    await aposentar(quarto.id)

    await db.assertHas('quartos', { id: quarto.id, ativo: false })
    await db.assertCount('quartos', 1)
  })
})
```

```bash
node ace test functional
```

```text Saída
functional / Quartos livres (tests/functional/quartos_livres.spec.ts)
  ✔ só os ativos em que cabe todo mundo (10.23ms)
  ✔ aposentar tira da lista, sem apagar (2.07ms)
 PASSED
Tests  2 passed (2)
```

O segundo teste contou **1** quarto na tabela. Os três do primeiro já tinham sumido: a areia foi alisada.

A [factory](/conceitos/factories-e-seeders-no-adonis) preenche o que não importa. No teste, escreva só o que **explica** o caso: a capacidade e se está ativo.

## Conferir a tabela

O `db` vem do plugin `dbAssertions`, que os kits já ligam:

- `assertHas(tabela, dados)`: existe uma linha assim.
- `assertMissing(tabela, dados)`: não existe nenhuma.
- `assertCount(tabela, n)`: são exatamente `n`.

Use quando a resposta não conta tudo. Um `DELETE` pode responder 204 e não ter apagado nada.

## Quantas consultas?

O [N+1](/conceitos/preload-no-lucid) não aparece no resultado, só na lentidão. Um teste pode contar as consultas, com o evento `db:query`, e falhar se passar de três. Vale para as telas mais usadas.

> [!nao] SQLite no teste, PostgreSQL na produção
>
> É tentador, porque é rápido. Mas os dois discordam em datas, maiúsculas, tipos e travas. O teste passa e a produção quebra. Se a produção usa PostgreSQL, teste nele, com um banco à parte.

> [!nao] Contar com o id 1
>
> A transação desfaz as linhas, mas em alguns bancos o contador **não volta**. O próximo quarto pode ser o 57. Use `quarto.id`, e nunca um número escrito à mão.

> [!sim] Sem seeder no teste
>
> Dados fixos para todos criam dependência: alguém muda o seeder e vinte testes caem. Cada teste cria os seus.

> [!atencao] Transação e outro processo não combinam
>
> O que está em uma transação aberta só é visto por aquela conexão. Se o teste abre um navegador ou um worker **em outro processo**, ele não enxerga os dados. Nesses, use o `truncate`.
