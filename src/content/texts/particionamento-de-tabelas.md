> [!definicao]
>
> **Particionar** é dividir uma tabela em **partes** físicas, mantendo **um nome só**. Você grava e lê na tabela inteira, e o PostgreSQL escolhe a parte.

> [!analogia] O arquivo por ano
>
> O escritório tem um arquivo: “notas fiscais”. Dentro, uma **gaveta por ano**. Pediram uma nota de 2024? Abra **só** a gaveta de 2024. Chegou a hora de descartar 2015? Tire a **gaveta inteira**, sem folhear nota por nota.

```animacao
gaveta-por-ano
```

## Criar

```sql
CREATE TABLE medicoes (
  sensor_id INTEGER NOT NULL,
  quando TIMESTAMPTZ NOT NULL,
  valor NUMERIC NOT NULL
) PARTITION BY RANGE (quando);

CREATE TABLE medicoes_2026_01 PARTITION OF medicoes FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE medicoes_2026_02 PARTITION OF medicoes FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

INSERT INTO medicoes VALUES (1, '2026-01-15', 20.5), (1, '2026-02-03', 21.0), (2, '2026-02-10', 19.0);

SELECT tableoid::regclass AS parte, count(*) FROM medicoes GROUP BY 1 ORDER BY 1;
```

| parte | count |
| --- | --- |
| medicoes_2026_01 | 1 |
| medicoes_2026_02 | 2 |

O fim do intervalo **não entra**: `TO ('2026-02-01')` vai até o último instante de janeiro.

## Só a gaveta certa

```sql
EXPLAIN (COSTS OFF) SELECT avg(valor) FROM medicoes WHERE quando >= '2026-02-01' AND quando < '2026-03-01';
```

```text
Aggregate
  ->  Seq Scan on medicoes_2026_02 medicoes
        Filter: ((quando >= '2026-02-01 00:00:00-03'::timestamp with time zone) AND (quando < '2026-03-01 00:00:00-03'::timestamp with time zone))
```

Janeiro nem aparece: foi **descartado** no planejamento (*pruning*). Sem filtro por data, ele abriria todas.

## Fora de qualquer gaveta

```sql
INSERT INTO medicoes VALUES (1, '2026-03-05', 18.0);
```

```text
ERROR: no partition of relation "medicoes" found for row
DETAIL: Partition key of the failing row contains (quando) = (2026-03-05 00:00:00-03).
```

Ninguém criou março. Veja como evitar em [manutenção de partições](/conceitos/manutencao-de-particoes).

## Vale a pena?

> [!sim] Sim
>
> Dezenas de milhões de linhas, consultas quase sempre **por período**, dados antigos que serão apagados. Registros, medições, eventos.

> [!nao] Ainda não
>
> “A tabela tem 5 milhões e está lenta.” Isso é [índice](/conceitos/indices) faltando. E particionar por data uma tabela buscada por **cliente** deixa a busca mais lenta: ela abre todas as gavetas.

## O preço

- A chave primária precisa **incluir** a coluna da partição: `PRIMARY KEY (id, quando)`.
- Não há `UNIQUE` só em `id`, entre todas as partes.
- Centenas de partes deixam o planejamento mais lento.

> [!atencao] Difícil de mudar depois
>
> Uma tabela comum não vira particionada com um comando. É preciso criar a nova, copiar e trocar. Se você **já sabe** que vai guardar eventos por anos, comece particionada.
