> [!definicao]
>
> Um **role** é uma identidade no PostgreSQL. Ele pode ser uma **pessoa**, um **programa** ou um **grupo**. `CREATE USER` é só um `CREATE ROLE` que já nasce podendo entrar.

> [!analogia] O crachá e o cargo
>
> O **crachá** com foto abre a porta: é o role com `LOGIN`. O **cargo**, “cozinheiro”, não passa na catraca sozinho, mas diz o que se pode fazer lá dentro. Pendure o cargo no crachá, e a pessoa ganha os poderes dele.

```animacao
cracha-e-cargo
```

## Criar

```sql
CREATE ROLE leitura;                                   -- o cargo
CREATE ROLE app_loja LOGIN PASSWORD 'troque-esta';     -- o crachá
GRANT leitura TO app_loja;                             -- cargo no crachá

GRANT USAGE ON SCHEMA public TO leitura;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO leitura;

SET ROLE app_loja;
SELECT count(*) FROM clientes;
```

| count |
| --- |
| 5 |

O `app_loja` não recebeu nada diretamente. Ele **herdou** do cargo.


## Os poderes especiais

| Atributo | Permite |
| --- | --- |
| `LOGIN` | Entrar |
| `CREATEDB` | Criar bancos |
| `CREATEROLE` | Criar outros roles |
| `REPLICATION` | Copiar o banco inteiro, para réplicas |
| `BYPASSRLS` | Ignorar a [segurança por linha](/conceitos/row-level-security) |
| `SUPERUSER` | **Tudo**, sem perguntar |

## Os cargos que já vêm prontos

O PostgreSQL traz grupos para tarefas comuns, e assim ninguém precisa ser superusuário:

- **`pg_read_all_data`** — lê todas as tabelas. Bom para backup e análise.
- **`pg_monitor`** — vê as estatísticas. Bom para o painel.
- **`pg_signal_backend`** — cancela consultas dos outros.

## Trocar a senha

No `psql`, use `\password app_loja`. Ele pede a senha e a envia **já embaralhada**. Com `ALTER ROLE ... PASSWORD '...'`, a senha em texto puro pode ficar no histórico e no log.

> [!nao] A aplicação como postgres
>
> Funciona no primeiro dia. E, no dia da invasão, o invasor pode apagar bancos, ler arquivos do servidor e executar programas.

> [!sim] Um role por papel
>
> `dono` cria as tabelas nas migrações, `app` grava e lê, `leitura` só lê.

> [!atencao] Role vale para a instalação toda
>
> O role não pertence a um banco: ele existe em **todos**. O que muda de banco para banco são as permissões.
