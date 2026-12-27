> [!definicao]
>
> `EXPLAIN ANALYZE` **executa** a consulta e mostra cada passo com o tempo gasto e as linhas de verdade, ao lado do que o banco **previa**.

> [!analogia] A nota fiscal da obra
>
> O orçamento dizia “2 dias de pedreiro”. A nota final diz “2 previstos, **14** usados”. Você não precisa entender de obra para saber onde perguntar: onde o previsto e o real estão **muito distantes**.

```animacao
nota-da-obra
```

## Um plano de verdade

```sql
CREATE TABLE cli AS SELECT n AS id, 'c' || n AS nome, (n % 27) AS uf FROM generate_series(1, 20000) n;
CREATE TABLE ped AS SELECT n AS id, (n * 7) % 20000 + 1 AS cliente_id, (n % 500)::numeric AS valor FROM generate_series(1, 200000) n;
CREATE INDEX ped_cliente_idx ON ped (cliente_id);
ANALYZE cli, ped;
```

```sql
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT c.nome, sum(p.valor)
FROM cli c JOIN ped p ON p.cliente_id = c.id
WHERE c.uf = 5
GROUP BY c.nome;
```

```text
HashAggregate (actual rows=741.00 loops=1)
  Group Key: c.nome
  Batches: 1  Memory Usage: 321kB
  ->  Hash Join (actual rows=7410.00 loops=1)
        Hash Cond: (p.cliente_id = c.id)
        ->  Seq Scan on ped p (actual rows=200000.00 loops=1)
        ->  Hash (actual rows=741.00 loops=1)
              Buckets: 1024  Batches: 1  Memory Usage: 40kB
              ->  Seq Scan on cli c (actual rows=741.00 loops=1)
                    Filter: (uf = 5)
                    Rows Removed by Filter: 19259
```

## Como ler

1. **Comece pelo mais recuado.** Ele alimenta o de cima.
2. **`rows`** — quantas linhas **saíram** daquele passo.
3. **`loops`** — quantas vezes o passo rodou. `rows=10 loops=740` são 7.400 linhas ao todo.
4. **`Rows Removed by Filter`** — leu e jogou fora. Número alto aqui pede um índice.

## O que mais aparece

| Você vê | Quer dizer |
| --- | --- |
| `cost=0.29..8.31` | A nota de esforço prevista, sem unidade |
| `actual time=0.02..1.5` | Milissegundos até a primeira e até a última linha, **por volta** |
| `Buffers: shared hit=120` | 120 páginas vieram da memória |
| `read=950` | 950 páginas vieram de fora dela |
| `Sort Method: external merge  Disk` | A ordenação não coube na memória |
| `Heap Fetches` | [Conferências na tabela](/conceitos/covering-index) |

## Os quatro sinais de problema

- **Previu 1, vieram 50 mil.** O planejador foi enganado: veja [estatísticas](/conceitos/estatisticas-do-planner).
- **`Rows Removed by Filter` gigante.** Falta índice.
- **`Nested Loop` com milhares de voltas** e um `Seq Scan` dentro.
- **`external merge`.** Falta [work_mem](/conceitos/memoria-do-postgresql), ou há linhas demais.

## Colher o plano do jeito certo

```sql
EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT ...;
```

Rode **duas** vezes: na primeira, os dados podem vir do disco. Desde o PostgreSQL 18, `ANALYZE` já mostra os `BUFFERS` sozinho.

> [!sim] Ferramentas
>
> Cole o plano em explain.dalibo.com ou explain.depesz.com para ver em cores. Antes, confira se não há dado de cliente nos filtros: são sites de terceiros.

> [!atencao] Ele executa mesmo
>
> Para `UPDATE` e `DELETE`: `BEGIN;`, depois `EXPLAIN ANALYZE ...`, depois `ROLLBACK;`.
