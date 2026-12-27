> [!definicao]
>
> `CAST` **converte** um valor de um tipo para outro. `ROUND`, `TRUNC`, `CEIL` e `FLOOR` cuidam das **casas decimais**.

> [!analogia] A casa de câmbio
>
> Você entrega dólar e recebe real: o valor é o mesmo, a **forma** muda. Só que o caixa não troca dinheiro de brinquedo: se o texto não for um número de verdade, ele recusa.

```animacao
casa-de-cambio
```

## Converter

```sql
SELECT CAST('42' AS INTEGER) + 1 AS padrao,
       '42'::integer + 1 AS atalho_do_postgresql,
       CAST(19.90 AS TEXT) || ' reais' AS virou_texto;
```

| padrao | atalho_do_postgresql | virou_texto |
| --- | --- | --- |
| 43 | 43 | 19.90 reais |

O `::` só existe no PostgreSQL. O `CAST` funciona em todos.

```sql
SELECT CAST('quarenta e dois' AS INTEGER);
```

```text
ERROR: invalid input syntax for type integer: "quarenta e dois"
```

## Arredondar

```sql
SELECT v, round(v) AS round, trunc(v) AS trunc, ceil(v) AS ceil, floor(v) AS floor
FROM (VALUES (2.4), (2.5), (-2.5)) AS t (v);
```

| v | round | trunc | ceil | floor |
| --- | --- | --- | --- | --- |
| 2.4 | 2 | 2 | 3 | 2 |
| 2.5 | 3 | 2 | 3 | 2 |
| -2.5 | -3 | -2 | -2 | -3 |

| Função | Regra |
| --- | --- |
| `round(v, 2)` | O mais próximo, com 2 casas |
| `trunc(v, 2)` | Corta, sem arredondar |
| `ceil(v)` | Sempre para **cima** |
| `floor(v)` | Sempre para **baixo** |

**Quantas caixas?** Cabem 12 cadernos por caixa, e o cliente quer 30. São 2,5 caixas, e ninguém envia meia: `ceil(30 / 12.0)` dá 3.

## Porcentagem

Que parte do total é cada setor?

```sql
SELECT setor, count(*) AS pessoas,
       count(*) * 100 / 7 AS errado,
       round(count(*) * 100.0 / (SELECT count(*) FROM funcionarios), 1) AS certo
FROM funcionarios
GROUP BY setor
ORDER BY pessoas DESC, setor;
```

| setor | pessoas | errado | certo |
| --- | --- | --- | --- |
| Tecnologia | 3 | 42 | 42.9 |
| Vendas | 3 | 42 | 42.9 |
| Direção | 1 | 14 | 14.3 |

Inteiro dividido por inteiro **corta** a parte decimal. O `100.0`, com ponto, resolve.

## O centavo que falta

Divida R$ 100 em 3 parcelas:

```sql
SELECT round(100.00 / 3, 2) AS parcela, round(100.00 / 3, 2) * 3 AS soma;
```

| parcela | soma |
| --- | --- |
| 33.33 | 99.99 |

Falta um centavo. O costume é pôr a diferença na primeira ou na última parcela:

```sql
SELECT n AS parcela,
       CASE WHEN n = 1 THEN 100.00 - round(100.00 / 3, 2) * 2 ELSE round(100.00 / 3, 2) END AS valor
FROM generate_series(1, 3) AS n;
```

| parcela | valor |
| --- | --- |
| 1 | 33.34 |
| 2 | 33.33 |
| 3 | 33.33 |

> [!atencao] Arredonde só no fim
>
> Arredondar cada item e depois somar dá um total diferente de somar tudo e arredondar. Em nota fiscal, a lei diz qual dos dois usar. Pergunte antes.
