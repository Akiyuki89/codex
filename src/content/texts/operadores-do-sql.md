> [!definicao]
>
> **Operadores** são os sinais que **comparam**, **calculam** e **combinam** valores. São eles que dizem ao `WHERE` quem entra e quem fica de fora.

> [!analogia] O segurança da festa
>
> “Só entra quem tem convite **e** mais de 18.” Precisa dos dois. “Só entra quem tem convite **ou** é da família.” Basta um. O `WHERE` é o segurança, e o operador é a regra que está na mão dele.

```animacao
seguranca-da-festa
```

## Comparar

| Operador | Significa |
| --- | --- |
| `=` | Igual |
| `<>` ou `!=` | Diferente |
| `<` e `<=` | Menor, menor ou igual |
| `>` e `>=` | Maior, maior ou igual |
| `IN (a, b, c)` | É um destes |
| `BETWEEN a AND b` | Está entre, contando as pontas |
| `LIKE` | Parece com, usando [curingas](/conceitos/like-e-curingas) |
| `IS NULL` | Está [sem valor](/conceitos/null-no-sql) |

```sql
SELECT nome, preco
FROM produtos
WHERE preco BETWEEN 20 AND 45
ORDER BY preco;
```

| nome | preco |
| --- | --- |
| Caderno | 20.00 |
| Estojo | 35.00 |
| Agenda 2027 | 45.00 |

O 20 e o 45 entraram: as pontas contam.

```sql
SELECT id, status FROM pedidos WHERE status IN ('pago', 'enviado') ORDER BY id;
```

| id | status |
| --- | --- |
| 1 | pago |
| 2 | pago |
| 3 | enviado |
| 5 | pago |

## Combinar

- **`AND`** — os dois lados precisam ser verdade.
- **`OR`** — basta um.
- **`NOT`** — inverte.

## A armadilha dos parênteses

Você quer produtos com **estoque alto** que sejam bem baratos **ou** bem caros. Escreve assim:

```sql Sem parênteses
SELECT nome, preco, estoque
FROM produtos
WHERE estoque > 10 AND preco < 5 OR preco > 100;
```

| nome | preco | estoque |
| --- | --- | --- |
| Mochila | 150.00 | 3 |
| Lápis | 2.00 | 40 |

A Mochila tem só 3 em estoque e apareceu. Por quê? O banco lê o `AND` **antes** do `OR`, como na matemática a multiplicação vem antes da soma. Ele entendeu: “(estoque alto e barato) **ou** (caro, com qualquer estoque)”.

```sql Com parênteses
SELECT nome, preco, estoque
FROM produtos
WHERE estoque > 10 AND (preco < 5 OR preco > 100);
```

| nome | preco | estoque |
| --- | --- | --- |
| Lápis | 2.00 | 40 |

> [!sim] Hábito que salva
>
> Misturou `AND` com `OR`? Ponha parênteses, **mesmo quando não precisa**. Quem for ler depois agradece.

## Calcular

```sql
SELECT nome, preco, estoque, preco * estoque AS valor_parado
FROM produtos
WHERE estoque > 0
ORDER BY valor_parado DESC
LIMIT 3;
```

| nome | preco | estoque | valor_parado |
| --- | --- | --- | --- |
| Mochila | 150.00 | 3 | 450.00 |
| Estojo | 35.00 | 7 | 245.00 |
| Caderno | 20.00 | 12 | 240.00 |

| Operador | Faz |
| --- | --- |
| `+` `-` `*` `/` | As quatro contas |
| `%` | O resto da divisão. `7 % 2` dá 1 |
| `\|\|` | Junta textos |

## BETWEEN com data e hora

`BETWEEN '2026-03-01' AND '2026-03-31'` funciona numa coluna `DATE`. Numa coluna com **hora**, o dia 31 vale só até a **meia-noite em ponto**, e as vendas do dia 31 às 10 h ficam de fora.

O jeito que nunca falha é “do dia 1 **inclusive** até o dia 1 do mês seguinte **exclusive**”:

```sql
SELECT id, criado_em
FROM pedidos
WHERE criado_em >= '2026-03-01' AND criado_em < '2026-04-01'
ORDER BY id;
```

| id | criado_em |
| --- | --- |
| 1 | 2026-03-01 |
| 2 | 2026-03-05 |
| 3 | 2026-03-20 |
