> [!definicao]
>
> O problema das **ilhas e lacunas** é achar **trechos contínuos**, como dias seguidos de uso, e os **buracos** entre eles.

> [!analogia] Pedras no rio
>
> Você atravessa pulando de pedra em pedra. Enquanto há uma pedra logo à frente, é a mesma **travessia**. Quando falta uma, a travessia acaba. A pergunta é: qual foi a maior travessia, e onde faltam pedras?

```animacao
pedras-no-rio
```

## Os dias em que a Ana estudou

```sql
CREATE TABLE estudos (dia DATE PRIMARY KEY);
INSERT INTO estudos VALUES
  ('2026-06-01'), ('2026-06-02'), ('2026-06-03'),
  ('2026-06-06'), ('2026-06-07'),
  ('2026-06-10');
```

## O truque

Numere as linhas e **subtraia** a posição da data. Veja a última coluna:

```sql
SELECT dia, row_number() OVER (ORDER BY dia) AS n,
       dia - row_number() OVER (ORDER BY dia)::int AS ancora
FROM estudos
ORDER BY dia;
```

| dia | n | ancora |
| --- | --- | --- |
| 2026-06-01 | 1 | 2026-05-31 |
| 2026-06-02 | 2 | 2026-05-31 |
| 2026-06-03 | 3 | 2026-05-31 |
| 2026-06-06 | 4 | 2026-06-02 |
| 2026-06-07 | 5 | 2026-06-02 |
| 2026-06-10 | 6 | 2026-06-04 |

Em dias seguidos, a data anda 1 e a posição também anda 1. A diferença **não muda**. Quando há um buraco, a data pula e a diferença muda. Cada valor de `ancora` é uma **ilha**.

## A resposta

```sql
WITH marcados AS (
  SELECT dia, dia - row_number() OVER (ORDER BY dia)::int AS ancora FROM estudos
)
SELECT min(dia) AS comeco, max(dia) AS fim, count(*) AS dias_seguidos
FROM marcados
GROUP BY ancora
ORDER BY comeco;
```

| comeco | fim | dias_seguidos |
| --- | --- | --- |
| 2026-06-01 | 2026-06-03 | 3 |
| 2026-06-06 | 2026-06-07 | 2 |
| 2026-06-10 | 2026-06-10 | 1 |

A maior ofensiva foi de 3 dias.

## As lacunas

Gere **todos** os dias e tire os que existem:

```sql
SELECT d::date AS faltou
FROM generate_series('2026-06-01'::date, '2026-06-10', '1 day') AS d
EXCEPT
SELECT dia FROM estudos
ORDER BY faltou;
```

| faltou |
| --- |
| 2026-06-04 |
| 2026-06-05 |
| 2026-06-08 |
| 2026-06-09 |

O mesmo molde acha **notas fiscais puladas** ou senhas de atendimento perdidas.

## Onde isso aparece

- “Você está há 12 dias seguidos no app!”
- Períodos em que um sensor ficou mudo.
- Juntar sessões: cliques com menos de 30 minutos entre eles são a mesma visita. Aqui, compare com o anterior usando [LAG](/conceitos/lag-lead-e-acumulados).

> [!atencao] Um por dia
>
> O truque exige **uma linha por dia**. Se a Ana estudou duas vezes no dia 2, passe antes um `SELECT DISTINCT dia`.
