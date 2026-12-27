> [!definicao]
>
> Uma **CTE** (*common table expression*) é um resultado com **nome**, criado com `WITH`, que só existe **durante aquela consulta**. Serve para quebrar um problema grande em etapas.

> [!analogia] A receita em etapas
>
> “Faça a massa. Faça o recheio. Monte.” Ninguém escreve: “monte com o recheio feito com a cebola picada com a faca lavada na…”. Subquery dentro de subquery é essa frase sem fim. A CTE dá **nome** a cada etapa.

```animacao
receita-em-etapas
```

## Antes e depois

```sql De dentro para fora
SELECT nome, total FROM (
  SELECT c.nome, sum(t.valor) AS total FROM clientes c JOIN (
    SELECT p.cliente_id, i.quantidade * i.preco_unitario AS valor
    FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.status <> 'cancelado'
  ) t ON t.cliente_id = c.id GROUP BY c.nome
) x WHERE total > 100 ORDER BY total DESC;
```

```sql De cima para baixo
WITH vendas AS (
  SELECT p.cliente_id, i.quantidade * i.preco_unitario AS valor
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
),
por_cliente AS (
  SELECT cliente_id, sum(valor) AS total
  FROM vendas
  GROUP BY cliente_id
)
SELECT c.nome, pc.total
FROM por_cliente pc
JOIN clientes c ON c.id = pc.cliente_id
WHERE pc.total > 100
ORDER BY pc.total DESC;
```

| nome | total |
| --- | --- |
| Bia | 250.00 |
| Ana | 200.00 |

As duas dão o mesmo resultado. A segunda se lê como uma história: **as vendas**, depois **o total por cliente**, depois **quem passou de 100**.

## Como escrever

- Um `WITH` só. Entre as etapas, **vírgula**. Depois da última, **nada**.
- A etapa de baixo enxerga as de cima.
- O nome diz **o que é**: `vendas`, `por_cliente`. Fuja de `t1` e `t2`.

## Dá para usar duas vezes

A mesma etapa pode aparecer em mais de um lugar:

```sql
WITH por_setor AS (
  SELECT setor, avg(salario) AS media FROM funcionarios GROUP BY setor
)
SELECT setor, round(media) AS media,
       round(media - (SELECT avg(media) FROM por_setor)) AS distancia_da_media
FROM por_setor
ORDER BY media DESC;
```

| setor | media | distancia_da_media |
| --- | --- | --- |
| Direção | 18000 | 7111 |
| Tecnologia | 9000 | -1889 |
| Vendas | 5667 | -5222 |

## Conferir uma etapa de cada vez

O melhor motivo para usar: quando o resultado sai errado, troque a consulta final por `SELECT * FROM vendas` e olhe **só aquela etapa**. Achou o passo torto, achou o erro.

> [!atencao] CTE é mais rápida?
>
> Em geral, dá na mesma: o banco desmonta as etapas e planeja tudo junto. Ela é para **gente** ler. Se a mesma conta pesada é usada em muitas consultas, o caminho é uma [view materializada](/conceitos/views-materializadas).
