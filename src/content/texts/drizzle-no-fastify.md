> [!definicao]
>
> O **Drizzle** é uma biblioteca que deixa você escrever consultas em TypeScript em vez de texto. Você descreve cada tabela uma vez, e ele sabe o tipo de cada coluna. Um nome de coluna errado aparece **no editor**, e não em produção.

> [!analogia] O caixa eletrônico
>
> No caixa eletrônico você não escreve uma carta ao banco pedindo dinheiro. Você **escolhe em botões**, e a máquina monta o pedido certo. Não há botão para operação que não existe. E, com conta, você ainda pode falar com o gerente quando a máquina não basta: no Drizzle, o gerente é o SQL escrito à mão.

```animacao
caixa-eletronico-fastify
```

## A tabela em TypeScript

```bash
npm install drizzle-orm @fastify/postgres pg fastify-plugin
npm install -D drizzle-kit @types/pg
```

```ts banco/tabelas.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const produtos = pgTable('produtos', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  nome: text().notNull().unique(),
  centavos: integer().notNull(),
})
```

## A migração sai do código

Uma **migração** é um arquivo SQL com uma mudança do banco. Eles ficam numerados no git, e todo ambiente roda os mesmos, na mesma ordem.

```ts drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './banco/tabelas.ts',
  out: './banco/migracoes',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
})
```

```bash
npx drizzle-kit generate --name=produtos
```

O comando comparou as tabelas do código com as migrações que já existiam e escreveu a diferença:

```sql banco/migracoes/0000_produtos.sql
CREATE TABLE "produtos" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "produtos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nome" text NOT NULL,
	"centavos" integer NOT NULL,
	CONSTRAINT "produtos_nome_unique" UNIQUE("nome")
);
```

**Leia o arquivo antes de aplicar.** Se você renomeou uma coluna, a ferramenta pergunta se é a mesma. Uma resposta errada apaga dados.

## Drizzle dentro do Fastify

```ts plugins/banco.ts
import postgres from '@fastify/postgres'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance {
    db: NodePgDatabase
  }
}

export default fp(async (app) => {
  await app.register(postgres, { connectionString: process.env.DATABASE_URL })
  app.decorate('db', drizzle({ client: app.pg.pool }))
  await migrate(app.db, { migrationsFolder: 'banco/migracoes' })
}, { name: 'banco' })
```

O `@fastify/postgres` continua cuidando do pool e de fechá-lo. O Drizzle só monta as consultas por cima.

```ts servidor.ts
import { eq, ilike } from 'drizzle-orm'
import Fastify from 'fastify'
import { produtos } from './banco/tabelas.ts'
import banco from './plugins/banco.ts'

const app = Fastify()
app.register(banco)

app.get<{ Querystring: { busca?: string } }>('/produtos', async (request) =>
  app.db.select().from(produtos).where(ilike(produtos.nome, `%${request.query.busca ?? ''}%`)))

app.post<{ Body: typeof produtos.$inferInsert }>('/produtos', async (request, reply) => {
  const { nome, centavos } = request.body
  const [novo] = await app.db.insert(produtos).values({ nome, centavos }).returning()
  return reply.code(201).send(novo)
})

app.patch<{ Params: { id: number }; Body: { centavos: number } }>('/produtos/:id', async (request) => {
  const { centavos } = request.body
  const [novo] = await app.db.update(produtos).set({ centavos })
    .where(eq(produtos.id, request.params.id)).returning()
  return novo
})

await app.listen({ port: 3000 })
```

```bash
curl --json '{"nome":"Sonho","centavos":650}' http://localhost:3000/produtos
curl -X PATCH --json '{"centavos":700}' http://localhost:3000/produtos/1
curl 'http://localhost:3000/produtos?busca=SON'
```

```json
{"id":1,"nome":"Sonho","centavos":650}
{"id":1,"nome":"Sonho","centavos":700}
[{"id":1,"nome":"Sonho","centavos":700}]
```

A ordem é a do SQL: `select`, `from`, `where`. O `$inferInsert` é o tipo de um produto novo, tirado da tabela. As rotas acima estão **sem schema** para caber aqui. Tipo não confere dado de fora, então ponha o [schema](/conceitos/typebox-no-fastify) antes de publicar.

> [!nao] Um update sem where
>
> `db.update(produtos).set({ centavos: 1 })` muda **todas** as linhas, como no SQL. O TypeScript não reclama.

## Transação e erro

```ts
await app.db.transaction(async (tx) => {
  await tx.update(produtos).set({ centavos: 700 }).where(eq(produtos.id, 1))
  await tx.insert(historico).values({ produto: 1, centavos: 700 })
})
```

É o mesmo tudo ou nada da [página anterior](/conceitos/transacoes-no-fastify). Já o erro muda: o Drizzle embrulha o do banco. O código `23505` fica em `erro.cause.code`, e não em `erro.code`.

## E o Prisma?

| | Drizzle | Prisma |
| --- | --- | --- |
| A tabela é descrita em | TypeScript | Arquivo próprio, `.prisma` |
| A consulta parece | SQL | Objetos: `findMany({ where })` |
| Passo extra | Nenhum | Gerar o cliente com `prisma generate` |

Os dois entram do mesmo jeito: criar no plugin, `decorate`, fechar no `onClose`.

> [!sim] SQL à mão
>
> Quando o construtor não alcança, use `` app.db.execute(sql`SELECT …`) ``. O `sql` transforma cada `${valor}` em parâmetro, e por isso é seguro.

> [!atencao] Migrar na partida ou antes
>
> Rodar a migração no plugin é prático com um servidor só. Com vários subindo juntos, rode-a como **um passo do deploy**, antes de trocar a versão. Assim ela acontece uma vez, e uma falha não derruba o que está no ar.
