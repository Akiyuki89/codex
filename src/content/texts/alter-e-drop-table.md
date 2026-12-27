> [!definicao]
>
> `ALTER TABLE` **muda** uma tabela que já existe. `DROP TABLE` a **destrói**. `TRUNCATE` a **esvazia**.

> [!analogia] Reforma com gente morando
>
> Criar a tabela foi construir num terreno vazio. Alterar é reformar com a família **dentro de casa**. Dá para fazer, mas você avisa, escolhe a hora e não derruba a parede em que o fogão está encostado.

```animacao
reforma-com-gente-dentro
```

## O que o ALTER faz

```sql
ALTER TABLE clientes ADD COLUMN pontos INTEGER NOT NULL DEFAULT 0;
ALTER TABLE clientes RENAME COLUMN criado_em TO cliente_desde;
ALTER TABLE clientes ALTER COLUMN cidade SET DEFAULT 'não informada';

SELECT nome, cliente_desde, pontos FROM clientes ORDER BY id LIMIT 2;
```

| nome | cliente_desde | pontos |
| --- | --- | --- |
| Ana | 2026-01-10 | 0 |
| Bia | 2026-02-03 | 0 |

| Quero | Comando depois de `ALTER TABLE t` |
| --- | --- |
| Coluna nova | `ADD COLUMN c TIPO` |
| Tirar coluna | `DROP COLUMN c` |
| Mudar o nome | `RENAME COLUMN a TO b` |
| Mudar o tipo | `ALTER COLUMN c TYPE novo` |
| Tornar obrigatória | `ALTER COLUMN c SET NOT NULL` |
| Pôr uma regra | `ADD CONSTRAINT nome CHECK (...)` |

## A coluna obrigatória e as linhas antigas

```sql
ALTER TABLE produtos ADD COLUMN peso_em_gramas INTEGER NOT NULL;
```

```text
ERROR: column "peso_em_gramas" of relation "produtos" contains null values
```

Faz sentido: os 6 produtos que já existem ficariam com o peso vazio, e você disse que não pode. Saídas:

1. dar um `DEFAULT`; ou
2. criar a coluna **sem** `NOT NULL`, preencher as linhas e só depois exigir.

## Derrubar

```sql
DROP TABLE produtos;
```

```text
ERROR: cannot drop table produtos because other objects depend on it
DETAIL: constraint itens_pedido_produto_id_fkey on table itens_pedido depends on table produtos
```

O banco protegeu você: os itens dos pedidos apontam para produtos. `DROP TABLE produtos CASCADE` derruba **e** remove as ligações que dependem dela.

> [!nao] CASCADE por impaciência
>
> O comando não deixou, você pôs `CASCADE` e deixou. Ele não pergunta o que mais vai embora. Leia primeiro a lista do que depende da tabela.

## TRUNCATE ou DELETE?

| | `DELETE FROM t` | `TRUNCATE t` |
| --- | --- | --- |
| Aceita `WHERE` | Sim | Não |
| Velocidade em tabela grande | Linha a linha, lento | Quase instantâneo |
| Dispara gatilhos por linha | Sim | Não |
| Zera a numeração | Não | Só com `RESTART IDENTITY` |

## No sistema de verdade

Um `ALTER` pode **travar a tabela** enquanto roda, e renomear uma coluna quebra na hora todo programa que usa o nome antigo. Em produção, a mudança é feita em etapas pequenas. Veja [migrações sem parada](/conceitos/migracoes-sem-parada).
