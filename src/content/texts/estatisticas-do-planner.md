> [!definicao]
>
> Antes de executar, o PostgreSQL **adivinha** quantas linhas cada filtro vai devolver. Ele usa **estatísticas**: anotações sobre os dados, feitas por amostra com o comando `ANALYZE`.

> [!analogia] O palpite do pipoqueiro
>
> Ele não conta quem está na praça: olha um pedaço e estima. “Sábado de sol, umas 300 pessoas.” Quase sempre acerta. Mas, se usar a anotação de uma **terça de chuva** para o sábado do show, vai faltar milho.

```animacao
palpite-do-pipoqueiro
```

## O que fica anotado

```sql
CREATE TABLE pessoas AS
SELECT n AS id,
       CASE WHEN n % 100 < 90 THEN 'Recife' ELSE 'Natal' END AS cidade,
       CASE WHEN n % 100 < 90 THEN 'PE' ELSE 'RN' END AS uf
FROM generate_series(1, 100000) n;
ANALYZE pessoas;

SELECT attname AS coluna, n_distinct::int AS valores, most_common_vals AS mais_comuns
FROM pg_stats WHERE tablename = 'pessoas' AND attname IN ('cidade', 'uf') ORDER BY 1;
```

| coluna | valores | mais_comuns |
| --- | --- | --- |
| cidade | 2 | {Recife,Natal} |
| uf | 2 | {PE,RN} |

Quantos valores diferentes, quais os mais comuns, com que frequência, e uma régua da distribuição.

## Quando elas envelhecem

O [autovacuum](/conceitos/autovacuum) refaz a amostra depois que cerca de 10% da tabela muda. Rode você mesmo quando:

- acabou de **carregar** muitos dados;
- criou uma **tabela temporária** (o autovacuum não a enxerga);
- criou um **índice de expressão**.

```sql
ANALYZE pessoas;
```

É leve: lê uma amostra, não a tabela toda.

## Quando duas colunas andam juntas

Quem mora em Recife mora em PE, sempre. O banco não sabe disso: ele multiplica as chances, como se fossem independentes.

```sql Antes
EXPLAIN SELECT * FROM pessoas WHERE cidade = 'Natal' AND uf = 'RN';
```

```text
Seq Scan on pessoas  (cost=0.00..2076.00 rows=1009 width=13)
  Filter: ((cidade = 'Natal'::text) AND (uf = 'RN'::text))
```

São 10 mil linhas, e ele esperava bem menos. Conte a verdade:

```sql Depois
CREATE STATISTICS pessoas_cidade_uf (dependencies) ON cidade, uf FROM pessoas;
ANALYZE pessoas;
EXPLAIN SELECT * FROM pessoas WHERE cidade = 'Natal' AND uf = 'RN';
```

```text
Seq Scan on pessoas  (cost=0.00..2076.00 rows=9943 width=13)
  Filter: ((cidade = 'Natal'::text) AND (uf = 'RN'::text))
```

## Amostra maior

Coluna com valores muito irregulares pode precisar de mais detalhe:

```sql
ALTER TABLE pessoas ALTER COLUMN cidade SET STATISTICS 500;
```

O padrão é 100. Mais detalhe, `ANALYZE` e planejamento um pouco mais lentos.

> [!atencao] Mudou do nada
>
> A consulta estava boa ontem e hoje se arrasta, sem ninguém mexer. É comum o plano ter **trocado** porque os dados cresceram ou a amostra envelheceu. O primeiro passo é `ANALYZE` e comparar a previsão com o real.
