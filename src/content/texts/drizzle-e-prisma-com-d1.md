> [!definicao]
>
> Um **ORM** é uma biblioteca que conversa com o banco **no jeito da sua linguagem**. Em vez de escrever `SELECT` num texto, você chama funções, e o editor completa os nomes das colunas. Os dois mais usados com o D1 são o **Drizzle** e o **Prisma**.

> [!analogia] O molde de costura
>
> Dá para cortar o pano a olho, e quem tem prática faz bem. O molde marca onde vai a manga e **não deixa** cortar uma peça que não existe. Ainda é costura: quem não sabe o que é uma manga vai errar com molde e tudo.

```animacao
molde-de-costura-cloudflare
```

## O mesmo pedido, com Drizzle

Primeiro, o desenho das tabelas, em código:

```js esquema.js
import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const autores = sqliteTable("autores", {
  id: integer("id").primaryKey(),
  nome: text("nome").notNull(),
});
export const livros = sqliteTable("livros", {
  id: integer("id").primaryKey(),
  titulo: text("titulo").notNull(),
  autorId: integer("autor_id").notNull().references(() => autores.id),
});
```

```js index.js
import { drizzle } from "drizzle-orm/d1";
import { asc, eq } from "drizzle-orm";
import { autores, livros } from "./esquema.js";

export default {
  async fetch(request, env) {
    const db = drizzle(env.BANCO);
    const nome = new URL(request.url).searchParams.get("autor");

    const consulta = db
      .select({ titulo: livros.titulo, autor: autores.nome })
      .from(livros)
      .innerJoin(autores, eq(autores.id, livros.autorId))
      .where(eq(autores.nome, nome))
      .orderBy(asc(livros.titulo));

    return Response.json({ sql: consulta.toSQL(), linhas: await consulta });
  },
};
```

```text no computador: o SQL que ele escreveu e o resultado
select "livros"."titulo", "autores"."nome" from "livros" inner join "autores" on "autores"."id" = "livros"."autor_id" where "autores"."nome" = ? order by "livros"."titulo" asc
parâmetros: [ 'Machado de Assis' ]
┌─────────┬─────────────────┬────────────────────┐
│ (index) │ titulo          │ autor              │
├─────────┼─────────────────┼────────────────────┤
│ 0       │ 'Dom Casmurro'  │ 'Machado de Assis' │
│ 1       │ 'Quincas Borba' │ 'Machado de Assis' │
└─────────┴─────────────────┴────────────────────┘
```

O valor foi para os **parâmetros**, separado do SQL. É a mesma proteção do `bind`, sem você precisar lembrar.

## O que o ORM ajuda e o que não ajuda

| Ajuda | Não ajuda |
| --- | --- |
| Avisa se a coluna não existe, com TypeScript | A escolher o [índice](/conceitos/indices-no-d1) certo |
| Separa os valores do SQL | A saber quantas linhas foram lidas |
| Gera o arquivo de migração | A evitar uma consulta por item da lista |
| Repete menos código | A entender SQL |

O último ponto da direita é o que mais pega. Aprenda o SQL básico **antes** do ORM.

## Migrações com o Drizzle

O `drizzle-kit` compara o `esquema.js` com a versão anterior e escreve o SQL. Quem aplica pode continuar sendo o Wrangler:

```bash
npx drizzle-kit generate
npx wrangler d1 migrations apply livraria --remote
```

Diga ao Drizzle para gravar na pasta `migrations`, ou aponte `migrations_dir` para a pasta dele. **Leia o arquivo gerado**: ao ver uma coluna sumir e outra nascer, ele pode apagar os dados em vez de renomear.

## E o Prisma

O Prisma fala com o D1 por um **adaptador**. Este trecho segue a documentação e não foi executado aqui:

```js trecho com Prisma
import { PrismaClient } from "./gerado/prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";

const prisma = new PrismaClient({ adapter: new PrismaD1(env.BANCO) });
const livros = await prisma.livro.findMany({ where: { autor: { nome } }, include: { autor: true } });
```

| | Drizzle | Prisma |
| --- | --- | --- |
| Jeito de escrever | Parecido com SQL | Objetos aninhados |
| Onde mora o desenho | Arquivo `.js` ou `.ts` | Arquivo próprio, `schema.prisma` |
| Passo de geração | Não precisa | `prisma generate` a cada mudança |
| Peso no Worker | Pequeno | Maior |
| Tela para ver os dados | Drizzle Studio | Prisma Studio |

```ramos
Qual escolher?
Olhe para o time
Gosto de SQL e quero ajuda com os tipos -> Drizzle
O time já usa Prisma em outros projetos -> Prisma
São cinco consultas no projeto inteiro -> nenhum: prepare e bind
```

Os nomes de pacote e comando são de **dezembro de 2026**. Essas bibliotecas mudam depressa: confira o guia de D1 de cada uma antes de instalar.

> [!nao] Transação do jeito antigo não existe aqui
>
> O D1 não aceita abrir uma transação, ir ao código e voltar. O que ele tem é o `batch`, tudo ou nada numa viagem só. No Drizzle, use `db.batch([...])` no lugar de `db.transaction(...)`.

> [!atencao] Olhe o SQL uma vez por consulta
>
> Imprima o `toSQL()` enquanto desenvolve e passe no `EXPLAIN QUERY PLAN`. Uma linha bonita de código pode virar uma leitura da tabela inteira, e o ORM não avisa.
