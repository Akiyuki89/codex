> [!definicao]
>
> O **PgBouncer** é um programa que fica **entre** a aplicação e o PostgreSQL. Centenas de clientes se conectam a ele, e ele usa **poucas** conexões de verdade com o banco.

> [!analogia] A recepção do consultório
>
> Sessenta pessoas na sala de espera, cinco médicos. A recepção não dá um médico **para cada um** o dia todo: manda entrar quem está na vez, e o médico fica livre assim que a consulta acaba. Ninguém percebe que são só cinco.

```animacao
recepcao-do-consultorio
```

## Configurar

```ini pgbouncer.ini
[databases]
loja = host=10.0.1.11 port=5432 dbname=loja

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
default_pool_size = 5
max_client_conn = 500
max_prepared_statements = 200
```

A aplicação muda **só a porta**: de 5432 para 6432.

## Funciona?

Ligamos 60 clientes ao mesmo tempo, consultando sem parar, e olhamos o painel dele:

```text
pgbouncer=# SHOW POOLS;
 database |   user   | cl_active | cl_waiting | ... | sv_active
----------+----------+-----------+------------+-----+-----------
 loja     | postgres |         9 |         51 | ... |         5
```

**60** clientes, **5** conexões com o banco, nenhuma falha.

## Os três modos

| Modo | A conexão volta para a fila | Uso |
| --- | --- | --- |
| `session` | Quando o cliente **desconecta** | Compatível com tudo, economiza pouco |
| `transaction` | No fim de cada **transação** | **O mais usado** |
| `statement` | No fim de cada comando | Raro: proíbe transações |

## O que quebra no modo transação

Duas transações seguidas podem cair em conexões **diferentes**. Então não conte com nada que dure além da transação:

| Não use | Use |
| --- | --- |
| `SET fuso` solto | `SET LOCAL`, dentro da transação |
| Tabela temporária entre transações | Uma transação só, ou tabela comum |
| `LISTEN` | Conexão direta com o banco |
| `pg_advisory_lock` | `pg_advisory_xact_lock` |

Os comandos preparados do driver funcionam desde a versão 1.21, com `max_prepared_statements` acima de zero.

> [!nao] Migrações pelo PgBouncer
>
> Elas usam travas e comandos que duram a sessão. Aponte a ferramenta de migração **direto** para a porta 5432.

## Vigiar

`SHOW POOLS;` mostra `cl_waiting`, quem está esperando, e `maxwait`, há quantos segundos. Espera alta com o banco folgado: aumente o pool. Com o banco no limite: o problema são as [consultas](/conceitos/pg-stat-statements).

> [!atencao] Ele também cai
>
> Um PgBouncer só é um ponto único de falha. Rode um em cada servidor de aplicação, ou dois atrás de um balanceador. Na nuvem, RDS Proxy e similares cumprem o mesmo papel.
