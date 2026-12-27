> [!definicao]
>
> `generate_series(começo, fim, passo)` **cria linhas**: uma para cada valor do intervalo. É uma tabela que não precisa existir.

> [!analogia] A folhinha em branco
>
> Para ver em que dias você correu, uma lista só com os dias corridos não mostra as **faltas**. Pegue uma folhinha com **todos** os dias impressos e marque os que correu. O `generate_series` imprime a folhinha.

```animacao
folhinha-em-branco
```

## Números e dias

```sql
SELECT * FROM generate_series(1, 10, 3) AS n;
```

| n |
| --- |
| 1 |
| 4 |
| 7 |
| 10 |

```sql
SELECT d::date AS dia FROM generate_series('2026-07-01'::date, '2026-07-03', '1 day') AS d;
```

| dia |
| --- |
| 2026-07-01 |
| 2026-07-02 |
| 2026-07-03 |

## O dia que ninguém vendeu

Agrupar por dia só mostra os dias **com** pedido. O gráfico fica mentiroso, ligando um pico ao outro. Junte com a folhinha:

```sql
SELECT d::date AS dia, count(p.id) AS pedidos
FROM generate_series('2026-03-01'::date, '2026-03-06', '1 day') AS d
LEFT JOIN pedidos p ON p.criado_em = d::date
GROUP BY d
ORDER BY d;
```

| dia | pedidos |
| --- | --- |
| 2026-03-01 | 1 |
| 2026-03-02 | 0 |
| 2026-03-03 | 0 |
| 2026-03-04 | 0 |
| 2026-03-05 | 1 |
| 2026-03-06 | 0 |

O `LEFT JOIN` mantém todos os dias, e `count(p.id)` conta zero onde não há par. Com `count(*)`, daria 1: cuidado.

## Fabricar dados de teste

Cem mil clientes para ver como a consulta se comporta:

```sql
INSERT INTO clientes (nome, email, cidade)
SELECT 'Pessoa ' || n,
       'pessoa' || n || '@teste.com',
       (ARRAY['Recife', 'Natal', 'Belém'])[1 + n % 3]
FROM generate_series(1, 100000) AS n;

SELECT cidade, count(*) FROM clientes WHERE nome LIKE 'Pessoa%' GROUP BY cidade ORDER BY cidade;
```

| cidade | count |
| --- | --- |
| Belém | 33333 |
| Natal | 33334 |
| Recife | 33333 |

> [!sim] Teste com volume
>
> Consulta que voa com 10 linhas pode se arrastar com 10 milhões. Descubra **antes** de publicar.

## Outras fábricas

| Preciso de | Uso |
| --- | --- |
| Horas do dia | `generate_series(0, 23)` |
| Segundas-feiras | Todos os dias, com `WHERE extract(isodow FROM d) = 1` |
| Uma linha por item de uma lista | `unnest(ARRAY['a', 'b'])` |

> [!atencao] O fim entra
>
> Diferente de muitas linguagens, o último valor **está incluído**. De 1 a 10 são dez linhas.
