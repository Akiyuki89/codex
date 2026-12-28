> [!definicao]
>
> O **Drizzle** é uma biblioteca que deixa você descrever as tabelas e escrever as consultas **em TypeScript**. Ele monta o SQL e manda para o [`expo-sqlite`](/conceitos/sqlite-no-expo). Errou o nome de uma coluna, o editor avisa antes de rodar.

> [!analogia] O molde de costura
>
> A costureira tem um **molde** de papel da camisa. Com ele, corta dez camisas iguais, e a manga sempre encaixa. Quer um bolso? Muda **o molde**, e compara com o anterior para saber o que cortar nas camisas já feitas. Sem molde, cada corte é a olho, e a manga errada só aparece na hora de vestir.

```animacao
molde-de-costura-rn
```

## O molde

```bash
npx expo install expo-sqlite
npm install drizzle-orm
npm install -D drizzle-kit
```

```ts src/banco/esquema.ts
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const produtos = sqliteTable(
  'produtos',
  {
    id: text().primaryKey(),
    nome: text().notNull(),
    preco: integer().notNull(),
    barracaId: text('barraca_id').notNull(),
  },
  (tabela) => [index('produtos_por_barraca').on(tabela.barracaId)],
);

export const sacola = sqliteTable('sacola', {
  produtoId: text('produto_id')
    .primaryKey()
    .references(() => produtos.id, { onDelete: 'cascade' }),
  quantos: integer().notNull().default(1),
  postoEm: integer('posto_em', { mode: 'timestamp' }).notNull(),
});

export type Produto = typeof produtos.$inferSelect;
export type ProdutoNovo = typeof produtos.$inferInsert;
```

No código, `barracaId`; no banco, `barraca_id`. O **`$inferSelect`** é o tipo de uma linha lida, e o **`$inferInsert`** o de uma linha a gravar, em que o que tem padrão é opcional.

O SQLite não tem data. Com **`mode: 'timestamp'`**, ele guarda um número, e você recebe um `Date`.

```ts src/banco/index.ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import * as esquema from '@/banco/esquema';

const conexao = openDatabaseSync('feirinha.db', { enableChangeListener: true });
conexao.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

export const banco = drizzle(conexao, { schema: esquema });
```

## Consultar

```ts src/banco/consultas.ts
import { count, desc, eq, sql } from 'drizzle-orm';
import { banco } from '@/banco';
import { produtos, sacola } from '@/banco/esquema';

export const itensDaSacola = () =>
  banco
    .select({
      id: produtos.id,
      nome: produtos.nome,
      quantos: sacola.quantos,
      total: sql<number>`${sacola.quantos} * ${produtos.preco}`,
    })
    .from(sacola)
    .innerJoin(produtos, eq(sacola.produtoId, produtos.id))
    .orderBy(desc(sacola.postoEm));

export const porNaSacola = (id: string) =>
  banco
    .insert(sacola)
    .values({ produtoId: id, postoEm: new Date() })
    .onConflictDoUpdate({ target: sacola.produtoId, set: { quantos: sql`${sacola.quantos} + 1` } });

export const quantosPorBarraca = () =>
  banco
    .select({ barraca: produtos.barracaId, quantos: count() })
    .from(produtos)
    .groupBy(produtos.barracaId);
```

Leia em voz alta: selecione, da sacola, juntando produtos, em ordem. É SQL com outra pontuação. Com `.toSQL()`, ele mostra o que vai mandar. Para `porNaSacola('tomate')`, saiu isto, com os valores à parte:

```sql O SQL gerado
insert into "sacola" ("produto_id", "quantos", "posto_em") values (?, ?, ?)
on conflict ("sacola"."produto_id") do update set "quantos" = "sacola"."quantos" + 1
```

O `sql` com crases aceita um pedaço de SQL no meio, quando a biblioteca não tem a função. Os valores entre `${ }` continuam separados, e não colados.

## A tela que se atualiza

```tsx sacola.tsx
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { Pressable, Text, View } from 'react-native';
import { itensDaSacola, porNaSacola } from '@/banco/consultas';

export function Sacola() {
  const { data: itens, error } = useLiveQuery(itensDaSacola());

  if (error) return <Text role="alert">Não conseguimos ler a sacola.</Text>;

  return (
    <View>
      {itens.map((item) => (
        <Text key={item.id}>
          {item.quantos} × {item.nome}
        </Text>
      ))}
      <Pressable role="button" onPress={() => void porNaSacola('tomate').run()}>
        <Text>Mais um tomate</Text>
      </Pressable>
    </View>
  );
}
```

O **`useLiveQuery`** escuta a tabela do `from` e refaz a consulta quando ela muda, venha a mudança de onde vier. Para isso o banco foi aberto com `enableChangeListener`.

> [!nao] Mudou o preço, e a sacola não viu
>
> Ele escuta **só** a tabela do `from`. Aqui, `sacola`. Uma mudança em `produtos`, que entrou pelo `innerJoin`, passa despercebida. Passe algo que mude junto na lista de dependências, o segundo parâmetro.

## Do molde para o banco

O esquema não cria tabela nenhuma sozinho. Quem escreve o SQL é o **`drizzle-kit`**:

```ts drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/banco/esquema.ts',
  out: './drizzle',
});
```

```text npx drizzle-kit generate --name inicio
2 tables
produtos 4 columns 1 indexes 0 fks
sacola 3 columns 0 indexes 1 fks

[✓] Your SQL migration file ➜ drizzle/0000_inicio.sql 🚀
```

Acrescente uma coluna `obs` ao molde e gere de novo. Ele compara com o anterior e escreve só a diferença: ``ALTER TABLE `sacola` ADD `obs` text;``. Como isso chega ao celular das pessoas está em [migrações do banco no aparelho](/conceitos/migracoes-do-banco-no-aparelho-no-react-native).

> [!sim] O aplicativo tem várias tabelas e consultas
>
> O tipo certo em cada linha paga a instalação.

> [!nao] Uma tabela e três consultas
>
> O `expo-sqlite` puro resolve, com uma dependência a menos.

> [!atencao] O tutorial é de outra versão
>
> A 1.0 do Drizzle está em testes há bastante tempo e muda partes da biblioteca, como as consultas com relações. O `npm install` ainda traz a **0.45**, que é a deste artigo. Antes de copiar um exemplo, veja de qual ele fala.
