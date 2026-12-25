Um banco falso aceita coisas que o verdadeiro recusa. O **Testcontainers** sobe o verdadeiro, só para o teste.

```animacao
banco-descartavel
```

```ts pedidos.test.ts
import { PostgreSqlContainer, type StartedPostgreSqlContainer }
  from "@testcontainers/postgresql";
import { Client } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";

let container: StartedPostgreSqlContainer;
let db: Client;

beforeAll(async () => {
  container = await new PostgreSqlContainer("postgres:18-alpine").start();
  db = new Client({ connectionString: container.getConnectionUri() });
  await db.connect();
  await db.query("CREATE TABLE pedidos (id serial PRIMARY KEY, total int CHECK (total > 0))");
}, 60_000);

afterAll(async () => {
  await db?.end();
  await container?.stop();
});

test("recusa pedido com total zero", async () => {
  await expect(db.query("INSERT INTO pedidos (total) VALUES (0)")).rejects.toThrow(/check/);
});
```

## O que reparar

- **`getConnectionUri()`:** o endereço com a porta sorteada. Assim, dois testes rodam ao mesmo tempo.
- **`60_000`:** a primeira vez baixa a imagem, e o tempo padrão não basta.

> [!sim] Se o teste travar no meio
>
> Um container auxiliar, o Ryuk, percebe que o processo sumiu e apaga o que ficou.

> [!sim] Alternativa no CI
>
> O GitHub Actions tem `services:`, que sobe um banco para o job inteiro. Mais simples, mas igual para todos os testes.

> [!nao] Um container para cada teste
>
> Fica lento. Suba um por arquivo e desfaça os dados com uma transação ou um `TRUNCATE`.
