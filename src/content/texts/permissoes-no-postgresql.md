> [!definicao]
>
> Para ler uma tabela, um [role](/conceitos/roles-no-postgresql) precisa passar por **três portas**: a do **banco** (`CONNECT`), a do **schema** (`USAGE`) e a da **tabela** (`SELECT`).

> [!analogia] Prédio, andar e sala
>
> Você tem a chave da **sala** 302. Mas não passa na **portaria** e o elevador não para no **terceiro andar**. A chave certa não adianta sem as outras duas.

```animacao
tres-portas
```

## Um usuário de leitura completo

```sql
CREATE ROLE relatorios LOGIN PASSWORD 'troque-esta';

GRANT USAGE ON SCHEMA public TO relatorios;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO relatorios;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO relatorios;
```

A terceira linha é a que todo mundo esquece. Ela vale para as tabelas **criadas depois**:

```sql
CREATE TABLE tabela_de_amanha (id INTEGER);
SET ROLE relatorios;
SELECT count(*) FROM tabela_de_amanha;
```

| count |
| --- |
| 0 |


Atenção: ela só vale para tabelas criadas pelo **mesmo role** que rodou o comando. Se outro cria, use `ALTER DEFAULT PRIVILEGES FOR ROLE dono ...`.

## Quem pode o quê

```sql
SELECT grantee AS quem, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS pode
FROM information_schema.role_table_grants
WHERE table_name = 'clientes' GROUP BY grantee ORDER BY grantee;
```

| quem | pode |
| --- | --- |
| postgres | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| relatorios | SELECT |

No `psql`, `\dp clientes` mostra o mesmo em letras: `r` ler, `a` inserir, `w` alterar, `d` apagar.

## Três papéis por sistema

| Role | Faz | Usado por |
| --- | --- | --- |
| `loja_dono` | Cria e altera tabelas | Só a migração, no deploy |
| `loja_app` | Lê e grava | A aplicação |
| `loja_leitura` | Só lê | Painéis e pessoas |

```sql
CREATE ROLE loja_app LOGIN PASSWORD 'troque-esta';
GRANT USAGE ON SCHEMA public TO loja_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO loja_app;

SET ROLE loja_app;
```

```sql
DROP TABLE clientes;
```

```text
ERROR: must be owner of table clientes
```


Uma [injeção de SQL](/conceitos/sql-injection) nesse usuário não consegue apagar a tabela.

## Função que empresta a chave

`SECURITY DEFINER` faz a função rodar com os poderes de quem a **criou**. Serve para liberar **uma** ação, sem abrir a tabela:

```sql
CREATE FUNCTION trocar_cidade(p_id INTEGER, p_cidade TEXT) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp
BEGIN ATOMIC
  UPDATE clientes SET cidade = p_cidade WHERE id = p_id;
END;
REVOKE ALL ON FUNCTION trocar_cidade FROM PUBLIC;
```

Fixe **sempre** o `search_path`, ou alguém pode enganá-la com uma tabela de mesmo nome.

> [!atencao] O PUBLIC é todo mundo
>
> `PUBLIC` é um grupo invisível a que todos pertencem. Função nova nasce executável por `PUBLIC`, e todo banco nasce com `CONNECT` para ele. Num servidor compartilhado: `REVOKE CONNECT ON DATABASE loja FROM PUBLIC`.
