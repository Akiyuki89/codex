> [!definicao]
>
> `ROLLUP`, `CUBE` e `GROUPING SETS` fazem **vários agrupamentos numa consulta só**, com **subtotais** e **total geral**.

> [!analogia] A nota do restaurante
>
> Ela mostra cada prato, o subtotal das bebidas, o subtotal das comidas e, no fim, o **total**. Ninguém pede quatro notas. `ROLLUP` é a nota completa.

```animacao
nota-do-restaurante
```

## ROLLUP: subtotais em escada

```sql
SELECT setor, nome, sum(salario) AS total
FROM funcionarios
WHERE setor <> 'Direção'
GROUP BY ROLLUP (setor, nome)
ORDER BY setor NULLS LAST, nome NULLS LAST;
```

| setor | nome | total |
| --- | --- | --- |
| Tecnologia | Nina | 12000.00 |
| Tecnologia | Quim | 8000.00 |
| Tecnologia | Sara | 7000.00 |
| Tecnologia | NULL | 27000.00 |
| Vendas | Leo | 9000.00 |
| Vendas | Otto | 4000.00 |
| Vendas | Paula | 4000.00 |
| Vendas | NULL | 17000.00 |
| NULL | NULL | 44000.00 |

- Com `nome` preenchido: a linha da pessoa.
- Com `nome` nulo: o **subtotal** do setor.
- Com tudo nulo: o **total geral**.

## Trocar o NULL por um rótulo

`grouping(coluna)` responde 1 quando a linha é um total daquela coluna:

```sql
SELECT CASE WHEN grouping(status) = 1 THEN 'TOTAL' ELSE status END AS status,
       count(*) AS pedidos
FROM pedidos
GROUP BY ROLLUP (status)
ORDER BY grouping(status), status;
```

| status | pedidos |
| --- | --- |
| aberto | 1 |
| cancelado | 1 |
| enviado | 1 |
| pago | 3 |
| TOTAL | 6 |

Por que não usar só `coalesce(status, 'TOTAL')`? Porque um pedido cujo status **fosse mesmo nulo** também viraria “TOTAL”.

## CUBE e GROUPING SETS

| Escreva | Agrupa por |
| --- | --- |
| `ROLLUP (a, b)` | (a, b), (a) e geral |
| `CUBE (a, b)` | (a, b), (a), (b) e geral |
| `GROUPING SETS ((a), (b))` | Só (a) e só (b) |

```sql
SELECT p.status, c.cidade, count(*) AS pedidos
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
GROUP BY GROUPING SETS ((p.status), (c.cidade))
ORDER BY p.status NULLS LAST, c.cidade;
```

| status | cidade | pedidos |
| --- | --- | --- |
| aberto | NULL | 1 |
| cancelado | NULL | 1 |
| enviado | NULL | 1 |
| pago | NULL | 3 |
| NULL | Recife | 4 |
| NULL | São Paulo | 2 |

Dois relatórios, uma leitura da tabela. É para isso que eles existem: sem eles, seriam várias consultas coladas com `UNION ALL`, cada uma lendo tudo de novo.

> [!atencao] CUBE cresce depressa
>
> Com 3 colunas são 8 agrupamentos. Com 10, são 1.024. Peça só o que o relatório vai mostrar. O MySQL só tem o `WITH ROLLUP`.
