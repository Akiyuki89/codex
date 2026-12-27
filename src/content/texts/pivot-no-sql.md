> [!definicao]
>
> **Pivotar** é girar o resultado: os valores que estavam em **linhas** viram **colunas**. É a *tabela dinâmica* da planilha.

> [!analogia] A escala da faxina
>
> Anotada em lista: “segunda, cozinha, Ana”, “segunda, banheiro, Bia”, “terça, cozinha, Caio”. Difícil de enxergar. Desenhada em **grade**, com os dias no alto e os cômodos ao lado, todo mundo acha o próprio nome. São os mesmos dados, **girados**.

```animacao
escala-da-faxina
```

## Da lista para a grade

A lista, com um montinho por status e mês:

```sql
SELECT status, to_char(criado_em, 'YYYY-MM') AS mes, count(*) AS n
FROM pedidos GROUP BY status, mes ORDER BY status, mes;
```

| status | mes | n |
| --- | --- | --- |
| aberto | 2026-04 | 1 |
| cancelado | 2026-04 | 1 |
| enviado | 2026-03 | 1 |
| pago | 2026-03 | 2 |
| pago | 2026-04 | 1 |

A grade, com um mês por coluna:

```sql
SELECT status,
       count(*) FILTER (WHERE criado_em >= '2026-03-01' AND criado_em < '2026-04-01') AS marco,
       count(*) FILTER (WHERE criado_em >= '2026-04-01' AND criado_em < '2026-05-01') AS abril,
       count(*) AS total
FROM pedidos
GROUP BY status
ORDER BY status;
```

| status | marco | abril | total |
| --- | --- | --- | --- |
| aberto | 0 | 1 | 1 |
| cancelado | 0 | 1 | 1 |
| enviado | 1 | 0 | 1 |
| pago | 2 | 1 | 3 |

Cada coluna é uma contagem com o próprio filtro. Em bancos sem `FILTER`, use `sum(CASE WHEN ... THEN 1 ELSE 0 END)`.

## O caminho de volta

Uma planilha chegou com um mês por coluna. Para analisar, é melhor uma linha por mês:

```sql
CREATE TABLE planilha_de_metas (vendedor TEXT, jan INTEGER, fev INTEGER, mar INTEGER);
INSERT INTO planilha_de_metas VALUES ('Otto', 10, 12, 9), ('Paula', 8, 15, 11);

SELECT m.vendedor, v.mes, v.meta
FROM planilha_de_metas m
CROSS JOIN LATERAL (VALUES ('jan', m.jan), ('fev', m.fev), ('mar', m.mar)) AS v (mes, meta)
WHERE m.vendedor = 'Otto';
```

| vendedor | mes | meta |
| --- | --- | --- |
| Otto | jan | 10 |
| Otto | fev | 12 |
| Otto | mar | 9 |

> [!sim] Guarde em linhas, mostre em grade
>
> A tabela com uma linha por mês aceita dezembro sem mudar nada. A tabela com uma **coluna** por mês pede um `ALTER TABLE`.

## E o comando PIVOT?

O SQL Server e o Oracle têm um `PIVOT` próprio. O PostgreSQL tem a extensão `tablefunc`, com `crosstab`. O `FILTER` costuma ser mais claro do que os três.

> [!atencao] Colunas que ninguém sabe
>
> O SQL precisa saber as colunas **antes** de rodar. “Uma coluna por produto”, com produto novo todo dia, não combina. Devolva em linhas e deixe a tela girar.
