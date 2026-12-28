> [!definicao]
>
> Uma **migração** é um passo que leva o banco de uma versão para a seguinte: cria uma tabela, acrescenta uma coluna, converte um dado. No celular, ela roda **no aparelho da pessoa**, na primeira abertura depois de atualizar.

> [!analogia] A reforma com gente morando
>
> Reformar uma casa vazia é tranquilo. Com a família **dentro**, cada passo precisa deixar a casa de pé: primeiro a pia nova, depois tira-se a velha. E são **mil casas** iguais, cada uma parada em uma etapa, porque uns chamaram o pedreiro em todos os anos e outros sumiram por três. O pedreiro lê na porta “parei na etapa 2” e segue dali.

```animacao
reforma-com-gente-rn
```

## Por que não é como no servidor

No servidor há **um** banco, você olha a migração rodar e pode voltar atrás. No celular:

| Servidor | Aparelho |
| --- | --- |
| Um banco | Milhares, cada um em uma versão |
| Você vê o erro na hora | Você descobre pelo relatório, se houver |
| Dá para restaurar a cópia | O que se perdeu, perdeu |
| Roda uma vez | A pessoa pula da versão 1 para a 9 |

## Um número na porta

O SQLite guarda um número livre no arquivo, o **`user_version`**. Começa em 0. Use-o para lembrar a etapa:

```ts src/migrar.ts
import type { SQLiteDatabase } from 'expo-sqlite';

type Passo = (db: SQLiteDatabase) => Promise<void>;

const passos: Passo[] = [
  // 0 → 1
  (db) =>
    db.execAsync(`
      CREATE TABLE produtos (id TEXT PRIMARY KEY NOT NULL, nome TEXT NOT NULL, preco REAL NOT NULL);
    `),

  // 1 → 2: a coluna da barraca
  (db) => db.execAsync(`ALTER TABLE produtos ADD COLUMN barraca_id TEXT NOT NULL DEFAULT 'sem-barraca'`),

  // 2 → 3: preço de reais quebrados para centavos inteiros
  (db) =>
    db.execAsync(`
      CREATE TABLE nova (
        id TEXT PRIMARY KEY NOT NULL,
        nome TEXT NOT NULL,
        preco INTEGER NOT NULL,
        barraca_id TEXT NOT NULL
      );
      INSERT INTO nova SELECT id, nome, CAST(ROUND(preco * 100) AS INTEGER), barraca_id FROM produtos;
      DROP TABLE produtos;
      ALTER TABLE nova RENAME TO produtos;
      CREATE INDEX produtos_por_barraca ON produtos (barraca_id);
    `),
];

export const VERSAO = passos.length;

export async function migrar(db: SQLiteDatabase, ate = VERSAO) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  const linha = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const atual = linha?.user_version ?? 0;

  for (let etapa = atual; etapa < ate; etapa++) {
    await db.withTransactionAsync(async () => {
      await passos[etapa]!(db);
      await db.execAsync(`PRAGMA user_version = ${etapa + 1}`);
    });
  }
}
```

- Quem está na 1 roda os passos 2 e 3. Quem acabou de instalar roda os três. É **o mesmo código**, e não um caminho para cada caso.
- Cada passo vai em uma **transação** junto com o número. Acabou a bateria no meio? O passo inteiro é desfeito, e a próxima abertura tenta de novo.
- O `migrar` entra no `onInit` do [`SQLiteProvider`](/conceitos/sqlite-no-expo). Nenhuma tela aparece antes de ele terminar.

O passo 3 mostra a receita para o que o `ALTER TABLE` do SQLite não faz, como **trocar o tipo** de uma coluna: criar uma tabela nova, copiar convertendo, apagar a velha e renomear.

## Testar cada partida

O defeito aparece em quem **pulou** versões, com dados dentro. Um laço cobre todas as partidas:

