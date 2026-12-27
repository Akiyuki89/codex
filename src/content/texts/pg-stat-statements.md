> [!definicao]
>
> O `pg_stat_statements` é uma [extensão](/conceitos/extensoes-do-postgresql) que **conta** cada consulta: quantas vezes rodou, quanto demorou, quantas linhas trouxe.

> [!analogia] O extrato do cartão
>
> Você acha que gasta muito com aquele jantar caro. O extrato mostra: o jantar foi um; o **cafezinho**, trinta. Somado, o cafezinho custou mais. Sem o extrato, você cortaria a despesa errada.

```animacao
extrato-do-cartao
```

## Ligar

No `postgresql.conf`, e **reinicie** o servidor:

```properties
shared_preload_libraries = 'pg_stat_statements'
```

Depois, em cada banco:

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Em serviços de nuvem, a primeira parte costuma vir pronta.

## O ranking que importa

```sql
SELECT calls,
       round(total_exec_time::numeric) AS total_ms,
       round(mean_exec_time::numeric, 2) AS media_ms,
       round((100 * total_exec_time / sum(total_exec_time) OVER ())::numeric, 1) AS pct,
       left(query, 80) AS consulta
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

```text
 calls  | total_ms | media_ms | pct  | consulta
--------+----------+----------+------+-----------------------------------------------
 912004 |   401282 |     0.44 | 61.2 | SELECT * FROM precos WHERE produto_id = $1
     12 |    98110 |  8175.80 | 15.0 | SELECT date_trunc($1, criado_em), sum(valor)…
```

(Números de exemplo.) A que mais pesa leva **0,44 ms**. Otimizar a de 8 segundos parece urgente, mas a primeira é o cafezinho: 912 mil chamadas. Talvez uma [consulta N+1](/conceitos/consultas-n-mais-1).

## Como ele agrupa

`WHERE id = 1` e `WHERE id = 2` contam juntas, como `WHERE id = $1`. Os valores não ficam guardados.

## Outras perguntas

| Quero saber | Ordene por |
| --- | --- |
| Quem mais ocupa o banco | `total_exec_time` |
| Quem é lenta sozinha | `mean_exec_time` |
| Quem varia muito | `stddev_exec_time` |
| Quem lê mais disco | `shared_blks_read` |
| Quem gera mais [WAL](/conceitos/wal) | `wal_bytes` |

## Medir antes e depois

Fez uma mudança? Zere e compare o mesmo período:

```sql
SELECT pg_stat_statements_reset() IS NOT NULL AS zerado;
```

| zerado |
| --- |
| true |

> [!atencao] Só guarda as que terminaram
>
> Consulta cancelada por tempo não aparece no placar. Para essas, ligue `log_min_duration_statement = '1s'` e leia o log.
