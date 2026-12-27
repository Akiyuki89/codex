> [!definicao]
>
> `LEFT JOIN` mantém **todas** as linhas da tabela da esquerda, mesmo as que **não têm par**. Onde falta par, as colunas da direita vêm `NULL`.

> [!analogia] A lista de presença
>
> A professora tem a lista da turma, **à esquerda**, e as provas entregues, **à direita**. Ela chama **todos** da lista. Quem não entregou continua na lista, com a nota **em branco**. Se usasse só as provas, o aluno que faltou desapareceria, e é justo dele que ela precisa saber.

```animacao
lista-de-presenca
```

## Todos os clientes, com ou sem pedido

```sql
SELECT c.nome, p.id AS pedido
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
ORDER BY c.id, p.id;
```

| nome | pedido |
| --- | --- |
| Ana | 1 |
| Ana | 3 |
| Ana | 6 |
| Bia | 2 |
| Bia | 5 |
| Caio | 4 |
| Duda | NULL |
| Edu | NULL |

A “esquerda” é a tabela que vem **antes** da palavra `JOIN`.

## Só quem não tem par

O truque mais útil do `LEFT JOIN`: ficar com quem veio em branco.

```sql
SELECT c.nome
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL;
```

| nome |
| --- |
| Edu |
| Duda |

São os clientes que nunca compraram. Filtre sempre por uma coluna que **nunca** é nula na outra tabela, como a chave primária.

## Os quatro lado a lado

| Tipo | Fica quem | Em uma frase |
| --- | --- | --- |
| `INNER JOIN` | Tem par nos dois lados | Só os casais |
| `LEFT JOIN` | Está na esquerda | Todos da minha lista |
| `RIGHT JOIN` | Está na direita | O `LEFT` ao contrário |
| `FULL JOIN` | Está em qualquer um | Ninguém fica de fora |

O `RIGHT JOIN` quase não se usa: basta trocar a ordem das tabelas e escrever `LEFT`. Fica mais fácil de ler.

## FULL JOIN: achar as diferenças

Bom para comparar duas listas, como o estoque do sistema e a contagem da prateleira:

```sql
CREATE TABLE contagem (nome TEXT, contado INTEGER);
INSERT INTO contagem VALUES ('Caderno', 12), ('Mochila', 2), ('Apontador', 6);

SELECT coalesce(p.nome, c.nome) AS produto, p.estoque AS sistema, c.contado
FROM produtos p
FULL JOIN contagem c ON c.nome = p.nome
WHERE p.estoque IS DISTINCT FROM c.contado
ORDER BY produto;
```

| produto | sistema | contado |
| --- | --- | --- |
| Agenda 2027 | 5 | NULL |
| Apontador | NULL | 6 |
| Caneta azul | 0 | NULL |
| Estojo | 7 | NULL |
| Lápis | 40 | NULL |
| Mochila | 3 | 2 |

O Apontador está na prateleira e não no sistema. O Estojo está no sistema e ninguém contou. A Mochila tem uma a menos. O MySQL não tem `FULL JOIN`.

## O LEFT que vira INNER sem avisar

Queremos **todos** os clientes e, se houver, os pedidos **pagos**:

```sql Errado: a Duda sumiu
SELECT c.nome, p.id AS pedido_pago
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'pago'
ORDER BY c.id, p.id;
```

| nome | pedido_pago |
| --- | --- |
| Ana | 1 |
| Bia | 2 |
| Bia | 5 |

O `LEFT` deixou a Duda com `status` nulo. Depois, o `WHERE` perguntou “nulo é igual a pago?” e a jogou fora. A condição sobre a **direita** vai no `ON`:

```sql Certo: todos aparecem
SELECT c.nome, p.id AS pedido_pago
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'pago'
ORDER BY c.id, p.id;
```

| nome | pedido_pago |
| --- | --- |
| Ana | 1 |
| Bia | 2 |
| Bia | 5 |
| Caio | NULL |
| Duda | NULL |
| Edu | NULL |

> [!atencao] Regra para guardar
>
> No `LEFT JOIN`, o `ON` decide **quem é par**. O `WHERE` decide **quem fica no resultado**.
