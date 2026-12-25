```yaml compose.yaml
services:
  db:
    image: postgres:18
    restart: unless-stopped
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: dev
      POSTGRES_DB: loja
    volumes:
      - pg-dados:/var/lib/postgresql
      - ./initdb:/docker-entrypoint-initdb.d:ro
    ports: ["127.0.0.1:5432:5432"]
    shm_size: 256mb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d loja"]
      interval: 5s
      retries: 10

volumes:
  pg-dados:
```

## Onde cada um guarda

| Banco | Pasta do volume | Teste de saúde |
| --- | --- | --- |
| PostgreSQL 18+ | `/var/lib/postgresql` | `pg_isready` |
| PostgreSQL até 17 | `/var/lib/postgresql/data` | `pg_isready` |
| MySQL | `/var/lib/mysql` | `mysqladmin ping` |
| MongoDB | `/data/db` | `mongosh --eval "db.adminCommand('ping')"` |
| Redis e Valkey | `/data` | `redis-cli ping` ou `valkey-cli ping` |

## O script que só roda uma vez

Arquivos `.sql` e `.sh` em `/docker-entrypoint-initdb.d` rodam em ordem alfabética, **só quando o volume está vazio**.

> [!atencao] "Mudei a senha no Compose e não adiantou"
>
> Mesma regra: `POSTGRES_PASSWORD` só vale na criação. Depois, mude dentro do banco, com `ALTER USER`. Em desenvolvimento, dá para zerar com `docker compose down -v`.

> [!atencao] `shm_size`
>
> O padrão é 64 MB. Consultas paralelas grandes falham com `could not resize shared memory segment`.

> [!nao] Dois containers no mesmo volume
>
> O banco não divide a pasta com outro processo. Réplica se faz com a replicação do próprio banco.

## E em produção?

Roda bem, e o Docker não é o problema. O trabalho está em backup, atualização, réplica e monitoração. Se ninguém do time vai cuidar disso, um **serviço gerenciado**, como o RDS, sai mais barato.
