> [!definicao]
>
> `LATERAL` permite que uma subconsulta no `FROM` **use as colunas** da tabela que veio antes. Ela roda **uma vez para cada linha**.

> [!analogia] O carteiro com perguntas
>
> O carteiro vai de casa em casa. Em cada porta pergunta: “quais são as **suas** duas últimas encomendas?”. A pergunta é a mesma, mas depende **de quem abriu**. Sem `LATERAL`, ele teria de fazer a pergunta antes de saber em que casa está.

```animacao
carteiro-de-casa-em-casa
```

## Os dois últimos pedidos de cada cliente

```sql
SELECT c.nome, u.id, u.status, u.criado_em
FROM clientes c
CROSS JOIN LATERAL (
  SELECT p.id, p.status, p.criado_em
  FROM pedidos p
  WHERE p.cliente_id = c.id          -- c vem da tabela ao lado
  ORDER BY p.criado_em DESC
  LIMIT 2
) AS u
ORDER BY c.nome, u.criado_em DESC;
```

| nome | id | status | criado_em |
| --- | --- | --- | --- |
| Ana | 6 | aberto | 2026-04-15 |
| Ana | 3 | enviado | 2026-03-20 |
| Bia | 5 | pago | 2026-04-10 |
| Bia | 2 | pago | 2026-03-05 |
| Caio | 4 | cancelado | 2026-04-02 |

Um `JOIN` comum não consegue pôr um `LIMIT` **por cliente**.

## Quem não tem pedido

Com `CROSS JOIN`, a Duda e o Edu somem. Para mantê-los, use `LEFT JOIN LATERAL ... ON true`:

```sql
SELECT c.nome, u.id AS ultimo_pedido
FROM clientes c
LEFT JOIN LATERAL (
  SELECT p.id FROM pedidos p WHERE p.cliente_id = c.id ORDER BY p.criado_em DESC LIMIT 1
) AS u ON true
ORDER BY c.nome;
```

| nome | ultimo_pedido |
| --- | --- |
| Ana | 6 |
| Bia | 5 |
| Caio | 4 |
| Duda | NULL |
| Edu | NULL |

## Reaproveitar uma conta

O apelido de uma coluna não pode ser usado na coluna seguinte. Com `LATERAL`, dá para calcular em etapas:

```sql
SELECT p.nome, x.com_desconto, y.parcela
FROM produtos p
CROSS JOIN LATERAL (SELECT round(p.preco * 0.9, 2) AS com_desconto) x
CROSS JOIN LATERAL (SELECT round(x.com_desconto / 3, 2) AS parcela) y
WHERE p.preco > 100;
```

| nome | com_desconto | parcela |
| --- | --- | --- |
| Mochila | 135.00 | 45.00 |

## Por que pode ser rápido

Com um índice em `pedidos (cliente_id, criado_em DESC)`, cada volta lê **duas** linhas e para. Para “os dois últimos de cada um dos 20 clientes desta página”, é imbatível.

| Situação | Melhor caminho |
| --- | --- |
| Poucos clientes, muitos pedidos de cada | `LATERAL` com índice |
| **Todos** os clientes de uma vez | [row_number](/conceitos/ranking-no-sql) |
| Só **um** por cliente | [DISTINCT ON](/conceitos/distinct-on-e-top-n) |

> [!atencao] Funções já são laterais
>
> `FROM pedidos p, jsonb_array_elements(p.itens)` funciona sem escrever `LATERAL`: para funções, ele é automático.
