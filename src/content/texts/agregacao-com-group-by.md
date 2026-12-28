> [!definicao]
>
> `GROUP BY` separa as linhas em **grupos** que têm o mesmo valor. As funções de agregação fazem a conta **em cada grupo**.

> [!analogia] Separar as moedas
>
> Você vira o cofrinho na mesa. Primeiro faz **montinhos**: os de 1 real, os de 50 centavos. Depois conta **cada montinho**. Fazer os montinhos é o `GROUP BY`. Contar é o `COUNT`.

```animacao
montinhos-de-moedas
```

## Um montinho por status

```sql
SELECT status, count(*) AS quantos
FROM pedidos
GROUP BY status
ORDER BY quantos DESC, status;
```

| status | quantos |
| --- | --- |
| pago | 3 |
| aberto | 1 |
| cancelado | 1 |
| enviado | 1 |

Eram 6 linhas e viraram 4: uma para cada status diferente.

## A regra de ouro

```sql
SELECT setor, nome, count(*) FROM funcionarios GROUP BY setor;
```

```text
ERROR: column "funcionarios.nome" must appear in the GROUP BY clause or be used in an aggregate function
```

No montinho “Vendas” há três nomes. Qual mostrar? O banco não adivinha. Cada coluna do `SELECT` precisa estar:

- no **`GROUP BY`**; ou
- dentro de uma **função de agregação**.

> [!sim] Dá certo
>
> `SELECT setor, count(*)`, porque o setor é o mesmo no montinho todo.

> [!sim] Também dá certo
>
> `SELECT setor, max(nome)`, porque você disse **qual** nome quer.

## Vendas por cliente

```sql
SELECT c.nome,
       count(DISTINCT p.id) AS pedidos,
       sum(i.quantidade * i.preco_unitario) AS total
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY c.id, c.nome
ORDER BY total DESC;
```

| nome | pedidos | total |
| --- | --- | --- |
| Bia | 2 | 250.00 |
| Ana | 3 | 200.00 |

Por que `count(DISTINCT p.id)`? Depois do `JOIN` com os itens, um pedido com dois produtos aparece em **duas linhas**. Sem o `DISTINCT`, ele seria contado duas vezes.

Agrupar por `c.id` também importa: duas clientes chamadas Ana não podem virar uma só.

## Por mês

```sql
SELECT date_trunc('month', criado_em)::date AS mes, count(*) AS pedidos
FROM pedidos
GROUP BY mes
ORDER BY mes;
```

| mes | pedidos |
| --- | --- |
| 2026-03-01 | 3 |
| 2026-04-01 | 3 |

`date_trunc` corta a data no começo do mês. Assim, todos os dias de março caem no mesmo montinho.

## Onde está quem não comprou?

A Duda e o Edu sumiram da lista de vendas: não têm pedidos, então não entram em nenhum montinho. Para vê-los com zero:

```sql
SELECT c.nome, count(p.id) AS pedidos
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nome
ORDER BY pedidos DESC, c.nome;
```

| nome | pedidos |
| --- | --- |
| Ana | 3 |
| Bia | 2 |
| Caio | 1 |
| Duda | 0 |
| Edu | 0 |

Repare: `count(p.id)`, e não `count(*)`. A Duda tem **uma linha** no resultado, com o pedido vazio. O `count(*)` contaria essa linha e diria 1.
