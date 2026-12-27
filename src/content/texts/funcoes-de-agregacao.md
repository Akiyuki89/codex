> [!definicao]
>
> Uma **função de agregação** recebe **várias linhas** e devolve **um valor**: quantas são, quanto somam, qual a média.

> [!analogia] O espremedor de laranja
>
> Entram dez laranjas e sai **um** copo. Você não vê mais cada laranja, vê o suco. Agregar é isso: perde-se o detalhe e ganha-se o total.

```animacao
espremedor
```

## As cinco

```sql
SELECT count(*)   AS quantos,
       sum(estoque) AS pecas,
       round(avg(preco), 2) AS preco_medio,
       min(preco) AS mais_barato,
       max(preco) AS mais_caro
FROM produtos;
```

| quantos | pecas | preco_medio | mais_barato | mais_caro |
| --- | --- | --- | --- | --- |
| 6 | 67 | 42.50 | 2.00 | 150.00 |

## Os três COUNT

```sql
SELECT count(*) AS linhas,
       count(cidade) AS com_cidade,
       count(DISTINCT cidade) AS cidades_diferentes
FROM clientes;
```

| linhas | com_cidade | cidades_diferentes |
| --- | --- | --- |
| 5 | 4 | 3 |

- **`count(*)`** — conta **linhas**, tenham o que tiverem.
- **`count(cidade)`** — conta só onde a cidade **não é nula**.
- **`count(DISTINCT cidade)`** — conta valores **diferentes**.

## Contar só uma parte

```sql
SELECT count(*) AS total,
       count(*) FILTER (WHERE status = 'pago') AS pagos,
       count(*) FILTER (WHERE status = 'cancelado') AS cancelados
FROM pedidos;
```

| total | pagos | cancelados |
| --- | --- | --- |
| 6 | 3 | 1 |

O `FILTER` faz parte do padrão e existe no PostgreSQL e no SQLite. Nos outros, o truque é `SUM(CASE WHEN status = 'pago' THEN 1 ELSE 0 END)`.

## Juntar textos

```sql
SELECT string_agg(nome, ', ' ORDER BY nome) AS clientes FROM clientes;
```

| clientes |
| --- |
| Ana, Bia, Caio, Duda, Edu |

No MySQL, é `GROUP_CONCAT`. No Oracle, `LISTAGG`.

## A pegadinha da soma vazia

```sql
SELECT sum(quantidade) AS soma, count(*) AS linhas, coalesce(sum(quantidade), 0) AS soma_segura
FROM itens_pedido
WHERE pedido_id = 999;
```

| soma | linhas | soma_segura |
| --- | --- | --- |
| NULL | 0 | 0 |

Somar **nada** dá `NULL`, não zero. Se o programa espera um número, use `coalesce`.

## Média é mentirosa

A Rita ganha 18 mil. Ela puxa a média de todo mundo para cima:

```sql
SELECT round(avg(salario)) AS media,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY salario) AS mediana
FROM funcionarios;
```

| media | mediana |
| --- | --- |
| 8857 | 8000 |

A **mediana** é o valor do meio da fila: metade ganha menos, metade ganha mais. Quando há valores muito extremos, ela conta melhor a história.

> [!atencao] Não misture detalhe com total
>
> `SELECT nome, max(preco) FROM produtos` dá erro: há um máximo e seis nomes. Qual mostrar? Para o total **de cada grupo**, use [GROUP BY](/conceitos/agregacao-com-group-by). Para o detalhe **ao lado** do total, use [window functions](/conceitos/window-functions).
