> [!definicao]
>
> O PostgreSQL segue o [SQL padrão](/tecnologias/sql) de perto e acrescenta **atalhos** próprios. Esta página reúne os que você vai encontrar todo dia.

> [!analogia] O sotaque da cidade nova
>
> Você já fala a língua. Mudou de cidade, e aqui “bergamota” é “mexerica”. Em uma semana, com meia dúzia de palavras, ninguém percebe que você veio de fora.

```animacao
sotaque-novo
```

## Aspas: a pegadinha número um

- **`'Ana'`** — aspas **simples**: um **texto**.
- **`"Ana"`** — aspas **duplas**: o **nome** de uma tabela ou coluna.

```sql
SELECT * FROM clientes WHERE nome = "Ana";
```

```text
ERROR: column "Ana" does not exist
```

Ele procurou uma **coluna** chamada Ana.

## Maiúsculas nos nomes

Sem aspas duplas, todo nome vira minúsculo. `Clientes`, `CLIENTES` e `clientes` são a mesma tabela. Mas, se alguém criou com `"Clientes"`, entre aspas, você terá de usar aspas **para sempre**.

> [!sim] Regra de ouro
>
> Nomes em minúsculas, com `_`: `itens_pedido`. Nunca mais pense no assunto.

## Os atalhos

```sql
SELECT '42'::integer + 1 AS conversao,
       'Ana' ILIKE 'ANA' AS sem_ligar_para_maiusculas,
       'a' || 'b' AS juntar,
       now()::date = current_date AS hoje;
```

| conversao | sem_ligar_para_maiusculas | juntar | hoje |
| --- | --- | --- | --- |
| 43 | true | ab | true |

| Atalho | O que é |
| --- | --- |
| `x::tipo` | O mesmo que `CAST(x AS tipo)` |
| `ILIKE` | `LIKE` que ignora maiúsculas |
| `~` e `~*` | [Expressão regular](/conceitos/regex-no-sql) |
| `LIMIT 10` | As primeiras 10 |
| `$$texto$$` | Texto que pode ter aspas dentro |

## Estrutura também tem desfazer

Em muitos bancos, `CREATE TABLE` e `ALTER TABLE` valem na hora. Aqui, cabem na transação:

```sql
BEGIN;
ALTER TABLE clientes ADD COLUMN apelido TEXT;
DROP TABLE itens_pedido;
ROLLBACK;

SELECT count(*) AS continua_aqui FROM itens_pedido;
```

| continua_aqui |
| --- |
| 9 |

Uma migração que falha no meio **não deixa** o banco pela metade.

## Tabela sem ordem

Depois de um `UPDATE`, a linha costuma aparecer em outra posição. Não é erro: sem `ORDER BY`, não há ordem. O motivo está no [MVCC](/conceitos/mvcc).

> [!atencao] SELECT sem FROM
>
> `SELECT 2 + 2;` funciona. O `psql` vira uma calculadora, e é o jeito mais rápido de testar uma função.
