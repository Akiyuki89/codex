> [!definicao]
>
> Testar com **banco de verdade** é deixar o SQL rodar, em vez de fingir a resposta. Um erro de digitação na consulta ou uma regra `UNIQUE` esquecida só aparecem assim. O segredo é começar **vazio** a cada teste.

> [!analogia] O quadro branco da sala
>
> Cada aula começa com o quadro **limpo**. Se a turma anterior deixou uma conta escrita, a próxima copia sem perceber e erra. Ninguém guarda nada importante ali: o quadro existe para ser **apagado**. E nenhum professor dá aula rabiscando o **diário oficial** da escola.

```animacao
quadro-branco-express
```

## O app recebe o banco

```ts src/app.ts
import express from 'express'
import type { Pool } from 'pg'

type Banco = Pick<Pool, 'query'>

export function criarApp(banco: Banco) {
  const app = express()
  app.use(express.json())

  app.post('/leitores', async (req, res) => {
    const { rows } = await banco.query(
      `INSERT INTO leitores (nome, email) VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, nome`,
      [req.body.nome, req.body.email],
    )
    if (rows.length === 0) {
      res.status(409).json({ erro: 'E-mail já cadastrado' })
      return
    }
    res.status(201).json(rows[0])
  })

  return app
}
```

Em produção, `criarApp(pool)`. No teste, um banco **só dele**. É a [injeção de dependência](/conceitos/dependencias-no-express) trabalhando a seu favor.

## Um PostgreSQL dentro do Node

O **PGlite** é o PostgreSQL compilado para rodar no próprio Node, na memória:

```bash
npm install --save-dev @electric-sql/pglite
```

```ts apoio/banco.ts
import { PGlite } from '@electric-sql/pglite'
import type { Pool } from 'pg'

export async function bancoDeTeste() {
  const pglite = await PGlite.create()
  await pglite.exec(`
    CREATE TABLE leitores (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE
    )
  `) // no projeto real, rode as suas migrações aqui

  return {
    banco: pglite as unknown as Pick<Pool, 'query'>,
    limpar: () => pglite.exec('TRUNCATE leitores RESTART IDENTITY CASCADE'),
    fechar: () => pglite.close(),
  }
}
```

```ts test/leitores.test.ts
import assert from 'node:assert/strict'
import { after, beforeEach, it } from 'node:test'
import request from 'supertest'
import { criarApp } from '../src/app.ts'
import { bancoDeTeste } from '../apoio/banco.ts'

const { banco, limpar, fechar } = await bancoDeTeste()
const app = criarApp(banco)

beforeEach(limpar)
after(fechar)

// valores padrão: cada teste escreve só o que importa para ele
const leitor = (mudancas = {}) => ({ nome: 'Ana', email: 'ana@example.com', ...mudancas })

it('cadastra um leitor', async () => {
  const resposta = await request(app).post('/leitores').send(leitor()).expect(201)
  assert.deepEqual(resposta.body, { id: 1, nome: 'Ana' })
})

it('recusa um e-mail repetido', async () => {
  await request(app).post('/leitores').send(leitor()).expect(201)
  await request(app).post('/leitores').send(leitor({ nome: 'Outra' })).expect(409)
})
```

```bash
node --test
```

```text Resposta resumida
✔ cadastra um leitor
✔ recusa um e-mail repetido
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
```

O `RESTART IDENTITY` zera também o contador, então o `id` esperado é sempre 1. O `banco.ts` fica em outra pasta porque o Node tenta rodar como teste tudo o que há em `test`.

## Qual banco usar?

| Opção | Parecido com a produção | Rapidez |
| --- | --- | --- |
| Banco de mentira (*mock*) | Pouco. O SQL nem roda | Muita |
| SQLite no lugar do PostgreSQL | Mais ou menos. As regras são outras | Muita |
| **PGlite** | Bastante, com uma conexão só | Boa |
| [Testcontainers](/conceitos/testcontainers) | Igual, na mesma versão | Menor |

O PGlite cobre quase tudo. Para testar **dois pedidos disputando** a mesma linha, ou uma extensão específica, use um PostgreSQL inteiro. Se o seu projeto usa SQLite, `new DatabaseSync(':memory:')` por teste já resolve.

## Limpar: três jeitos

- **`TRUNCATE` antes de cada teste.** Simples, e é o do exemplo.
- **Uma transação por teste**, com `ROLLBACK` no fim. Rápido, mas atrapalha se o seu código abre as próprias [transações](/conceitos/transacoes-no-express).
- **Um banco por arquivo de teste.** Necessário quando os arquivos rodam ao mesmo tempo, e o `node --test` faz isso.

Limpe **antes**, e não depois. Se um teste quebra no meio, a limpeza do fim pode não rodar, e você ainda consegue olhar o que ficou.

> [!nao] O teste que apagou a produção
>
> Um `TRUNCATE` com a `DATABASE_URL` errada não pede confirmação. Use outra variável, como `TEST_DATABASE_URL`, e recuse nomes de banco que não terminem em `_test`.

> [!atencao] Teste a regra do banco também
>
> O teste do e-mail repetido prova que o `UNIQUE` **existe**. Se alguém o apagar em uma migração, você descobre aqui, e não com dois cadastros iguais.
