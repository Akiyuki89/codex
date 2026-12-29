> [!definicao]
>
> O PostgreSQL, o Redis e o Nginx não têm uma página `/metrics` própria. Para cada um existe um **exporter** mantido e conhecido, que liga em minutos.

> [!analogia] Três médicos, três exames
>
> O cardiologista mede **pressão**, o dentista olha os **dentes**, o oftalmologista testa a **visão**. Nenhum pede o mesmo exame. O banco sofre por conexão, o Redis por memória, e o Nginx por fila. Medir a mesma coisa nos três não ajuda nenhum deles.

```animacao
tres-medicos-tres-exames
```

## PostgreSQL

Primeiro, um usuário que só **lê estatísticas**. O papel `pg_monitor` já vem pronto para isso:

```sql
CREATE USER observador PASSWORD 'troque-esta-senha';
GRANT pg_monitor TO observador;
```

Depois, o exporter. A senha vai em variáveis, e não na linha de comando, que fica visível para outros usuários da máquina:

```bash
export DATA_SOURCE_URI='banco:5432/loja?sslmode=require'
export DATA_SOURCE_USER=observador
export DATA_SOURCE_PASS_FILE=/run/secrets/senha_observador
postgres_exporter
```

**Quantas conexões, do total permitido?** É a queda mais comum de um banco:

```promql
sum(pg_stat_database_numbackends) / scalar(pg_settings_max_connections)
```

```text resposta
{} => 0.02
```

**O cache está funcionando?** Que parte das leituras veio da memória, sem ir ao disco:

```promql
sum(pg_stat_database_blks_hit)
  /
sum(pg_stat_database_blks_hit + pg_stat_database_blks_read)
```

```text resposta
{} => 0.9948746732050279
```

Em sistemas de venda, espera-se acima de 0,99. Uma queda pode indicar pouca memória, ou uma consulta nova varrendo a tabela inteira.

Também valem um painel:

| Métrica | O que ela conta |
| --- | --- |
| `pg_locks_count` | bloqueios, quem espera por quem |
| `pg_stat_database_deadlocks` | brigas que o banco encerrou à força |
| `pg_replication_lag_seconds` | atraso da cópia |
| `pg_stat_user_tables_n_dead_tup` | linhas mortas, esperando limpeza |
| `pg_database_size_bytes` | tamanho |

Para saber **qual consulta** pesa, o lugar é a extensão `pg_stat_statements`. O exporter consegue ler, com um limite para não criar milhares de séries.

## Redis

```bash
REDIS_ADDR=redis://cache:6379 redis_exporter
```

```text saída
redis_connected_clients 1
redis_evicted_keys_total 0
redis_memory_max_bytes 0
redis_memory_used_bytes 2.08616e+06
redis_up 1
```

O `memory_max_bytes` em **0** quer dizer “sem limite”. Um Redis assim cresce até derrubar a máquina. Configure `maxmemory`.

**Ele está ajudando?** Que parte das buscas encontrou a resposta:

```promql
rate(redis_keyspace_hits_total[5m])
  /
(rate(redis_keyspace_hits_total[5m]) + rate(redis_keyspace_misses_total[5m]))
```

No nosso Redis de testes, desde que ele ligou:

```text resposta
{instance="localhost:9121", job="redis"} => 0.9818514847623748
```

Fique de olho em `redis_evicted_keys_total`. É a quantidade de chaves **expulsas** por falta de espaço. Se for uma fila de tarefas, e não um cache, uma chave expulsa é trabalho perdido.

## Nginx

A versão gratuita mostra pouco, e só se você pedir. No Nginx:

```nginx
server {
  listen 127.0.0.1:8088;
  location = /estado { stub_status; }
}
```

```bash
nginx-prometheus-exporter --nginx.scrape-uri=http://localhost:8088/estado
```

```text saída
nginx_connections_accepted 303
nginx_connections_active 1
nginx_connections_handled 303
nginx_connections_reading 0
nginx_connections_waiting 0
nginx_connections_writing 1
nginx_http_requests_total 312
nginx_up 1
```

Dá para calcular os pedidos por segundo e ver conexões:

```promql
rate(nginx_http_requests_total[5m])
```

E que parte deu erro? E quanto demorou? Isso **não está aqui**. Só a versão paga conta por status. As saídas são tirar esses números do log de acesso, com o Loki, ou medir na própria aplicação.

Um sinal útil: `accepted` maior que `handled`. A diferença são conexões recusadas por falta de vaga.

## Em qualquer um dos três

1. Exporter perto do serviço, um para cada.
2. Usuário próprio, só leitura.
3. Alerta com a métrica própria: `pg_up == 0`, `redis_up == 0`, `nginx_up == 0`.
4. Um painel pronto da comunidade para começar. Depois, corte o que ninguém olha.

> [!nao] Alertar por todas as métricas que chegam
>
> O exporter do PostgreSQL entrega centenas. Três alertas bastam para começar: fora do ar, conexões acima de 80% e cópia atrasada.

> [!atencao] Consulta de monitoramento também pesa
>
> Uma pergunta pesada feita a cada 15 segundos vira carga. Se criar consultas suas no exporter, meça quanto elas custam ao banco.
