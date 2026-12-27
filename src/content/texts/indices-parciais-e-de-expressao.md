> [!definicao]
>
> O índice **parcial** cobre só **algumas linhas**: as que cumprem um `WHERE`. O **de expressão** guarda o resultado de uma **conta**, como `lower(email)`, em vez da coluna crua.

> [!analogia] A lista do que falta
>
> Na geladeira ninguém põe a lista de **tudo** que há na casa: só do que **falta comprar**. É curta e rápida de olhar. Isso é o parcial. E o caderno de telefones que ignora maiúsculas, “ANA” junto de “ana”, é o de expressão.

```animacao
lista-do-que-falta
```

## Parcial

De um milhão de tarefas, só algumas estão pendentes, e é só nelas que se procura:

```sql
CREATE TABLE tarefas AS
SELECT n AS id, (n % 1000 = 0) AS pendente, now() - n * INTERVAL '1 minute' AS criada_em
FROM generate_series(1, 300000) n;

CREATE INDEX tarefas_todas_idx ON tarefas (criada_em);
CREATE INDEX tarefas_pendentes_idx ON tarefas (criada_em) WHERE pendente;
ANALYZE tarefas;

SELECT indexrelid::regclass AS indice, pg_size_pretty(pg_relation_size(indexrelid)) AS tamanho
FROM pg_index WHERE indrelid = 'tarefas'::regclass ORDER BY 1;
```

| indice | tamanho |
| --- | --- |
| tarefas_todas_idx | 6600 kB |
| tarefas_pendentes_idx | 16 kB |

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM tarefas WHERE pendente ORDER BY criada_em LIMIT 10;
```

```text
Limit
  ->  Index Scan using tarefas_pendentes_idx on tarefas
```

Menor, mais rápido, e as tarefas concluídas não pesam nas gravações dele.

## De expressão

```sql
CREATE UNIQUE INDEX clientes_email_minusculo_idx ON clientes (lower(email));
```

Agora `ANA@exemplo.com` e `ana@exemplo.com` são o **mesmo** e-mail:

```sql
INSERT INTO clientes (nome, email) VALUES ('Impostora', 'ANA@exemplo.com');
```

```text
ERROR: duplicate key value violates unique constraint "clientes_email_minusculo_idx"
DETAIL: Key (lower(email))=(ana@exemplo.com) already exists.
```

A consulta precisa usar a **mesma** expressão: `WHERE lower(email) = 'ana@exemplo.com'`. Com `WHERE email = ...`, este índice não serve.

## Regra com exceção

“Cada cliente tem **um** endereço principal, e quantos secundários quiser”:

```sql
CREATE TABLE enderecos (cliente_id INTEGER, rua TEXT, principal BOOLEAN NOT NULL);
CREATE UNIQUE INDEX um_principal ON enderecos (cliente_id) WHERE principal;

INSERT INTO enderecos VALUES (1, 'Rua A', true), (1, 'Rua B', false), (1, 'Rua C', false)
RETURNING rua, principal;
```

| rua | principal |
| --- | --- |
| Rua A | true |
| Rua B | false |
| Rua C | false |

```sql
INSERT INTO enderecos VALUES (1, 'Rua D', true);
```

```text
ERROR: duplicate key value violates unique constraint "um_principal"
DETAIL: Key (cliente_id)=(1) already exists.
```

> [!atencao] Só função que não muda
>
> O índice de expressão exige função [IMMUTABLE](/conceitos/funcoes-no-banco). `now()` e a conversão de `timestamptz` para data dependem do momento ou do fuso, e são recusadas.
