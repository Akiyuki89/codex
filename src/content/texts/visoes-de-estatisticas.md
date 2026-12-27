> [!definicao]
>
> O PostgreSQL **anota o próprio trabalho** e mostra em tabelas especiais que começam com `pg_stat_`. Você as consulta com `SELECT` comum.

> [!analogia] O painel do carro
>
> Velocidade, combustível, temperatura. Você não abre o motor para saber se está quente: **olha o ponteiro**. Mas é preciso saber qual ponteiro responde a qual pergunta. Ver a velocidade não diz se falta óleo.

```animacao
ponteiros-do-painel
```

## Quem está fazendo o quê, agora

```sql
SELECT pid, usename AS usuario, state, wait_event_type AS espera, left(query, 40) AS consulta
FROM pg_stat_activity
WHERE backend_type = 'client backend' AND datname = current_database();
```

| `state` | Quer dizer |
| --- | --- |
| `active` | Trabalhando, ou esperando algo (veja a espera) |
| `idle` | Conectada, sem fazer nada. Normal em pools |
| `idle in transaction` | **Abriu transação e parou.** Investigue |

## Como estão as tabelas

```sql
SELECT relname AS tabela, seq_scan AS leituras_inteiras, idx_scan AS leituras_por_indice,
       n_live_tup AS vivas, n_dead_tup AS mortas
FROM pg_stat_user_tables ORDER BY seq_tup_read DESC LIMIT 5;
```

Tabela **grande** com muitas leituras inteiras é candidata a índice. Em tabela pequena, é normal.

## Índices parados

```sql
SELECT s.relname AS tabela, s.indexrelname AS indice, pg_size_pretty(pg_relation_size(s.indexrelid)) AS tamanho
FROM pg_stat_user_indexes s JOIN pg_index i USING (indexrelid)
WHERE s.idx_scan = 0 AND NOT i.indisunique
ORDER BY pg_relation_size(s.indexrelid) DESC LIMIT 5;
```

Antes de apagar, confira as **réplicas** e um período que inclua o fechamento do mês.

## Um mapa

| Pergunta | Visão |
| --- | --- |
| O que roda agora? | `pg_stat_activity` |
| Quais consultas pesam? | [pg_stat_statements](/conceitos/pg-stat-statements) |
| Quem segura quem? | `pg_locks`, `pg_blocking_pids()` |
| O banco está saudável? | `pg_stat_database` |
| A réplica está atrasada? | `pg_stat_replication` |
| O arquivamento funciona? | `pg_stat_archiver` |
| De onde vem a leitura? | `pg_stat_io` |
| Quanto falta para o índice? | `pg_stat_progress_create_index` |

## Desde quando?

Os números **somam** desde a última vez que foram zerados. “Um milhão de leituras” em um dia ou em dois anos?

```sql
SELECT stats_reset FROM pg_stat_database WHERE datname = current_database();
```

Por isso, ferramentas de monitoramento guardam o valor a cada minuto e mostram a **diferença**.

> [!atencao] Sem superusuário
>
> Dê `pg_monitor` ao usuário do painel. Ele vê todas as consultas de todos, e não consegue ler nem alterar os dados das tabelas.
