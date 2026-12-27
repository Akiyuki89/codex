> [!definicao]
>
> Uma **window function** (função de janela) calcula algo sobre **um conjunto de linhas** e escreve a resposta **em cada linha**, sem juntar ninguém. O que a identifica é a palavra `OVER`.

> [!analogia] A prova com a média da turma
>
> O professor devolve a sua prova com a sua nota e, no canto, “média da turma: 7,2”. Cada aluno recebe **a própria** prova. Ninguém foi espremido numa prova só. Você olhou pela **janela** da sala, viu todo mundo e continuou sendo você.

```animacao
prova-com-media
```

## A diferença numa olhada

```sql Com GROUP BY: 3 linhas
SELECT setor, round(avg(salario)) AS media
FROM funcionarios
GROUP BY setor
ORDER BY setor;
```

| setor | media |
| --- | --- |
| Direção | 18000 |
| Tecnologia | 9000 |
| Vendas | 5667 |

```sql Com janela: 7 linhas
SELECT nome, setor, salario,
       round(avg(salario) OVER (PARTITION BY setor)) AS media_do_setor
FROM funcionarios
ORDER BY setor, salario DESC;
```

| nome | setor | salario | media_do_setor |
| --- | --- | --- | --- |
| Rita | Direção | 18000.00 | 18000 |
| Nina | Tecnologia | 12000.00 | 9000 |
| Quim | Tecnologia | 8000.00 | 9000 |
| Sara | Tecnologia | 7000.00 | 9000 |
| Leo | Vendas | 9000.00 | 5667 |
| Otto | Vendas | 4000.00 | 5667 |
| Paula | Vendas | 4000.00 | 5667 |

Agora dá para comparar cada pessoa com a média do **próprio** setor.

## As partes do OVER

- **`OVER ()`** — a janela é a tabela **inteira**.
- **`PARTITION BY setor`** — uma janela **por setor**.
- **`ORDER BY`** — a ordem **dentro** da janela. Necessária para [ranking](/conceitos/ranking-no-sql) e [acumulados](/conceitos/lag-lead-e-acumulados).

## Percentual do total

Antes, era preciso uma subquery. Com a janela:

```sql
SELECT nome, salario,
       round(100 * salario / sum(salario) OVER (), 1) AS pct_da_folha,
       round(100 * salario / sum(salario) OVER (PARTITION BY setor), 1) AS pct_do_setor
FROM funcionarios
ORDER BY salario DESC
LIMIT 4;
```

| nome | salario | pct_da_folha | pct_do_setor |
| --- | --- | --- | --- |
| Rita | 18000.00 | 29.0 | 100.0 |
| Nina | 12000.00 | 19.4 | 44.4 |
| Leo | 9000.00 | 14.5 | 52.9 |
| Quim | 8000.00 | 12.9 | 29.6 |

## Filtrar pelo resultado da janela

```sql
SELECT nome FROM funcionarios
WHERE salario > avg(salario) OVER (PARTITION BY setor);
```

```text
ERROR: window functions are not allowed in WHERE
```

A janela é calculada **depois** do `WHERE`. Calcule numa etapa e filtre na seguinte:

```sql
WITH com_media AS (
  SELECT nome, setor, salario, avg(salario) OVER (PARTITION BY setor) AS media
  FROM funcionarios
)
SELECT nome, setor, salario FROM com_media WHERE salario > media ORDER BY nome;
```

| nome | setor | salario |
| --- | --- | --- |
| Leo | Vendas | 9000.00 |
| Nina | Tecnologia | 12000.00 |

> [!sim] Quando usar
>
> Sempre que a frase tiver “**de cada**” junto com “**comparado com**”: a venda de cada dia comparada com a do anterior, o salário de cada pessoa comparado com o do setor.
