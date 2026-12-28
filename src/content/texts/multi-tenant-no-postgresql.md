> [!definicao]
>
> Um sistema **multi-tenant** atende vários clientes (*tenants*) com a mesma aplicação. No PostgreSQL, há três formas de separar os dados: **banco** por cliente, **schema** por cliente ou **tabelas compartilhadas** com uma coluna `tenant_id`.

> [!analogia] Casa, apartamento ou república
>
> **Casa** própria: ninguém ouve ninguém, e cada uma paga o próprio telhado. **Apartamento**: paredes separam, e o encanamento é comum. **República**: todos na mesma geladeira, com **nome no pote**. É o mais barato, desde que ninguém coma o pote errado.

```animacao
casa-apartamento-republica
```

## Lado a lado

| | Banco | Schema | `tenant_id` |
| --- | --- | --- | --- |
| Isolamento | Forte | Médio | Depende da aplicação e da [RLS](/conceitos/row-level-security) |
| Mil clientes | Mil bancos para migrar | Mil cópias das tabelas | **Sem esforço** |
| Restaurar só um cliente | Direto | Razoável | Trabalhoso |
| Relatório entre todos | Difícil | Difícil | Direto |
| Um cliente pesado atrapalha | Menos | Sim | Sim |
| Conexões | Um pool por banco | Um pool | Um pool |

## O modelo compartilhado, bem feito

```sql
CREATE TABLE tenants (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE projetos (
  tenant_id INTEGER NOT NULL REFERENCES tenants (id),
  id BIGINT GENERATED ALWAYS AS IDENTITY,
  nome TEXT NOT NULL,
  PRIMARY KEY (tenant_id, id)
);
CREATE TABLE cartoes (
  tenant_id INTEGER NOT NULL,
  id BIGINT GENERATED ALWAYS AS IDENTITY,
  projeto_id BIGINT NOT NULL,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, projeto_id) REFERENCES projetos (tenant_id, id)
);
INSERT INTO tenants VALUES (1, 'Padaria'), (2, 'Oficina');
INSERT INTO projetos (tenant_id, nome) VALUES (1, 'Cardápio'), (2, 'Estoque');
```

O detalhe valioso é a chave **composta**: um cartão da Oficina não consegue apontar para um projeto da Padaria, nem por erro de programação.

```sql
INSERT INTO cartoes (tenant_id, projeto_id) VALUES (2, 1);
```

```text
ERROR: insert or update on table "cartoes" violates foreign key constraint "cartoes_tenant_id_projeto_id_fkey"
DETAIL: Key (tenant_id, projeto_id)=(2, 1) is not present in table "projetos".
```

E o `tenant_id` **primeiro** no índice deixa toda consulta de um cliente rápida.

## A segunda trava

Com a RLS, o banco filtra mesmo que alguém esqueça o `WHERE`:

```sql
ALTER TABLE projetos ENABLE ROW LEVEL SECURITY;
CREATE POLICY por_tenant ON projetos USING (tenant_id = (SELECT current_setting('app.tenant', true)::int));
CREATE ROLE app_saas;
GRANT SELECT ON projetos TO app_saas;

BEGIN;
SET LOCAL ROLE app_saas;
SET LOCAL app.tenant = '1';
SELECT nome FROM projetos;
```

| nome |
| --- |
| Cardápio |


## Como escolher

> [!sim] Compartilhado
>
> Muitos clientes pequenos, preço baixo. É o caso da maioria.

> [!sim] Banco por cliente
>
> Poucos clientes grandes, contrato que **exige** separação, ou dados em países diferentes.

> [!sim] Misto
>
> Todos no compartilhado, e o gigante ganha o próprio banco.

> [!nao] Schema por cliente com 3 mil clientes
>
> São 3 mil vezes cada tabela. A migração leva horas, o backup sofre, e o catálogo do banco incha.

> [!atencao] Pense na saída
>
> Um dia um cliente vai pedir “todos os meus dados” ou “apague tudo”. No compartilhado, isso é uma consulta com `tenant_id` em **todas** as tabelas. Garanta que a coluna exista em todas, desde o primeiro dia.
