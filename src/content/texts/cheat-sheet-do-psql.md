> [!definicao]
>
> Uma página para deixar aberta enquanto você trabalha com o PostgreSQL. Comandos com `\` só funcionam no **psql**.

> [!analogia] O quadro de ferramentas
>
> Na oficina, cada chave tem o contorno desenhado na parede. Você não decora: **olha e pega**.

## Entrar e sair

| Comando | Faz |
| --- | --- |
| `psql -h host -U usuario -d banco` | Entra |
| `psql "postgresql://u@h/banco?sslmode=verify-full"` | Entra pela string |
| `psql -c 'SELECT 1'` | Roda e sai |
| `psql -f arquivo.sql -v ON_ERROR_STOP=1` | Roda um arquivo e para no erro |
| `\q` | Sai |

## Olhar em volta

| Comando | Mostra |
| --- | --- |
| `\l` | Bancos |
| `\c banco` | Troca de banco |
| `\dn` | Schemas |
| `\dt` e `\dt+` | Tabelas, e com o tamanho |
| `\d tabela` | Colunas, índices, regras |
| `\di`, `\dv`, `\dm` | Índices, views, views materializadas |
| `\df` e `\sf nome` | Funções, e o código de uma |
| `\du` | Roles |
| `\dp tabela` | Permissões |
| `\dx` | Extensões |

## Trabalhar melhor

| Comando | Faz |
| --- | --- |
| `\x auto` | Uma coluna por linha, quando não cabe |
| `\timing` | Mostra o tempo de cada consulta |
| `\e` | Abre a última consulta no editor |
| `\i arquivo.sql` | Executa um arquivo |
| `\watch 2` | Repete a consulta a cada 2 segundos |
| `\copy t FROM 'a.csv' CSV HEADER` | Importa da sua máquina |
| `\gset` | Guarda o resultado em variáveis |
| `\h ALTER TABLE` | Ajuda de um comando SQL |
| `\?` | Ajuda dos comandos com barra |

Ponha no seu `~/.psqlrc`:

```text
\x auto
\timing on
\pset null '(nulo)'
\set ON_ERROR_ROLLBACK interactive
\set HISTSIZE 10000
```

## Tipos para o dia a dia

| Para | Use |
| --- | --- |
| Id | `BIGINT GENERATED ALWAYS AS IDENTITY` ou `UUID DEFAULT uuidv7()` |
| Texto | `TEXT`, com `CHECK` se houver limite |
| Dinheiro | `NUMERIC(12, 2)` |
| Instante | `TIMESTAMPTZ` |
| Só o dia | `DATE` |
| Flexível | `JSONB` |

## Moldes

```sql Tabela
CREATE TABLE assinaturas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes (id),
  plano TEXT NOT NULL CHECK (plano IN ('básico', 'pro')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX assinaturas_cliente_id_idx ON assinaturas (cliente_id);
```

```sql Gravar ou atualizar
INSERT INTO clientes (nome, email) VALUES ('Ana Lima', 'ana@exemplo.com')
ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome
RETURNING id;
```

```sql O mais recente de cada
SELECT DISTINCT ON (cliente_id) cliente_id, id, criado_em
FROM pedidos ORDER BY cliente_id, criado_em DESC, id DESC;
```

```sql Pegar uma tarefa da fila
SELECT id FROM pedidos WHERE status = 'aberto' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```

```sql Índice sem parar as gravações
CREATE INDEX CONCURRENTLY pedidos_status_idx ON pedidos (status) WHERE status = 'aberto';
```

## Cópias

```bash
pg_dump -Fc -d loja -f loja.dump            # um banco
pg_restore -d nova -j 4 --exit-on-error loja.dump
pg_dumpall --globals-only -f globais.sql    # os roles
```

> [!atencao] O asterisco no prompt
>
> `loja=*#` quer dizer que há uma transação **aberta**. `loja=!#`, que ela falhou e espera um `ROLLBACK`. Olhe o prompt antes de ir almoçar.
