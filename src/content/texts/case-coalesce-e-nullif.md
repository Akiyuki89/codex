> [!definicao]
>
> `CASE` é o **“se… então… senão”** do SQL. `COALESCE` troca um valor que falta por outro. `NULLIF` faz o contrário: transforma um valor em `NULL`.

> [!analogia] O termômetro da mãe
>
> “Abaixo de 37, vai à escola. Até 38, fica em casa. Acima, vai ao médico.” Ela mede **uma vez** e para na **primeira** regra que serve. Isso é o `CASE`. E o `COALESCE` é o plano B: “liga para o celular; se não tiver, para a casa; se não tiver, para a vizinha”.

```animacao
termometro
```

## CASE

```sql
SELECT nome, preco,
       CASE
         WHEN preco < 10 THEN 'barato'
         WHEN preco < 50 THEN 'médio'
         ELSE 'caro'
       END AS faixa
FROM produtos
ORDER BY preco;
```

| nome | preco | faixa |
| --- | --- | --- |
| Lápis | 2.00 | barato |
| Caneta azul | 3.00 | barato |
| Caderno | 20.00 | médio |
| Estojo | 35.00 | médio |
| Agenda 2027 | 45.00 | médio |
| Mochila | 150.00 | caro |

O Lápis custa 2, que é menor que 10 **e** menor que 50. Ele fica em “barato” porque o `CASE` **para na primeira** que dá certo. Se você inverter as duas linhas, ninguém será barato.

Sem `ELSE`, quem não se encaixa recebe `NULL`.

## Contar com CASE

Junte com `count` ou `sum` e monte um relatório de uma linha só:

```sql
SELECT count(CASE WHEN estoque = 0 THEN 1 END) AS esgotados,
       count(CASE WHEN estoque BETWEEN 1 AND 5 THEN 1 END) AS acabando,
       count(CASE WHEN estoque > 5 THEN 1 END) AS tranquilos
FROM produtos;
```

| esgotados | acabando | tranquilos |
| --- | --- | --- |
| 1 | 2 | 3 |

## Ordem do seu jeito

A ordem alfabética dos status não ajuda. Diga a sua:

```sql
SELECT id, status FROM pedidos
ORDER BY CASE status WHEN 'aberto' THEN 1 WHEN 'pago' THEN 2 WHEN 'enviado' THEN 3 ELSE 4 END, id;
```

| id | status |
| --- | --- |
| 6 | aberto |
| 1 | pago |
| 2 | pago |
| 5 | pago |
| 3 | enviado |
| 4 | cancelado |

## COALESCE: o plano B

```sql
SELECT nome, coalesce(telefone, email, 'sem contato') AS contato
FROM clientes
ORDER BY id;
```

| nome | contato |
| --- | --- |
| Ana | (81) 99999-1111 |
| Bia | bia@exemplo.com |
| Caio | 81 98888-2222 |
| Duda | duda@exemplo.com |
| Edu | (41) 97777-3333 |

Ele olha da esquerda para a direita e fica com o primeiro que **não é nulo**.

## NULLIF: a divisão por zero

```sql
SELECT 100 / 0;
```

```text
ERROR: division by zero
```

`NULLIF(a, b)` devolve `NULL` se os dois forem iguais. Dividir por `NULL` dá `NULL`, sem erro:

```sql
SELECT nome, estoque, round(100.0 / nullif(estoque, 0), 1) AS conta
FROM produtos
WHERE id IN (1, 3);
```

| nome | estoque | conta |
| --- | --- | --- |
| Caderno | 12 | 8.3 |
| Caneta azul | 0 | NULL |

Quer zero no lugar do vazio? `coalesce(100.0 / nullif(estoque, 0), 0)`.

> [!atencao] Regra de negócio espalhada
>
> Se “acima de 50 é caro” aparece em dez consultas, um dia alguém muda em nove. Ponha a regra num lugar só: uma [view](/conceitos/views) ou uma tabela de faixas.
