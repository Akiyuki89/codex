> [!definicao]
>
> As funções de **ranking** dão uma **posição** a cada linha dentro da janela. Elas só diferem no que fazem com o **empate**.

> [!analogia] O pódio com empate
>
> Dois corredores chegam juntos em 2º. O juiz pode dizer “2º, 2º e **4º**” (`RANK`), “2º, 2º e **3º**” (`DENSE_RANK`) ou jogar uma moeda e dizer “2º, 3º e 4º” (`ROW_NUMBER`).

```animacao
podio-com-empate
```

## As três lado a lado

```sql
SELECT nome, salario,
       row_number() OVER (ORDER BY salario DESC, id) AS row_number,
       rank()       OVER (ORDER BY salario DESC) AS rank,
       dense_rank() OVER (ORDER BY salario) AS dense_rank_crescente
FROM funcionarios
ORDER BY salario DESC, id;
```

| nome | salario | row_number | rank | dense_rank_crescente |
| --- | --- | --- | --- | --- |
| Rita | 18000.00 | 1 | 1 | 6 |
| Nina | 12000.00 | 2 | 2 | 5 |
| Leo | 9000.00 | 3 | 3 | 4 |
| Quim | 8000.00 | 4 | 4 | 3 |
| Sara | 7000.00 | 5 | 5 | 2 |
| Otto | 4000.00 | 6 | 6 | 1 |
| Paula | 4000.00 | 7 | 6 | 1 |

Otto e Paula empatam em 4000. No `rank`, os dois são 6º. Na ordem crescente, os dois são 1º no `dense_rank`, e a Sara é a 2ª.

## Os primeiros de cada grupo

O pedido mais comum de todo relatório: “os **N** maiores **de cada**…”.

```sql
WITH posicoes AS (
  SELECT nome, setor, salario,
         row_number() OVER (PARTITION BY setor ORDER BY salario DESC, id) AS pos
  FROM funcionarios
)
SELECT setor, pos, nome, salario
FROM posicoes
WHERE pos <= 2
ORDER BY setor, pos;
```

| setor | pos | nome | salario |
| --- | --- | --- | --- |
| Direção | 1 | Rita | 18000.00 |
| Tecnologia | 1 | Nina | 12000.00 |
| Tecnologia | 2 | Quim | 8000.00 |
| Vendas | 1 | Leo | 9000.00 |
| Vendas | 2 | Otto | 4000.00 |

O `LIMIT 2` não serviria: ele corta o resultado **inteiro**, não cada grupo.

## O último pedido de cada cliente

O mesmo molde, com a data decrescente:

```sql
WITH numerados AS (
  SELECT *, row_number() OVER (PARTITION BY cliente_id ORDER BY criado_em DESC, id DESC) AS n
  FROM pedidos
)
SELECT cliente_id, id AS ultimo_pedido, criado_em FROM numerados WHERE n = 1 ORDER BY cliente_id;
```

| cliente_id | ultimo_pedido | criado_em |
| --- | --- | --- |
| 1 | 6 | 2026-04-15 |
| 2 | 5 | 2026-04-10 |
| 3 | 4 | 2026-04-02 |

## Apagar duplicados, deixando um

```sql
CREATE TABLE inscritos (id INTEGER, email TEXT);
INSERT INTO inscritos VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, 'a@x.com'), (4, 'a@x.com');

DELETE FROM inscritos
WHERE id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY email ORDER BY id) AS n FROM inscritos
  ) t WHERE n > 1
);

SELECT * FROM inscritos ORDER BY id;
```

| id | email |
| --- | --- |
| 1 | a@x.com |
| 2 | b@x.com |

Dentro de cada e-mail, o primeiro recebe 1 e fica. Os outros vão embora.

## Dividir em fatias

`ntile(4)` reparte as linhas em 4 grupos de tamanho parecido: os 25% que mais compram, os 25% seguintes, e assim por diante.

> [!atencao] Qual usar?
>
> “Só um por grupo”: `row_number`. “Todo mundo que ficou em 1º, mesmo empatado”: `rank`. “As três **maiores notas**, não importa quantos alunos”: `dense_rank`.
