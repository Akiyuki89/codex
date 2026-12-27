> [!definicao]
>
> O **painel** junta os números das [visões de estatísticas](/conceitos/visoes-de-estatisticas) ao longo do tempo. O **alerta** chama alguém quando um deles exige ação.

> [!analogia] O monitor do hospital
>
> A tela mostra dez números. O **apito** só toca para os que matam. Se apitasse a cada batimento mais rápido, a enfermeira desligaria o som, e no dia sério ninguém ouviria.

```animacao
monitor-do-hospital
```

## O que mostrar

| Grupo | Métrica | De onde |
| --- | --- | --- |
| Uso | Conexões por estado, transações por segundo | `pg_stat_activity`, `pg_stat_database` |
| Rapidez | Tempo médio e total das consultas | `pg_stat_statements` |
| Travas | Conexões esperando, transação mais antiga | `pg_stat_activity` |
| Réplica | Atraso em segundos e em bytes | `pg_stat_replication` |
| Faxina | Linhas mortas, idade das transações | `pg_stat_user_tables`, `pg_database` |
| Diário | Tamanho preso por slot, falhas de arquivamento | `pg_replication_slots`, `pg_stat_archiver` |
| Máquina | **Disco livre**, processador, memória | Sistema operacional |

O caminho comum: `postgres_exporter` lê, o [Prometheus guarda, e o Grafana desenha](/tecnologias/prometheus-grafana).

## O que merece um alerta

| Alerta | Por quê |
| --- | --- |
| Disco acima de 80% | Cheio, o banco **para** |
| Conexões acima de 80% do limite | Logo ninguém mais entra |
| Transação aberta há mais de 30 minutos | Segura travas e a faxina |
| Slot inativo ou retendo muitos GB | [Vai encher o disco](/conceitos/replication-slots) |
| Arquivamento de WAL falhando | Você está **sem** backup recente |
| Réplica com atraso de minutos | A troca de emergência perderia dados |
| Idade das transações acima de 1 bilhão | [Risco de parada](/conceitos/vacuum) |
| O backup de hoje não aconteceu | Silêncio também é falha |

São pontos de partida. Olhe duas semanas do **seu** sistema antes de fixar os números.

## Uma consulta de saúde

```sql
SELECT (SELECT count(*) FROM pg_stat_activity WHERE backend_type = 'client backend') AS conexoes,
       current_setting('max_connections')::int AS limite,
       (SELECT count(*) FROM pg_stat_activity WHERE wait_event_type = 'Lock') AS esperando_trava,
       (SELECT coalesce(max(now() - xact_start), INTERVAL '0') > INTERVAL '30 min' FROM pg_stat_activity WHERE backend_type = 'client backend') AS transacao_antiga,
       (SELECT max(age(datfrozenxid)) < 1000000000 FROM pg_database) AS idade_ok;
```

> [!nao] Cinquenta gráficos
>
> Na hora do incidente, ninguém sabe qual olhar. Uma tela de **oito** números, na ordem em que você os investigaria.

> [!atencao] O painel que não mostra o culpado
>
> Quando o alerta toca às 3h, o problema costuma já ter passado. Registre `pg_stat_activity` a cada poucos segundos em algum lugar. Só assim, na manhã seguinte, você descobre **qual** consulta estava rodando.
