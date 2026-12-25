```text
FATAL: database files are incompatible with server
DETAIL: The data directory was initialized by PostgreSQL version 17,
        which is not compatible with this version 18.
```

- **Versão menor** (17.5 para 17.6): troque a tag e recrie.
- **Versão maior** (17 para 18): o formato no disco muda, e os dados precisam de mudança.

```animacao
troca-de-versao-do-banco
```

## Passo a passo

```bash
# 1. pare a aplicação e tire uma cópia lógica
docker compose stop api
docker compose exec db pg_dumpall -U app > tudo.sql
docker compose stop db
```

```yaml 2. no compose.yaml: versão e volume novos
services:
  db:
    image: postgres:18
    volumes:
      - pg18-dados:/var/lib/postgresql
volumes:
  pg-dados:
  pg18-dados:
```

```bash
# 3. suba o novo, restaure e confira
docker compose up -d --wait db
docker compose exec -T db psql -U app -d postgres < tudo.sql
docker compose exec db psql -U app -d loja -c '\dt'
docker compose up -d api
```

O `-T` desliga o terminal, para o arquivo entrar sem alteração.

> [!dominio]
>
> O volume antigo é a sua volta. Só apague depois de alguns dias com tudo certo.

> [!atencao] Banco grande
>
> Dump e restore de centenas de gigabytes levam horas. Aí entram o `pg_upgrade` ou a replicação lógica, com ensaio antes.

> [!nao] `postgres:latest`
>
> Um `docker compose pull` inocente traz a versão maior nova, e o banco não sobe. Escreva `postgres:18`.
