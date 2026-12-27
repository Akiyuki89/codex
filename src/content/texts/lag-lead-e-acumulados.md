> [!definicao]
>
> `LAG` traz um valor da **linha anterior**, e `LEAD`, da **seguinte**. Uma soma com `ORDER BY` dentro do `OVER` vira **acumulada**.

> [!analogia] O extrato do banco
>
> Cada linha tem o valor do dia e o **saldo** até ali: isso é o acumulado. Quando você olha para a linha de cima e diz “ontem gastei menos”, isso é o `LAG`.

```animacao
extrato-bancario
```

## Um caixa de cinco dias

```sql
CREATE TABLE vendas_do_dia (dia DATE PRIMARY KEY, total NUMERIC(10, 2) NOT NULL);
INSERT INTO vendas_do_dia VALUES
  ('2026-05-01', 100), ('2026-05-02', 150), ('2026-05-03', 120),
  ('2026-05-04', 200), ('2026-05-05', 180);

SELECT dia, total,
       lag(total) OVER (ORDER BY dia) AS ontem,
       total - lag(total) OVER (ORDER BY dia) AS diferenca,
       sum(total) OVER (ORDER BY dia) AS acumulado
FROM vendas_do_dia
ORDER BY dia;
```

| dia | total | ontem | diferenca | acumulado |
| --- | --- | --- | --- | --- |
| 2026-05-01 | 100.00 | NULL | NULL | 100.00 |
| 2026-05-02 | 150.00 | 100.00 | 50.00 | 250.00 |
| 2026-05-03 | 120.00 | 150.00 | -30.00 | 370.00 |
| 2026-05-04 | 200.00 | 120.00 | 80.00 | 570.00 |
| 2026-05-05 | 180.00 | 200.00 | -20.00 | 750.00 |

No primeiro dia não há “ontem”, e vem `NULL`. Para outro valor, use `lag(total, 1, 0)`: uma linha atrás e, se não houver, zero.

## Crescimento em porcentagem

```sql
SELECT dia, total,
       round(100 * (total / lag(total) OVER (ORDER BY dia) - 1), 1) AS crescimento_pct
FROM vendas_do_dia
ORDER BY dia;
```

| dia | total | crescimento_pct |
| --- | --- | --- |
| 2026-05-01 | 100.00 | NULL |
| 2026-05-02 | 150.00 | 50.0 |
| 2026-05-03 | 120.00 | -20.0 |
| 2026-05-04 | 200.00 | 66.7 |
| 2026-05-05 | 180.00 | -10.0 |

## A moldura: quantas linhas entram

A **média móvel** alisa os altos e baixos. Aqui, a média de hoje com os dois dias anteriores:

```sql
SELECT dia, total,
       round(avg(total) OVER (ORDER BY dia ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3_dias
FROM vendas_do_dia
ORDER BY dia;
```

| dia | total | media_3_dias |
| --- | --- | --- |
| 2026-05-01 | 100.00 | 100.00 |
| 2026-05-02 | 150.00 | 125.00 |
| 2026-05-03 | 120.00 | 123.33 |
| 2026-05-04 | 200.00 | 156.67 |
| 2026-05-05 | 180.00 | 166.67 |

| Moldura | Olha para |
| --- | --- |
| `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` | Hoje e os 6 anteriores |
| `ROWS UNBOUNDED PRECEDING` | Do começo até aqui |
| `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` | A anterior, esta e a próxima |

## A pegadinha do empate

Sem dizer a moldura, o padrão é `RANGE`, que trata linhas **empatadas** na ordem como uma só:

```sql
SELECT v, sum(v) OVER (ORDER BY v) AS padrao, sum(v) OVER (ORDER BY v ROWS UNBOUNDED PRECEDING) AS com_rows
FROM (VALUES (1), (2), (2), (3)) AS t (v);
```

| v | padrao | com_rows |
| --- | --- | --- |
| 1 | 1 | 1 |
| 2 | 5 | 3 |
| 2 | 5 | 5 |
| 3 | 8 | 8 |

Nas duas linhas com 2, o padrão já somou as duas. Se quer linha a linha, escreva `ROWS`.

## first_value e last_value

```sql
SELECT dia, total,
       total - first_value(total) OVER (ORDER BY dia) AS desde_o_primeiro_dia
FROM vendas_do_dia
ORDER BY dia
LIMIT 3;
```

| dia | total | desde_o_primeiro_dia |
| --- | --- | --- |
| 2026-05-01 | 100.00 | 0.00 |
| 2026-05-02 | 150.00 | 50.00 |
| 2026-05-03 | 120.00 | 20.00 |

> [!atencao] last_value parece quebrado
>
> A moldura padrão termina **na linha atual**, então a “última” é ela mesma. Escreva `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, ou use `first_value` com a ordem invertida.

> [!atencao] Dia sem venda
>
> Se no dia 3 não houve linha, o `LAG` do dia 4 traz o dia 2, não “ontem”. Preencha os dias que faltam com [generate_series](/conceitos/generate-series) antes de comparar.
