> [!definicao]
>
> Uma **extensão** é um pacote que se instala **dentro** do banco e acrescenta tipos, funções ou índices, sem trocar o PostgreSQL.

> [!analogia] Os acessórios da batedeira
>
> A batedeira é uma só. Encaixe o **gancho** e ela sova pão. Encaixe o **moedor** e ela faz carne moída. Você não compra outra máquina, e não guarda na bancada acessórios que não usa.

```animacao
acessorios-da-batedeira
```

## Instalar

```sql
CREATE EXTENSION IF NOT EXISTS citext;
SELECT extname AS extensao, extversion AS versao FROM pg_extension ORDER BY 1;
```

| extensao | versao |
| --- | --- |
| citext | 1.8 |
| plpgsql | 1.0 |

Quais estão disponíveis na sua instalação: `SELECT name, comment FROM pg_available_extensions;`

## As que mais aparecem

| Extensão | Faz | Vem junto? |
| --- | --- | --- |
| [pg_stat_statements](/conceitos/pg-stat-statements) | Placar das consultas | Sim |
| [pg_trgm](/conceitos/busca-textual-e-pg-trgm) | Busca aproximada em textos | Sim |
| `citext` | Texto que ignora maiúsculas | Sim |
| `pgcrypto` | Criptografia e hashes | Sim |
| `unaccent` | Tira acentos | Sim |
| `postgres_fdw` | Consulta **outro** PostgreSQL | Sim |
| [pgvector](/conceitos/pgvector) | Vetores, para busca por sentido | Não |
| [PostGIS](/conceitos/postgis-e-timescaledb) | Mapas | Não |
| [TimescaleDB](/conceitos/postgis-e-timescaledb) | Séries temporais | Não |
| `pg_cron` | Agenda tarefas | Não |

## citext

```sql
CREATE TABLE contas (email CITEXT UNIQUE);
INSERT INTO contas VALUES ('Ana@Exemplo.com');
SELECT email FROM contas WHERE email = 'ana@exemplo.com';
```

| email |
| --- |
| Ana@Exemplo.com |

Guarda como foi escrito e compara sem ligar para maiúsculas.

## pgcrypto

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
SELECT crypt('segredo', guardada) = guardada AS senha_confere
FROM (SELECT crypt('segredo', gen_salt('bf', 10)) AS guardada) t;
```

| senha_confere |
| --- |
| true |

Funciona, mas a senha passa em texto até o banco e pode ir parar no log. Prefira calcular o hash **na aplicação**.

## As que você não precisa mais

- **`uuid-ossp`** — `gen_random_uuid()` e `uuidv7()` já são do próprio PostgreSQL.
- **`hstore`** — chave e valor simples. O [JSONB](/conceitos/jsonb) faz isso e muito mais.

## Atualizar

Depois de trocar a versão do PostgreSQL ou do pacote: `ALTER EXTENSION citext UPDATE;`. Ela **não** se atualiza sozinha.

> [!atencao] Cada peça é um compromisso
>
> Extensão de fora precisa ter versão para o **próximo** PostgreSQL, ou segura a sua atualização. Antes de adotar, veja se o projeto está vivo e se a sua nuvem o oferece.
