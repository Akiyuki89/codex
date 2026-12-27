> [!definicao]
>
> Uma **função** é um cálculo com nome guardado **no banco**. Ela recebe valores, devolve um resultado e é usada **dentro** de um `SELECT`, como `upper` ou `round`.

> [!analogia] O botão da calculadora
>
> Você calcula o preço com desconto toda hora: “vezes 0,9, arredonda”. Então ensina a calculadora: um **botão novo** que faz isso. Quando a regra do desconto mudar, muda no botão, e não na cabeça de cada um.

```animacao
botao-da-calculadora
```

## Uma função simples

```sql
CREATE FUNCTION preco_no_pix(preco NUMERIC) RETURNS NUMERIC
LANGUAGE sql IMMUTABLE
RETURN round(preco * 0.90, 2);

SELECT nome, preco, preco_no_pix(preco) AS no_pix FROM produtos WHERE id <= 2 ORDER BY id;
```

| nome | preco | no_pix |
| --- | --- | --- |
| Caderno | 20.00 | 18.00 |
| Mochila | 150.00 | 135.00 |

- **`(preco NUMERIC)`** — o que entra.
- **`RETURNS NUMERIC`** — o tipo do que sai.
- **`LANGUAGE sql`** — o corpo é SQL comum.
- **`IMMUTABLE`** — uma promessa: com a mesma entrada, a saída é sempre a mesma.

## Uma função que devolve uma tabela

```sql
CREATE FUNCTION pedidos_do_cliente(quem INTEGER)
RETURNS TABLE (pedido INTEGER, status TEXT, total NUMERIC)
LANGUAGE sql STABLE
BEGIN ATOMIC
  SELECT p.id, p.status, sum(i.quantidade * i.preco_unitario)
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.cliente_id = quem
  GROUP BY p.id
  ORDER BY p.id;
END;

SELECT * FROM pedidos_do_cliente(1);
```

| pedido | status | total |
| --- | --- | --- |
| 1 | pago | 55.00 |
| 3 | enviado | 55.00 |
| 6 | aberto | 90.00 |

Parece uma [view](/conceitos/views) que aceita **parâmetro**.

## A promessa que você faz

| Palavra | Você promete que |
| --- | --- |
| `IMMUTABLE` | O resultado só depende da entrada |
| `STABLE` | Só lê o banco, e não muda durante a consulta |
| `VOLATILE` | Nada: pode mudar a cada chamada. É o padrão |

O banco acredita em você. Prometer `IMMUTABLE` numa função que lê uma tabela dá resultado **errado** sem aviso.

> [!atencao] Uma chamada por linha
>
> Uma função que faz uma consulta por dentro, usada em 100 mil linhas, são 100 mil consultas escondidas. Quando der, resolva com `JOIN`.
