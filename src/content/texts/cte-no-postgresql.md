> [!definicao]
>
> Uma [CTE](/conceitos/cte) é uma etapa com nome. No PostgreSQL, ela pode ser **dissolvida** na consulta principal ou **calculada à parte** e guardada. E ela também pode **gravar**.

> [!analogia] Molho na hora ou na panela
>
> A receita pede molho. Se vai em **um** prato, o cozinheiro faz direto na frigideira. Se vai em **três**, prepara uma panela e serve dela. O PostgreSQL decide assim, e você pode dar uma ordem diferente.

```animacao
molho-na-panela
```

## Dissolvida

Usada uma vez só, o filtro de fora entra na etapa:

```sql
EXPLAIN (COSTS OFF)
WITH caros AS (SELECT * FROM produtos WHERE preco > 10)
SELECT * FROM caros WHERE nome = 'Mochila';
```

```text
Seq Scan on produtos
  Filter: ((preco > '10'::numeric) AND (nome = 'Mochila'::text))
```

Uma leitura, com os dois filtros juntos. É como se a CTE não existisse.

## À parte

```sql
EXPLAIN (COSTS OFF)
WITH caros AS MATERIALIZED (SELECT * FROM produtos WHERE preco > 10)
SELECT * FROM caros WHERE nome = 'Mochila';
```

```text
CTE Scan on caros
  Filter: (nome = 'Mochila'::text)
  CTE caros
    ->  Seq Scan on produtos
          Filter: (preco > '10'::numeric)
```

Com `MATERIALIZED`, ele calcula tudo, guarda e **só depois** filtra.

| Palavra | Use quando |
| --- | --- |
| *(nenhuma)* | Quase sempre |
| `MATERIALIZED` | A etapa é cara e usada várias vezes, ou você quer isolar |
| `NOT MATERIALIZED` | É usada duas vezes, mas o filtro de fora ajudaria muito |

Antes do PostgreSQL 12, toda CTE era calculada à parte. É daí que vem o conselho antigo “CTE é lento”.

## Etapas que gravam

Criar o pedido e os itens, usando o id que acabou de nascer:

```sql
WITH novo AS (
  INSERT INTO pedidos (cliente_id) VALUES (3) RETURNING id
), itens AS (
  INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
  SELECT novo.id, p.id, 1, p.preco
  FROM novo CROSS JOIN produtos p WHERE p.id IN (1, 5)
  RETURNING preco_unitario
)
SELECT (SELECT id FROM novo) AS pedido, sum(preco_unitario) AS total FROM itens;
```

| pedido | total |
| --- | --- |
| 7 | 22.00 |

Três comandos, uma viagem, tudo ou nada.

> [!atencao] Todos veem a mesma foto
>
> As etapas que gravam rodam sobre a **mesma foto** do banco. A segunda não enxerga na tabela o que a primeira gravou: só recebe pelo `RETURNING`. Por isso não funciona alterar a **mesma linha** em duas etapas.
