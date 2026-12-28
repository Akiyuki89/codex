> [!definicao]
>
> O banco sabe **fazer conta com datas**: somar dias, medir quanto tempo passou, achar o começo do mês e dizer o dia da semana.

> [!analogia] A folhinha da cozinha
>
> Contar para a frente (“vence em 30 dias”), contar entre dois dias (“faltam 12 para o Natal”), arrancar a página do mês e olhar em que coluna cai o dia. É tudo que se faz com data, no papel ou no SQL.

```animacao
folhinha-da-cozinha
```

## Agora

| Escreva | Devolve |
| --- | --- |
| `CURRENT_DATE` | A data de hoje |
| `CURRENT_TIMESTAMP` ou `now()` | Data e hora, com fuso |

## Somar e subtrair

```sql
SELECT DATE '2026-01-31' + 10 AS mais_dez_dias,
       (DATE '2026-01-31' + INTERVAL '1 month')::date AS mais_um_mes,
       DATE '2026-12-25' - DATE '2026-12-13' AS dias_ate_o_natal;
```

| mais_dez_dias | mais_um_mes | dias_ate_o_natal |
| --- | --- | --- |
| 2026-02-10 | 2026-02-28 | 12 |

31 de janeiro mais **um mês** deu 28 de fevereiro: não existe 31 de fevereiro, e o banco ficou no último dia. Um mês não é igual a 30 dias.

## Tirar um pedaço

```sql
SELECT id, criado_em,
       extract(year FROM criado_em) AS ano,
       extract(month FROM criado_em) AS mes,
       extract(isodow FROM criado_em) AS dia_da_semana
FROM pedidos
ORDER BY id
LIMIT 3;
```

| id | criado_em | ano | mes | dia_da_semana |
| --- | --- | --- | --- | --- |
| 1 | 2026-03-01 | 2026 | 3 | 7 |
| 2 | 2026-03-05 | 2026 | 3 | 4 |
| 3 | 2026-03-20 | 2026 | 3 | 5 |

No `isodow`, segunda é 1 e domingo é 7.

## Cortar

`date_trunc` joga fora o que é menor que a unidade escolhida:

```sql
SELECT date_trunc('hour',  TIMESTAMP '2026-04-15 14:37:52') AS hora,
       date_trunc('month', TIMESTAMP '2026-04-15 14:37:52') AS mes;
```

| hora | mes |
| --- | --- |
| 2026-04-15 14:00:00 | 2026-04-01 00:00:00 |

É o que se usa para [agrupar por mês](/conceitos/agregacao-com-group-by).

## Mostrar no formato brasileiro

```sql
SELECT to_char(DATE '2026-04-15', 'DD/MM/YYYY') AS data_br;
```

| data_br |
| --- |
| 15/04/2026 |

Formate só na hora de **mostrar**. Dentro do banco, a data continua data. Guardada como o texto `15/04/2026`, ela não ordena nem soma.

## Os últimos 30 dias

```sql
SELECT * FROM pedidos WHERE criado_em >= CURRENT_DATE - 30;
```

## O filtro que mata o índice

> [!nao] Função na coluna
>
> `WHERE extract(year FROM criado_em) = 2026`. O banco precisa calcular o ano de **cada linha** da tabela.

> [!sim] Intervalo
>
> `WHERE criado_em >= '2026-01-01' AND criado_em < '2027-01-01'`. O índice da coluna vai direto ao trecho.

## Nos outros bancos

| Quero | PostgreSQL | MySQL | SQL Server |
| --- | --- | --- | --- |
| Somar 7 dias | `d + 7` | `DATE_ADD(d, INTERVAL 7 DAY)` | `DATEADD(day, 7, d)` |
| Diferença em dias | `a - b` | `DATEDIFF(a, b)` | `DATEDIFF(day, b, a)` |
| Começo do mês | `date_trunc('month', d)` | `DATE_FORMAT(d, '%Y-%m-01')` | `DATETRUNC(month, d)` |

> [!atencao] Fuso horário
>
> “Hoje” em São Paulo não é “hoje” em Tóquio. Para guardar **momentos**, como a hora de uma compra, use o tipo com fuso. Veja [datas e fusos no PostgreSQL](/conceitos/datas-e-fusos-no-postgresql).
