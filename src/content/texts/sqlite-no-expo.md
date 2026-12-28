> [!definicao]
>
> O **SQLite** é um banco de dados que cabe em **um arquivo** e roda dentro do seu aplicativo. Não há servidor. O **`expo-sqlite`** é a ponte até ele: você manda SQL e recebe linhas.

> [!analogia] O fichário da biblioteca
>
> Antes do computador, a biblioteca tinha um móvel de gavetas. Uma ficha por livro. Queria “todos os de Clarice, por ano”? Havia uma gaveta **por autor**, já em ordem, e a bibliotecária ia direto. Sem ela, teria de folhear dez mil fichas. As fichas são as **linhas**. A gaveta por autor é o **índice**.

```animacao
fichario-da-biblioteca-rn
```

Se SQL é novo para você, passe antes por [SELECT e filtros](/conceitos/select-e-filtros). Quase tudo o que se aprende lá vale aqui.

## Abrir o fichário

```bash
npx expo install expo-sqlite
```

```ts src/banco.ts
import type { SQLiteDatabase } from 'expo-sqlite';

export async function preparar(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS produtos (
      id         TEXT PRIMARY KEY NOT NULL,
      nome       TEXT NOT NULL,
      preco      INTEGER NOT NULL CHECK (preco >= 0),
      barraca_id TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS produtos_por_barraca ON produtos (barraca_id, nome);
  `);
}
```

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { preparar } from '@/banco';

export default function Raiz() {
  return (
    <SQLiteProvider databaseName="feirinha.db" onInit={preparar}>
      <Stack />
    </SQLiteProvider>
  );
}
```

- O **`onInit`** roda antes de as telas aparecerem. Elas já nascem com o banco pronto.
- **`journal_mode = WAL`** deixa ler enquanto se grava. O próprio Expo recomenda.
- **`foreign_keys = ON`** liga a conferência das [chaves estrangeiras](/conceitos/chave-estrangeira), que no SQLite vem **desligada**.
- O preço é um número inteiro de centavos. O SQLite não tem um tipo de dinheiro.

## Perguntar e gravar

```ts src/produtos.ts
import type { SQLiteDatabase } from 'expo-sqlite';

export type Produto = { id: string; nome: string; preco: number; barraca_id: string };

export const daBarraca = (db: SQLiteDatabase, barraca: string) =>
  db.getAllAsync<Produto>('SELECT * FROM produtos WHERE barraca_id = ? ORDER BY nome', barraca);

export const procurar = (db: SQLiteDatabase, texto: string) =>
  db.getAllAsync<Produto>("SELECT * FROM produtos WHERE nome LIKE '%' || ? || '%' LIMIT 50", texto);

export async function gravarTodos(db: SQLiteDatabase, produtos: Produto[]) {
  await db.withTransactionAsync(async () => {
    for (const { id, nome, preco, barraca_id } of produtos) {
      await db.runAsync(
        `INSERT INTO produtos (id, nome, preco, barraca_id) VALUES (?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET nome = excluded.nome, preco = excluded.preco`,
        id, nome, preco, barraca_id,
      );
    }
  });
}
```

| Função | Para |
| --- | --- |
| `getAllAsync` | Várias linhas |
| `getFirstAsync` | Uma linha, ou `null` |
| `runAsync` | Gravar. Devolve quantas mudaram |
| `execAsync` | Vários comandos seus, **sem** valores de fora |

O `<Produto>` é uma promessa sua: o TypeScript não abre o banco para conferir. Quem quer isso usa o [Drizzle](/conceitos/drizzle-com-sqlite-no-react-native).

## O ponto de interrogação não é enfeite

Colar o texto da pessoa dentro do SQL abre duas portas. Na busca por `Pão d'água`, a aspa quebra o comando. E um texto malicioso vira **comando**, o que se chama [SQL injection](/conceitos/sql-injection). Com o `?`, o valor vai separado e nunca é lido como SQL. O teste procurou por `Pão d'água` e por `' OR 1=1 --`: o primeiro achou o pão, o segundo não achou nada.

## A tela

```tsx lista.tsx
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { daBarraca, type Produto } from '@/produtos';

export function Lista({ barraca }: { barraca: string }) {
  const db = useSQLiteContext();
  const [produtos, setProdutos] = useState<Produto[]>([]);

  useEffect(() => {
    let valendo = true;
    void daBarraca(db, barraca).then((lidos) => {
      if (valendo) setProdutos(lidos);
    });
    return () => {
      valendo = false;
    };
  }, [db, barraca]);

  return (
    <FlatList
      data={produtos}
      keyExtractor={(produto) => produto.id}
      renderItem={({ item }) => <Text>{item.nome}</Text>}
      ListEmptyComponent={<Text>Nenhum produto guardado.</Text>}
    />
  );
}
```

Esta tela não percebe quando outra grava. Para isso há o `addDatabaseChangeListener`, ou o `useLiveQuery` do Drizzle, que já faz a ligação.

## Duas medidas que convencem

No nosso computador, com o mesmo SQLite:

| O que medimos | Sem cuidado | Com cuidado |
| --- | --- | --- |
| Gravar 1.000 linhas | 1.535 ms, uma por uma | **8 ms**, em uma transação |
| Achar uma barraca entre 100.000 produtos | 2,7 ms, lendo tudo | **0,06 ms**, com índice |

A transação ganha porque cada gravação solta espera o disco confirmar. Junte, e ele confirma uma vez. Ela também é um “tudo ou nada”: se a linha 700 falha, as 699 anteriores são desfeitas.

O índice tem custo: cada gravação atualiza a gaveta também. Crie para o que você procura de verdade. O `EXPLAIN QUERY PLAN` conta se ele está em uso: `SCAN` leu tudo, `SEARCH … USING INDEX` foi direto.

> [!atencao] Duas coisas ao mesmo tempo na transação
>
> Enquanto o `withTransactionAsync` espera, uma gravação de **outra** tela pode entrar na mesma transação e ser desfeita com ela. Se isso puder acontecer, use o `withExclusiveTransactionAsync`, que abre uma conexão só para você. Lá dentro, use o `txn` que ele entrega. E lembre: as chaves estrangeiras vêm desligadas nessa conexão.