```ts src/banco-de-teste.ts
import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync } from 'node:sqlite';

export function bancoDeTeste() {
  const real = new DatabaseSync(':memory:');

  return {
    execAsync: async (sql: string) => real.exec(sql),
    getFirstAsync: async (sql: string) => real.prepare(sql).get() ?? null,
    withTransactionAsync: async (tarefa: () => Promise<void>) => {
      real.exec('BEGIN');
      try {
        await tarefa();
        real.exec('COMMIT');
      } catch (erro) {
        real.exec('ROLLBACK');
        throw erro;
      }
    },
  } as unknown as SQLiteDatabase;
}
```

```ts src/migrar.test.ts
import { bancoDeTeste } from '@/banco-de-teste';
import { migrar, VERSAO } from '@/migrar';

test.each(Array.from({ length: VERSAO }, (_, partida) => partida + 1))(
  'quem parou na versão %i chega ao fim com o tomate',
  async (partida) => {
    const db = bancoDeTeste();
    await migrar(db, partida);
    const preco = partida < 3 ? 4.35 : 435;
    await db.execAsync(
      partida === 1
        ? `INSERT INTO produtos (id, nome, preco) VALUES ('t', 'Tomate', ${preco})`
        : `INSERT INTO produtos (id, nome, preco, barraca_id) VALUES ('t', 'Tomate', ${preco}, '7')`,
    );

    await migrar(db);

    const tomate = await db.getFirstAsync<{ preco: number }>("SELECT preco FROM produtos WHERE id = 't'");
    expect(tomate?.preco).toBe(435);
  },
);
```

Aqui o banco é o SQLite do próprio Node, vestido com a cara do `expo-sqlite`. O SQL é de verdade, e roda em milésimos, sem celular. O teste pega um `preco * 100` sem o `ROUND`: 4,35 vira 434,99999, e o `CAST` corta para **434**. Um centavo a menos em cada linha.

## Com o Drizzle

O [`drizzle-kit`](/conceitos/drizzle-com-sqlite-no-react-native) escreve os arquivos `.sql`, e você os leva dentro do aplicativo. Duas configurações ensinam o Expo a embutir um `.sql`: `sourceExts.push('sql')` no `metro.config.js` e o plugin `inline-import` no `babel.config.js`. Depois:

```tsx raiz.tsx
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../drizzle/migrations';

const { success, error } = useMigrations(banco, migrations);
if (error) return <Socorro erro={error} />;
if (!success) return null;
```

Ele anota os passos aplicados em uma tabela dele, no lugar do `user_version`. Leia o SQL gerado antes de publicar. Se você **renomeou** uma coluna, ele pergunta; responda errado, e ele apaga uma e cria outra, vazia.

## Regras de quem já se queimou

> [!nao] Editar um passo publicado
>
> Quem já passou por ele não passa de novo. Metade das pessoas fica com uma tabela, metade com outra. Escreva um passo novo.

> [!nao] `DROP` de um dado que só existe ali
>
> O rascunho que não foi enviado não tem outra cópia. Copie antes.

> [!sim] Tabela que é cópia do servidor
>
> Apague e baixe de novo. Nem toda tabela merece uma migração cuidadosa.

> [!sim] Um passo lento, com aviso
>
> Cem mil linhas convertidas levam segundos em um celular velho. Mostre “preparando a atualização”, ou a pessoa fecha no meio.

## E se falhar?

Um erro aqui, sem tratamento, é um aplicativo que **nunca mais abre**. No `onError` do provider, mostre uma tela com duas saídas: tentar de novo, e “apagar os dados deste aparelho e baixar de novo”, dizendo o que se perde. Envie o erro e a versão de partida ao [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-react-native).

> [!atencao] A volta que não existe
>
> Uma versão nova quebrou, e você quer devolver a antiga. O banco da pessoa **já está** na etapa 3, e o aplicativo antigo só conhece a 2. Por isso, tire em **dois** lançamentos: no primeiro, pare de usar a coluna; no seguinte, apague-a. É a mesma ideia das [migrações sem parada](/conceitos/migracoes-sem-parada).
