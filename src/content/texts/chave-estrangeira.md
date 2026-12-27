> [!definicao]
>
> A **chave estrangeira** (*foreign key*, ou FK) é uma coluna que guarda a **chave primária de outra tabela**. O banco garante que o número aponte para uma linha **que existe**.

> [!analogia] O crachá de visitante
>
> O crachá diz “visita do apartamento 302”. A portaria só imprime se **existe** um 302. E o prédio não pode demolir o 302 enquanto houver visita lá dentro. Alguém precisa decidir o que fazer com o visitante antes.

```animacao
cracha-de-visitante-do-banco
```

## As duas proteções

**Não aponta para o nada:**

```sql
INSERT INTO pedidos (cliente_id) VALUES (999);
```

```text
ERROR: insert or update on table "pedidos" violates foreign key constraint "pedidos_cliente_id_fkey"
DETAIL: Key (cliente_id)=(999) is not present in table "clientes".
```

**Não deixa órfãos:**

```sql
DELETE FROM clientes WHERE id = 1;
```

```text
ERROR: update or delete on table "clientes" violates foreign key constraint "pedidos_cliente_id_fkey" on table "pedidos"
DETAIL: Key (id)=(1) is still referenced from table "pedidos".
```

A Ana tem pedidos. Se ela sumisse, eles seriam pedidos de ninguém.

## Como se cria

```sql
CREATE TABLE pedidos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes (id)
);
```

`REFERENCES clientes (id)` é a ligação inteira.

## O que acontece quando o “pai” é apagado

Você decide, ao criar a chave:

| Regra | Ao apagar o cliente | Use para |
| --- | --- | --- |
| `NO ACTION` ou `RESTRICT` | **Proíbe**, se houver pedidos. É o padrão | Quase tudo |
| `ON DELETE CASCADE` | Apaga os pedidos junto | Partes que não vivem sozinhas, como itens |
| `ON DELETE SET NULL` | Deixa o campo vazio | Ligação opcional, como “vendedor responsável” |

```sql
ALTER TABLE itens_pedido
  DROP CONSTRAINT itens_pedido_pedido_id_fkey,
  ADD CONSTRAINT itens_pedido_pedido_id_fkey
    FOREIGN KEY (pedido_id) REFERENCES pedidos (id) ON DELETE CASCADE;

DELETE FROM pedidos WHERE id = 1;

SELECT count(*) AS itens_do_pedido_1 FROM itens_pedido WHERE pedido_id = 1;
```

| itens_do_pedido_1 |
| --- |
| 0 |

> [!atencao] CASCADE é uma fila de dominós
>
> Se `clientes` derruba `pedidos`, que derruba `itens`, um `DELETE` em um cliente apaga anos de histórico. Use só quando o filho **não faz sentido** sem o pai.

## O índice que falta

O banco cria índice na chave primária. Na estrangeira, **quase nenhum cria**: PostgreSQL, SQL Server e Oracle não criam. O MySQL cria.

Sem ele, buscar os pedidos de um cliente, ou apagar um cliente, faz o banco ler a tabela de pedidos inteira:

```sql
CREATE INDEX ON pedidos (cliente_id);
```

## Vale a pena? Não deixa lento?

Cada gravação tem uma conferência a mais, e o custo é pequeno. Em troca, você nunca vai precisar escrever um robô para caçar pedidos sem dono. Dado quebrado é mais caro do que uma conferência.
