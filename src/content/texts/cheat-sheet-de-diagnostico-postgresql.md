> [!definicao]
>
> O banco está mal, e você precisa de **respostas**, não de teoria. Copie a consulta da sua pergunta.

> [!analogia] O kit de primeiros socorros
>
> Na emergência, ninguém lê a bula. Cada envelope diz por fora para o que serve: **corte**, **queimadura**, **torção**. Pegue o certo.

## Por onde começar

**Triagem**

```fluxo
O disco está cheio?
Há conexões sobrando?
Alguém está travando os outros?
Qual consulta está pesando?
O que mudou hoje?
```

## Está travado?

```sql Quem segura quem
SELECT e.pid AS esperando, b.pid AS segurando, b.usename, b.application_name,
       now() - b.xact_start AS aberta_ha, left(b.query, 60) AS ultima
FROM pg_stat_activity e JOIN pg_stat_activity b ON b.pid = ANY (pg_blocking_pids(e.pid));
```

```sql Transações mais velhas
SELECT pid, usename, state, now() - xact_start AS aberta_ha, left(query, 60) AS consulta
FROM pg_stat_activity WHERE xact_start IS NOT NULL ORDER BY xact_start LIMIT 5;
```

Soltar, sabendo quem é: `SELECT pg_cancel_backend(pid);` e, se não bastar, `SELECT pg_terminate_backend(pid);`. Veja [conexões presas](/conceitos/locks-e-conexoes-presas).

## Faltam conexões?

```sql
SELECT usename, application_name, state, count(*)
FROM pg_stat_activity WHERE backend_type = 'client backend'
GROUP BY 1, 2, 3 ORDER BY 4 DESC;
```

Muitas `idle`: [pool](/conceitos/tamanho-do-pool) grande demais. Muitas `idle in transaction`: transação esquecida no código.

## Quem está pesando?


```sql
SELECT calls, round(total_exec_time) AS total_ms, round(mean_exec_time::numeric, 1) AS media_ms, left(query, 70) AS consulta
FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;
```

Depois, a [receita](/conceitos/receita-para-query-lenta).

## O disco está cheio?

```sql Maiores tabelas
SELECT relid::regclass AS tabela, pg_size_pretty(pg_total_relation_size(relid)) AS total,
       pg_size_pretty(pg_indexes_size(relid)) AS indices
FROM pg_stat_user_tables ORDER BY pg_total_relation_size(relid) DESC LIMIT 10;
```

```sql O diário está preso?
SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS preso
FROM pg_replication_slots;
```

```sql O arquivamento falhou?
SELECT archived_count, failed_count, last_failed_wal, last_failed_time FROM pg_stat_archiver;
```

> [!nao] Apagar arquivos de pg_wal
>
> Nunca. Resolva o [slot](/conceitos/replication-slots) ou o arquivamento, e ele limpa sozinho.

## A faxina está em dia?

```sql
SELECT relname, n_live_tup AS vivas, n_dead_tup AS mortas, last_autovacuum
FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 10;
```

## Índices: sobrando, quebrados, faltando

```sql Nunca usados
SELECT indexrelid::regclass AS indice, pg_size_pretty(pg_relation_size(indexrelid)) AS tamanho
FROM pg_stat_user_indexes JOIN pg_index USING (indexrelid)
WHERE idx_scan = 0 AND NOT indisunique ORDER BY pg_relation_size(indexrelid) DESC LIMIT 10;
```

```sql Inválidos
SELECT indexrelid::regclass AS indice FROM pg_index WHERE NOT indisvalid;
```

```sql Chave estrangeira sem índice
SELECT c.conrelid::regclass AS tabela, a.attname AS coluna
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
WHERE c.contype = 'f'
  AND NOT EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = c.conrelid AND i.indkey[0] = c.conkey[1])
ORDER BY 1, 2;
```

| tabela | coluna |
| --- | --- |
| categorias | categoria_pai_id |
| produtos | categoria_id |
| pedidos | cliente_id |
| itens_pedido | produto_id |
| funcionarios | chefe_id |

(O resultado é da nossa loja de exemplo.)

## A réplica está atrasada?

```sql
SELECT application_name, state, replay_lag, pg_size_pretty(pg_wal_lsn_diff(sent_lsn, replay_lsn)) AS falta_aplicar
FROM pg_stat_replication;
```

> [!atencao] Anote antes de mexer
>
> Salve a saída destas consultas **antes** de derrubar qualquer coisa. Depois do conserto, a prova some, e a pergunta “o que foi aquilo?” fica sem resposta.
