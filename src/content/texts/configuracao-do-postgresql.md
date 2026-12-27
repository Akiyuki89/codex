> [!definicao]
>
> O comportamento do servidor é definido por **parâmetros**, guardados no `postgresql.conf`. Cada um pode ser visto e alterado também por SQL.

> [!analogia] Ajustar o carro
>
> Banco e espelho você ajusta **andando**. Trocar o óleo pede o **motor desligado**. E ninguém troca todas as peças de uma vez porque “li que era bom”: se o carro começar a falhar, você não sabe qual delas foi.

```animacao
ajustar-o-carro
```

## Mudar

```sql
ALTER SYSTEM SET log_min_duration_statement = '1s';
```

```sql
SELECT pg_reload_conf() AS recarregou;
```

| recarregou |
| --- |
| true |

Fica gravado em `postgresql.auto.conf`, que **vence** o `postgresql.conf`. Para desfazer: `ALTER SYSTEM RESET log_min_duration_statement`.


## Precisa reiniciar?

```sql
SELECT name, setting, unit, context FROM pg_settings
WHERE name IN ('work_mem', 'shared_buffers', 'log_min_duration_statement', 'autovacuum_naptime') ORDER BY name;
```

| name | setting | unit | context |
| --- | --- | --- | --- |
| autovacuum_naptime | 60 | s | sighup |
| log_min_duration_statement | -1 | ms | superuser |
| shared_buffers | 16384 | 8kB | postmaster |
| work_mem | 4096 | kB | user |

| `context` | Quer dizer |
| --- | --- |
| `user` | Qualquer sessão muda para si |
| `superuser` | Só superusuário, por sessão |
| `sighup` | Basta recarregar |
| `postmaster` | Só **reiniciando** |

E `pending_restart = true` mostra o que já foi mudado e está esperando.

## Do geral ao específico

O mais específico vence:

**Quem ganha**

```fluxo
postgresql.conf e ALTER SYSTEM
ALTER DATABASE loja SET ...
ALTER ROLE relatorios SET ...
SET, na sessão
SET LOCAL, na transação
```

## Os primeiros da fila

Num servidor novo, estes dão o maior retorno:

| Parâmetro | Sugestão inicial | Leia |
| --- | --- | --- |
| `shared_buffers` | 25% da memória | [Memória](/conceitos/memoria-do-postgresql) |
| `effective_cache_size` | 75% da memória | [Memória](/conceitos/memoria-do-postgresql) |
| `max_wal_size` | 4 a 16 GB | [Checkpoints](/conceitos/checkpoints) |
| `random_page_cost` | 1.1 em SSD | [Disco](/conceitos/disco-e-planner) |
| `idle_in_transaction_session_timeout` | `5min` | [Conexões presas](/conceitos/locks-e-conexoes-presas) |
| `log_min_duration_statement` | `1s` | Mostra as lentas no log |
| `shared_preload_libraries` | `pg_stat_statements` | [Placar](/conceitos/pg-stat-statements) |

O site PGTune monta um ponto de partida a partir da memória e do número de núcleos.

> [!nao] Copiar a configuração de um blog
>
> Ela foi feita para outra máquina, outra versão e outro uso. Alguns parâmetros de artigos antigos nem existem mais.

> [!atencao] Nenhum ajuste salva a consulta ruim
>
> Um índice que faltava pode render mil vezes. Um parâmetro bem ajustado, talvez um terço. Comece pelas [consultas](/conceitos/receita-para-query-lenta).
