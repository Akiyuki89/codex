> [!definicao]
>
> `DISTINCT ON (coluna)` devolve **uma linha inteira** para cada valor daquela coluna: a **primeira**, na ordem que você pedir. Só existe no PostgreSQL.

> [!analogia] O primeiro de cada fila
>
> Há três filas no parque, cada uma por ordem de chegada. Você pede: “venha **o primeiro de cada fila**”. Quem é o primeiro depende de como a fila foi organizada. É para isso que serve o `ORDER BY`.

```animacao
primeiro-de-cada-fila
```

## O último pedido de cada cliente

```sql
SELECT DISTINCT ON (cliente_id) cliente_id, id, status, criado_em
FROM pedidos
ORDER BY cliente_id, criado_em DESC;
```

| cliente_id | id | status | criado_em |
| --- | --- | --- | --- |
| 1 | 6 | aberto | 2026-04-15 |
| 2 | 5 | pago | 2026-04-10 |
| 3 | 4 | cancelado | 2026-04-02 |

Leia assim: “arrume por cliente e, em cada um, do mais novo para o mais velho. Fique com a primeira linha de cada”.

## A regra que dá erro

```sql
SELECT DISTINCT ON (cliente_id) cliente_id, id FROM pedidos ORDER BY criado_em DESC;
```

```text
ERROR: SELECT DISTINCT ON expressions must match initial ORDER BY expressions
```

O `ORDER BY` precisa **começar** pelas mesmas colunas do `ON`. Quer o resultado em outra ordem? Envolva:

```sql
SELECT * FROM (
  SELECT DISTINCT ON (cliente_id) cliente_id, id, criado_em
  FROM pedidos ORDER BY cliente_id, criado_em DESC
) AS ultimos
ORDER BY criado_em DESC;
```

| cliente_id | id | criado_em |
| --- | --- | --- |
| 1 | 6 | 2026-04-15 |
| 2 | 5 | 2026-04-10 |
| 3 | 4 | 2026-04-02 |

## Um, dois ou mais?

| Quero | Use |
| --- | --- |
| **Um** de cada grupo | `DISTINCT ON` |
| **N** de cada grupo, para todos | [row_number](/conceitos/ranking-no-sql) |
| **N** de cada, para poucos grupos | [LATERAL](/conceitos/lateral-join) com índice |
| Que funcione em outro banco | `row_number` |

## Deixar rápido

Um índice na mesma ordem evita ordenar tudo:

```sql
CREATE INDEX pedidos_ultimos_idx ON pedidos (cliente_id, criado_em DESC);
```

> [!atencao] Empate
>
> Dois pedidos no mesmo dia? O banco escolhe qualquer um, e pode mudar de um dia para o outro. Termine com um desempate: `ORDER BY cliente_id, criado_em DESC, id DESC`.
