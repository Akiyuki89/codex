> [!definicao]
>
> O PostgreSQL usa memória de dois jeitos: uma parte **comum**, que guarda páginas das tabelas para todos, e uma parte **de cada operação**, para ordenar e juntar.

> [!analogia] Bancada e tábuas
>
> A **bancada** da cozinha é uma só, com os ingredientes que todos usam. Cada cozinheiro pega ainda uma **tábua** para cortar. Tábuas enormes parecem ótimas, até dez cozinheiros pegarem três cada um e não sobrar espaço para andar.

```animacao
bancada-e-tabuas
```

## Os quatro ajustes

| Parâmetro | Padrão | Para uma máquina de 16 GB só do banco |
| --- | --- | --- |
| `shared_buffers` | 128 MB | 4 GB (25%) |
| `effective_cache_size` | 4 GB | 12 GB (75%) |
| `maintenance_work_mem` | 64 MB | 1 GB |
| `work_mem` | 4 MB | 16 a 32 MB, conforme o caso |

O padrão é tímido de propósito: funciona até num computador minúsculo. Num servidor de verdade, **precisa** mudar.

## work_mem: o perigoso

Ele vale por **ordenação** e por **junção**, em cada consulta, em cada conexão:

```text
64 MB × 3 operações × 100 conexões = 19 GB
```

Numa máquina de 16 GB, o sistema operacional **mata** o PostgreSQL. Prefira um valor geral modesto e suba **só** onde precisa:

```sql
CREATE TABLE lista AS SELECT n, md5(n::text) AS m FROM generate_series(1, 200000) n;
ANALYZE lista;
SET max_parallel_workers_per_gather = 0;
```

```sql Com 4 MB
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM lista ORDER BY m;
```

```text
Sort (actual rows=200000.00 loops=1)
  Sort Key: m
  Sort Method: external merge  Disk: 9208kB
  ->  Seq Scan on lista (actual rows=200000.00 loops=1)
```

```sql Com 64 MB, só nesta transação
BEGIN;
SET LOCAL work_mem = '64MB';
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM lista ORDER BY m;
COMMIT;
```

```text
Sort (actual rows=200000.00 loops=1)
  Sort Key: m
  Sort Method: quicksort  Memory: 17082kB
  ->  Seq Scan on lista (actual rows=200000.00 loops=1)
```

De `external merge  Disk` para `quicksort  Memory`: coube na tábua.

Dá para fixar por usuário: `ALTER ROLE relatorios SET work_mem = '128MB';`

## A bancada está boa?

```sql
SELECT round(100.0 * sum(blks_hit) / nullif(sum(blks_hit + blks_read), 0), 1) AS pct_da_memoria
FROM pg_stat_database;
```

Em sistemas de loja e cadastro, espera-se acima de **99%**. Mas não persiga o número: “não estava na bancada” muitas vezes quer dizer que estava na memória do **sistema operacional**, ainda rápida. É dela que o `effective_cache_size` fala.

> [!atencao] Huge pages
>
> Com `shared_buffers` de muitos gigabytes no Linux, ligar *huge pages* economiza memória do sistema e dá mais estabilidade. O padrão `huge_pages = try` já usa, se o sistema as oferecer.
