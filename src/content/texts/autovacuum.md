> [!definicao]
>
> O **autovacuum** é um processo que roda `VACUUM` e `ANALYZE` **sozinho**, nas tabelas que acumularam mudanças.

> [!analogia] O robô aspirador
>
> Ele sai da base quando percebe sujeira. Numa quitinete, funciona de fábrica. Numa mansão, “espere 20% da casa ficar suja” significa **dez cômodos** imundos antes de ele começar. E desligá-lo porque faz barulho deixa você com a vassoura e a casa inteira.

```animacao
robo-aspirador
```

## Quando ele começa

```text
limite = 50 + 20% das linhas da tabela
```

| Linhas | Começa com |
| --- | --- |
| 1.000 | 250 mortas |
| 1 milhão | 200 mil |
| 1 bilhão | 200 milhões, com um teto de 100 milhões |

O teto (`autovacuum_vacuum_max_threshold`) existe desde o PostgreSQL 18. Ainda assim, para tabela grande e agitada, é muita sujeira.

## Ajustar uma tabela

```sql
ALTER TABLE itens_pedido SET (
  autovacuum_vacuum_scale_factor = 0.02,   -- começa em 2%
  autovacuum_analyze_scale_factor = 0.01
);
```

Mais vezes, e cada vez menos trabalho.

## Está dando conta?

```sql
SELECT relname AS tabela, n_live_tup AS vivas, n_dead_tup AS mortas,
       last_autovacuum, autovacuum_count
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 5;
```

Muitas mortas e `last_autovacuum` antigo: ele não passou. Muitas mortas e ele passou **agora**: algo o impede de limpar.

## O que o impede de limpar

Ele só pode recolher o que **ninguém** pode querer ver. Procure:

- uma **transação antiga** aberta: `pg_stat_activity` com `xact_start` de horas atrás;
- um [replication slot](/conceitos/replication-slots) abandonado;
- uma réplica com `hot_standby_feedback` e uma consulta longa;
- uma transação preparada e esquecida: `pg_prepared_xacts`.

## Devagar demais?

Ele descansa de propósito, para não pesar. Com discos rápidos, dê mais fôlego:

| Parâmetro | Padrão | Efeito |
| --- | --- | --- |
| `autovacuum_vacuum_cost_limit` | 200 | Quanto trabalha antes de descansar |
| `autovacuum_max_workers` | 3 | Quantas tabelas ao mesmo tempo |
| `autovacuum_work_mem` | usa `maintenance_work_mem` | Memória de cada um |

O PostgreSQL 19 também passou a escolher primeiro as tabelas **mais necessitadas**, e pode limpar vários índices ao mesmo tempo (`autovacuum_max_parallel_workers`, desligado por padrão).

> [!nao] Desligar o autovacuum
>
> “Ele estava deixando o banco lento.” Três semanas depois, a tabela tem dez vezes o tamanho, e a limpeza de emergência começa na hora de pico, sem pedir licença.

> [!atencao] Fim de carga grande
>
> Acabou de inserir milhões de linhas? Rode `VACUUM ANALYZE` você mesmo. Não espere o robô acordar.
