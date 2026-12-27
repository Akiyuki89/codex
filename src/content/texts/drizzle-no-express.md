> [!definicao]
>
> O **Drizzle** é uma biblioteca em que você descreve as tabelas **em TypeScript** e escreve consultas parecidas com SQL. Uma **migração** é um arquivo que leva o banco de uma versão para a próxima, guardado junto do código.

> [!analogia] A planta da reforma
>
> Ninguém quebra parede e depois avisa o engenheiro. A mudança entra na **planta**, ganha **número e data**, e a obra segue a planta. Quem chega depois refaz o prédio inteiro seguindo as folhas **na ordem**. As migrações são essas folhas.

```animacao
planta-da-reforma-express
```

## Descrever as tabelas

```bash
npm install drizzle-orm pg
npm install --save-dev drizzle-kit
```

```ts src/esquema.ts
import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const autores = pgTable('autores', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  nome: text().notNull(),
})

export const livros = pgTable('livros', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  titulo: text().notNull(),
  ano: integer(),
  autorId: integer('autor_id').notNull().references(() => autores.id),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
})

export type Livro = typeof livros.$inferSelect
export type NovoLivro = typeof livros.$inferInsert
```

As duas últimas linhas dão os tipos de graça: `Livro` é o que sai do banco, e `NovoLivro` é o que entra, já sem exigir o `id`.

## Gerar a migração

```ts drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/esquema.ts',
  out: './migracoes',
})
```

```bash
npx drizzle-kit generate --name criar-livros
```

Ele compara o esquema com a última migração e escreve **o SQL que falta**:

```sql Trecho de migracoes/0000_criar-livros.sql
CREATE TABLE "livros" (
  "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "livros_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
  "titulo" text NOT NULL,
  "ano" integer,
  "autor_id" integer NOT NULL,
  "criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
```

Leia esse arquivo antes de seguir. Ele vai para o Git, e ninguém o edita depois de aplicado.

## Aplicar

```ts src/banco.ts
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as esquema from './esquema.ts'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
export const db = drizzle({ client: pool, schema: esquema })
```

```ts src/migrar.ts
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { db, pool } from './banco.ts'

await migrate(db, { migrationsFolder: './migracoes' })
await pool.end()
console.log('Banco em dia')
```

```bash
node --env-file=.env src/migrar.ts
```

```text Resposta
Banco em dia
```

O Drizzle anota no próprio banco o que já aplicou. Rodar de novo **não repete** nada.

## Consultar

As funções `eq`, `ilike` e `desc` vêm de `drizzle-orm`:

```ts src/app.ts
app.post('/livros', async (req, res) => {
  const { titulo, ano, autor } = req.body // valide antes
  const [novoAutor] = await db.insert(autores).values({ nome: autor }).returning()
  const [livro] = await db
    .insert(livros)
    .values({ titulo, ano, autorId: novoAutor!.id })
    .returning({ id: livros.id, titulo: livros.titulo })
  res.status(201).json(livro)
})

app.get('/livros', async (req, res) => {
  const lista = await db
    .select({ id: livros.id, titulo: livros.titulo, autor: autores.nome })
    .from(livros)
    .innerJoin(autores, eq(livros.autorId, autores.id))
    .where(ilike(livros.titulo, `%${String(req.query.titulo ?? '')}%`))
    .orderBy(desc(livros.criadoEm))
    .limit(20)
  res.json(lista)
})
```

```bash
curl http://localhost:3000/livros?titulo=vidas
```

```json Resposta
[{"id":1,"titulo":"Vidas Secas","autor":"Graciliano Ramos"}]
```

O `ilike` recebe o valor como **parâmetro**, mesmo escrito com crase. Trocou `livros.titulo` por `livros.titluo`? O editor reclama na hora. As duas gravações do `POST` deveriam andar juntas: isso é uma [transação](/conceitos/transacoes-no-express).

## Drizzle ou Prisma?

| | Drizzle | Prisma |
| --- | --- | --- |
| A consulta parece | SQL | Um objeto com opções |
| Precisa gerar arquivos | Só as migrações | Também o contrato que descreve o banco |
| Combina com quem | Conhece SQL | Prefere não escrever SQL |

Os dois são boas escolhas. O Prisma 8, a versão atual, mudou o esquema e os comandos: exemplos da 7 não servem nele. Há um uso no [NestJS](/conceitos/prisma-no-nestjs).

> [!nao] Migrar ao ligar cada cópia
>
> Três servidores ligando juntos tentam mudar o banco ao mesmo tempo. Rode a migração **uma vez**, como um passo do [deploy](/conceitos/deploy-do-express).

> [!atencao] Apagar uma coluna em dois tempos
>
> Durante o deploy, a versão antiga e a nova convivem. Primeiro publique o código que **não usa** a coluna. Depois, em outra migração, apague. Veja [migrações sem parada](/conceitos/migracoes-sem-parada).
