> [!definicao]
>
> As **operações de conjunto** combinam o resultado de duas consultas **uma embaixo da outra**: tudo (`UNION`), só o que é comum (`INTERSECT`) ou só o que sobra (`EXCEPT`).

> [!analogia] As figurinhas
>
> Você e um amigo juntam os álbuns. `UNION`: todas as figuras que **algum** dos dois tem. `INTERSECT`: as que **os dois** têm, boas para trocar. `EXCEPT`: as que **você** tem e ele não.

```animacao
figurinhas
```

## JOIN deita, UNION empilha

- **`JOIN`** acrescenta **colunas**.
- **`UNION`** acrescenta **linhas**.

```sql
SELECT nome, 'cliente' AS papel FROM clientes WHERE cidade = 'Recife'
UNION ALL
SELECT nome, 'funcionário' FROM funcionarios WHERE setor = 'Vendas'
ORDER BY papel, nome;
```

| nome | papel |
| --- | --- |
| Ana | cliente |
| Caio | cliente |
| Leo | funcionário |
| Otto | funcionário |
| Paula | funcionário |

**As regras:** a mesma **quantidade** de colunas, tipos que combinem e **na mesma ordem**. O nome das colunas vem da primeira consulta. O `ORDER BY` fica só no fim e vale para tudo.

## UNION ou UNION ALL?

```sql
SELECT count(*) AS com_all FROM (
  SELECT cliente_id FROM pedidos WHERE status = 'pago'
  UNION ALL
  SELECT cliente_id FROM pedidos WHERE status = 'aberto'
) t;

SELECT cliente_id FROM pedidos WHERE status = 'pago'
UNION
SELECT cliente_id FROM pedidos WHERE status = 'aberto'
ORDER BY cliente_id;
```

| cliente_id |
| --- |
| 1 |
| 2 |

Com `UNION ALL`, seriam 4 linhas. Com `UNION`, os clientes 1 e 2 aparecem uma vez cada.

> [!sim] Prefira UNION ALL
>
> Para tirar repetidos, o banco precisa comparar tudo com tudo. Se você sabe que não há repetição, ou não se importa, `ALL` poupa esse trabalho.

## O que há em comum e o que sobra

Produtos vendidos em março **e também** em abril:

```sql
SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id
WHERE p.criado_em < '2026-04-01'
INTERSECT
SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id
WHERE p.criado_em >= '2026-04-01'
ORDER BY produto_id;
```

| produto_id |
| --- |
| 1 |
| 2 |

Vendidos em março e **não** em abril:

```sql
SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id
WHERE p.criado_em < '2026-04-01'
EXCEPT
SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id
WHERE p.criado_em >= '2026-04-01'
ORDER BY produto_id;
```

| produto_id |
| --- |
| 3 |
| 4 |
| 5 |

## Um truque de detetive

Duas tabelas deveriam ser iguais. São? Se as duas consultas abaixo voltarem **vazias**, sim:

```sql
SELECT * FROM antiga EXCEPT SELECT * FROM nova;
SELECT * FROM nova EXCEPT SELECT * FROM antiga;
```

É assim que se confere uma migração. No Oracle, o `EXCEPT` também se chama `MINUS`.
