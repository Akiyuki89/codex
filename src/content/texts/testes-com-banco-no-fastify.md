> [!definicao]
>
> Trocar o banco por um objeto de mentira é rápido, mas não descobre uma vírgula errada no SQL nem um `UNIQUE` que faltou. Para as rotas que falam com o banco, teste com um **banco de verdade**, criado só para o teste e limpo antes de cada um.

> [!analogia] O quadro-negro
>
> Antes de cada aula, o professor **apaga o quadro**. Se sobrasse a conta da turma anterior, alguém copiaria um número errado sem saber de onde veio. O quadro é real, o giz é real. Só o conteúdo começa do zero, sempre.

```animacao
quadro-negro-fastify
```

## O app recebe o banco

```sql tabelas.sql
CREATE TABLE produtos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL UNIQUE,
  centavos integer NOT NULL CHECK (centavos > 0)
);
```

```ts app.ts
import Fastify from 'fastify'

export type Banco = {
  query(sql: string, valores?: unknown[]): Promise<{ rows: any[] }>
}

export function criarApp(banco: Banco) {
  const app = Fastify()

  app.post<{ Body: { nome: string; centavos: number } }>('/produtos', async (request, reply) => {
    const { nome, centavos } = request.body
    try {
      const { rows } = await banco.query(
        'INSERT INTO produtos (nome, centavos) VALUES ($1, $2) RETURNING *', [nome, centavos],
      )
      return reply.code(201).send(rows[0])
    } catch (erro) {
      if ((erro as { code?: string }).code !== '23505') throw erro
      return reply.code(409).send({ erro: 'Já existe' })
    }
  })

  app.get('/produtos', async () => (await banco.query('SELECT nome, centavos FROM produtos ORDER BY nome')).rows)
  return app
}
```

O tipo `Banco` pede só um método, `query`. O `Pool` do pacote `pg` tem esse método, e o PGlite também. Em produção:

```ts servidor.ts
import { Pool } from 'pg'
import { criarApp } from './app.ts'

const banco = new Pool({ connectionString: process.env.DATABASE_URL })
const app = criarApp(banco)
app.addHook('onClose', () => banco.end())
await app.listen({ port: 3000 })
```

## O banco do teste

```bash
npm install -D @electric-sql/pglite
```

```ts app.test.ts
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, beforeEach, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { criarApp } from './app.ts'

const banco = new PGlite()
const app = criarApp(banco)

before(async () => { await banco.exec(await readFile('tabelas.sql', 'utf8')) })
beforeEach(async () => { await banco.exec('TRUNCATE produtos RESTART IDENTITY') })
after(async () => { await app.close(); await banco.close() })

const criar = (nome: string, centavos = 650) =>
  app.inject({ method: 'POST', url: '/produtos', payload: { nome, centavos } })

test('grava e devolve com o id', async () => {
  const resposta = await criar('Sonho')
  assert.equal(resposta.statusCode, 201)
  assert.deepEqual(resposta.json(), { id: 1, nome: 'Sonho', centavos: 650 })
})

test('não aceita nome repetido', async () => {
  await criar('Sonho')
  assert.equal((await criar('Sonho')).statusCode, 409)
})

test('lista em ordem alfabética', async () => {
  await criar('Sonho')
  await criar('Broa')
  const nomes = (await app.inject('/produtos')).json().map((p: { nome: string }) => p.nome)
  assert.deepEqual(nomes, ['Broa', 'Sonho'])
})
```

```bash
node --test
```

```text
✔ grava e devolve com o id
✔ não aceita nome repetido
✔ lista em ordem alfabética
ℹ tests 3
ℹ pass 3
ℹ fail 0
```

O segundo teste só existe porque o banco é de verdade: quem recusou o nome repetido foi o `UNIQUE`. E o `TRUNCATE … RESTART IDENTITY` apaga o quadro e volta a contagem para 1, para o `id: 1` do primeiro teste valer sempre.

O `tabelas.sql` é o mesmo que cria o banco de produção. Se você usa [migrações](/conceitos/drizzle-no-fastify), rode as migrações no `before`: elas são testadas de brinde.

## Quatro jeitos de ter um banco no teste

| Jeito | A favor | Contra |
| --- | --- | --- |
| Objeto de mentira | Instantâneo | Não testa o SQL |
| PGlite | PostgreSQL real, sem instalar | Uma consulta por vez, e nem toda extensão |
| PostgreSQL no Docker | Igual ao de produção | Precisa do Docker e leva segundos |
| Banco de desenvolvimento | Já está lá | Um teste apaga os dados de alguém |

O último é uma armadilha. O pacote **Testcontainers** cuida do terceiro: sobe um contêiner para o teste e o joga fora no fim.

> [!nao] Dois arquivos, um banco
>
> O `node --test` roda os **arquivos em paralelo**. Se dois usam o mesmo banco, um apaga o que o outro acabou de gravar, e a falha aparece dia sim, dia não. Aqui cada arquivo cria o seu PGlite. Com um servidor só, dê um banco a cada arquivo.

> [!sim] Desfazer em vez de apagar
>
> Abrir uma transação antes de cada teste e dar `ROLLBACK` no fim também limpa, e mais depressa. O preço: o código testado não pode depender do próprio `COMMIT`, e tudo precisa usar a mesma conexão.

> [!atencao] Poucos e certeiros
>
> Teste as [regras](/conceitos/camadas-no-fastify) sem banco, que são muitas e rápidas. Guarde os testes com banco para o que só ele sabe: consultas, restrições e transações.
