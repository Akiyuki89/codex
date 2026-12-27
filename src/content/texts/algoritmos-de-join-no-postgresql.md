> [!definicao]
>
> Você escreve `JOIN`, e o PostgreSQL escolhe **como** juntar entre três métodos: **Nested Loop**, **Hash Join** e **Merge Join**.

> [!analogia] Entregar as provas aos pais
>
> **Três** provas: ligue para cada pai (*nested loop*). **Mil** provas e mil pais no pátio: monte um **fichário por sobrenome** e vá atendendo (*hash*). Se as provas e a fila de pais **já estão em ordem alfabética**, ande pelas duas ao mesmo tempo (*merge*).

```animacao
provas-aos-pais
```

## Os três

| Método | Como | Bom quando |
| --- | --- | --- |
| **Nested Loop** | Para cada linha de um lado, procura no outro | Poucas linhas, e índice do outro lado |
| **Hash Join** | Monta um fichário na memória com o lado menor | Muitas linhas, comparação com `=` |
| **Merge Join** | Percorre os dois lados ordenados | Os dois já vêm em ordem, pelo índice |

## Ver a escolha mudar

```sql
CREATE TABLE cli AS SELECT n AS id, 'c' || n AS nome FROM generate_series(1, 20000) n;
CREATE TABLE ped AS SELECT n AS id, (n * 7) % 20000 + 1 AS cliente_id FROM generate_series(1, 200000) n;
CREATE UNIQUE INDEX cli_id_idx ON cli (id);
CREATE INDEX ped_cliente_idx ON ped (cliente_id);
ANALYZE cli, ped;
SET max_parallel_workers_per_gather = 0;
```

```sql Um cliente
EXPLAIN (COSTS OFF) SELECT * FROM cli c JOIN ped p ON p.cliente_id = c.id WHERE c.id = 42;
```

```text
Nested Loop
  ->  Index Scan using cli_id_idx on cli c
        Index Cond: (id = 42)
  ->  Bitmap Heap Scan on ped p
        Recheck Cond: (cliente_id = 42)
        ->  Bitmap Index Scan on ped_cliente_idx
              Index Cond: (cliente_id = 42)
```

```sql Todos
EXPLAIN (COSTS OFF) SELECT * FROM cli c JOIN ped p ON p.cliente_id = c.id;
```

```text
Hash Join
  Hash Cond: (p.cliente_id = c.id)
  ->  Seq Scan on ped p
  ->  Hash
        ->  Seq Scan on cli c
```

Mesma consulta, volumes diferentes, métodos diferentes.

## Nested Loop é vilão?

Não. Com 10 linhas e um índice, é imbatível. Ele vira vilão quando o banco **achou** que seriam 10 e vieram 100 mil: são 100 mil buscas. A culpa é da previsão errada, e o conserto está nas [estatísticas](/conceitos/estatisticas-do-planner).

## Quando o fichário não cabe

O *hash* é montado na memória, limitada por `work_mem` vezes `hash_mem_multiplier`. Não coube? Ele divide em pedaços e usa o disco. No plano aparece `Batches: 8`. Um `Batches: 1` quer dizer que coube.

## O que está nas suas mãos

- Índice na coluna da ligação.
- Tipos **iguais** dos dois lados: `INTEGER` com `TEXT` não combina com índice.
- Estatísticas em dia, com `ANALYZE`.
- Filtrar cedo, para sobrar menos o que juntar.

> [!atencao] Ordem das tabelas
>
> Não importa a ordem em que você escreve até **8** tabelas: o planejador testa as combinações. Acima disso (`join_collapse_limit`), a sua ordem passa a pesar.
