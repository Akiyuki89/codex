> [!definicao]
>
> Uma **subquery** é uma **consulta dentro de outra**, entre parênteses. A de dentro responde uma pergunta que a de fora precisa.

> [!analogia] Perguntar antes de responder
>
> “Quem é mais alto que a média da turma?” Você não consegue responder de primeira. Antes precisa saber **qual é a média**. A pergunta de dentro é resolvida, e a resposta entra na de fora.

```animacao
pergunta-dentro-da-pergunta
```

## Devolve um valor

```sql
SELECT nome, preco
FROM produtos
WHERE preco > (SELECT avg(preco) FROM produtos)
ORDER BY preco DESC;
```

| nome | preco |
| --- | --- |
| Mochila | 150.00 |
| Agenda 2027 | 45.00 |

O banco resolve o parêntese primeiro: a média é 42,50. Depois a consulta vira `WHERE preco > 42.50`.

## Devolve uma lista

```sql
SELECT nome
FROM clientes
WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = 'pago')
ORDER BY nome;
```

| nome |
| --- |
| Ana |
| Bia |

## Devolve uma tabela

Ela pode ficar no `FROM`, com um apelido, como se fosse uma tabela de verdade:

```sql
SELECT round(avg(total), 2) AS valor_medio_do_pedido
FROM (
  SELECT pedido_id, sum(quantidade * preco_unitario) AS total
  FROM itens_pedido
  GROUP BY pedido_id
) AS por_pedido;
```

| valor_medio_do_pedido |
| --- |
| 100.00 |

Média de somas não sai direto: primeiro se soma cada pedido, depois se tira a média.

## O erro clássico

```sql
SELECT nome FROM clientes
WHERE id = (SELECT cliente_id FROM pedidos WHERE status = 'pago');
```

```text
ERROR: more than one row returned by a subquery used as an expression
```

“O id é igual a **estes três**?” Não faz sentido. Se podem vir vários, use `IN`.

## Subquery ou JOIN?

| Você quer | Use |
| --- | --- |
| Mostrar colunas das duas tabelas | [JOIN](/conceitos/join) |
| Só **filtrar** pela outra tabela | `IN` ou [EXISTS](/conceitos/exists-e-subqueries-correlacionadas) |
| Comparar com um total | Subquery que devolve um valor |

Para filtrar, a subquery tem uma vantagem: **não multiplica linhas**. Com `JOIN`, a Bia, que tem dois pedidos pagos, apareceria duas vezes.

> [!atencao] Três andares de parênteses
>
> Subquery dentro de subquery dentro de subquery ninguém entende. Dê nome às etapas com uma [CTE](/conceitos/cte).
