> [!definicao]
>
> Partições não se criam sozinhas. **Manter** é abrir as próximas com antecedência, **desligar** as antigas e garantir que nenhuma linha fique sem lugar.

> [!analogia] As gavetas do ano novo
>
> Em dezembro, alguém precisa etiquetar as gavetas de **janeiro**. Se esquecer, no dia 1º a primeira nota não tem onde entrar, e o escritório para no feriado. Quem é prudente etiqueta logo as de **março**.

```animacao
gavetas-do-ano-novo
```

```sql
CREATE TABLE eventos (id BIGINT, quando DATE NOT NULL) PARTITION BY RANGE (quando);
CREATE INDEX ON eventos (id);
CREATE TABLE eventos_2025_12 PARTITION OF eventos FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');
CREATE TABLE eventos_2026_01 PARTITION OF eventos FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
INSERT INTO eventos VALUES (1, '2025-12-10'), (2, '2026-01-05');
```

O índice criado na mãe nasce em cada parte, inclusive nas futuras.

## Criar as próximas

```sql
DO $$
DECLARE mes DATE;
BEGIN
  FOR mes IN SELECT generate_series(DATE '2026-02-01', DATE '2026-04-01', '1 month') LOOP
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I PARTITION OF eventos FOR VALUES FROM (%L) TO (%L)',
                   'eventos_' || to_char(mes, 'YYYY_MM'), mes, mes + INTERVAL '1 month');
  END LOOP;
END;
$$;

SELECT inhrelid::regclass AS parte FROM pg_inherits WHERE inhparent = 'eventos'::regclass ORDER BY 1;
```

| parte |
| --- |
| eventos_2025_12 |
| eventos_2026_01 |
| eventos_2026_02 |
| eventos_2026_03 |
| eventos_2026_04 |

Rode isso todo mês, criando **três** à frente. A extensão `pg_partman` faz isso e a limpeza por você.

## Aposentar uma antiga

```sql
ALTER TABLE eventos DETACH PARTITION eventos_2025_12;
SELECT count(*) AS na_mae FROM eventos;
```

| na_mae |
| --- |
| 1 |

Os dados ainda existem, agora numa tabela solta. Guarde uma cópia com [pg_dump](/conceitos/pg-dump-e-pg-restore) e, então:

```sql
DROP TABLE eventos_2025_12;
```

| Apagar um mês | Tempo | Lixo |
| --- | --- | --- |
| `DELETE ... WHERE quando < ...` | Minutos ou horas | Milhões de linhas mortas |
| `DROP` da partição | Um instante | Nenhum |

Em tabela viva, use `DETACH PARTITION ... CONCURRENTLY`, que não trava as consultas.

## Trazer uma pronta

Carregue os dados numa tabela separada, com calma, crie os índices e encaixe:

```sql
CREATE TABLE eventos_2026_05 (LIKE eventos INCLUDING ALL);
INSERT INTO eventos_2026_05 VALUES (9, '2026-05-02');
ALTER TABLE eventos_2026_05 ADD CHECK (quando >= '2026-05-01' AND quando < '2026-06-01');
ALTER TABLE eventos ATTACH PARTITION eventos_2026_05 FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
```

O `CHECK` prova que as linhas cabem no intervalo, e o encaixe não precisa reler tudo.

## A gaveta DEFAULT

Uma partição `DEFAULT` evita o erro “no partition found”. Mas vigie: se linhas caem ali, alguém esqueceu de criar o mês. E, com linhas de março dentro dela, criar a partição de março **falha** até você movê-las.

- [ ] As próximas três partições existem
- [ ] Há um alerta se a criação falhar
- [ ] A `DEFAULT`, se houver, está vazia
- [ ] A regra de retenção foi combinada com quem é dono dos dados

> [!atencao] ANALYZE na mãe
>
> O autovacuum cuida de cada parte, mas não atualiza as [estatísticas](/conceitos/estatisticas-do-planner) da tabela-**mãe**. Agende um `ANALYZE eventos` semanal.
