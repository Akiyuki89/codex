> [!definicao]
>
> Uma conexão fica **presa** quando espera uma [trava](/conceitos/locks-no-postgresql) que outra segura. O trabalho é achar **a primeira da fila**, a que segura todo mundo.

> [!analogia] O carro parado no cruzamento
>
> Trinta carros buzinando. Tirar o **último** da fila não resolve, nem o do meio. É preciso andar até a frente e achar **quem parou**. Muitas vezes, o motorista desceu para comprar um café, com o motor ligado.

```animacao
carro-no-cruzamento
```

## Achar

```sql Sessão B
BEGIN;
UPDATE produtos SET estoque = 1 WHERE id = 1;
```

A sessão B alterou uma linha e **parou**, sem confirmar. Quem é ela?

```sql
SELECT state, left(query, 45) AS ultima_consulta, now() - xact_start > INTERVAL '0' AS transacao_aberta
FROM pg_stat_activity
WHERE state = 'idle in transaction' AND datname = current_database();
```

| state | ultima_consulta | transacao_aberta |
| --- | --- | --- |
| idle in transaction | BEGIN;<br>UPDATE produtos SET estoque = 1 WHERE  | true |

Com gente esperando, esta mostra cada par:

```sql
SELECT e.pid AS esperando, left(e.query, 40) AS quer_fazer,
       b.pid AS segurando, b.state AS estado, now() - b.xact_start AS aberta_ha
FROM pg_stat_activity e
JOIN pg_stat_activity b ON b.pid = ANY (pg_blocking_pids(e.pid));
```

O `segurando` que **não aparece** na coluna `esperando` é o carro da frente.

## Soltar

```sql
SELECT pg_cancel_backend(1234);      -- 1º: cancela a consulta em andamento
SELECT pg_terminate_backend(1234);   -- 2º: derruba a conexão
```

Para `idle in transaction` não há consulta para cancelar: só o segundo funciona. A transação é **desfeita**, e a fila anda.

Antes, olhe **quem é**: `usename`, `application_name` e `client_addr`. Pode ser a migração do colega, no minuto 58 de 60.

> [!nao] kill -9 no processo
>
> Um `kill -9` num processo do PostgreSQL faz o servidor **inteiro** reiniciar em modo de recuperação, derrubando todos. Use sempre as funções acima.

## Não deixar acontecer

```sql
ALTER ROLE postgres SET idle_in_transaction_session_timeout = '5min';
ALTER ROLE postgres SET statement_timeout = '30s';
ALTER ROLE postgres RESET idle_in_transaction_session_timeout;
ALTER ROLE postgres RESET statement_timeout;
```

Troque `postgres` pelo usuário da aplicação (e, claro, sem os dois `RESET`).

| Parâmetro | Derruba |
| --- | --- |
| `statement_timeout` | Consulta longa demais |
| `lock_timeout` | Espera longa demais por uma trava |
| `idle_in_transaction_session_timeout` | Quem abriu e foi embora |
| `transaction_timeout` | A transação inteira, desde o PostgreSQL 17 |

> [!atencao] Dê nome aos carros
>
> Ponha `application_name=checkout` na string de conexão de cada serviço. No meio do incidente, “checkout está segurando” vale muito mais que “o processo 1234”.
