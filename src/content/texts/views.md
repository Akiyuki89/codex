> [!definicao]
>
> Uma **view** é um `SELECT` **salvo com um nome**. Você consulta a view como se fosse uma tabela, mas ela não guarda dados: a cada uso, a consulta roda de novo.

> [!analogia] A janela da cozinha
>
> A janela mostra o quintal. Você não tem **outro** quintal: tem uma **vista** dele. Se cair uma folha lá fora, você vê na hora. E dá para fazer uma janela que mostre só o jardim e não o lixo.

```animacao
janela-da-cozinha
```

## Criar e usar

```sql
CREATE VIEW resumo_de_pedidos AS
SELECT p.id, c.nome AS cliente, p.status, p.criado_em,
       sum(i.quantidade * i.preco_unitario) AS total
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN itens_pedido i ON i.pedido_id = p.id
GROUP BY p.id, c.nome, p.status, p.criado_em;

SELECT cliente, total FROM resumo_de_pedidos WHERE status = 'pago' ORDER BY total DESC;
```

| cliente | total |
| --- | --- |
| Bia | 150.00 |
| Bia | 100.00 |
| Ana | 55.00 |

Quem usa não precisa saber que há três tabelas por trás.

## Três bons motivos

- **Simplificar** — o `JOIN` comprido fica num lugar só.
- **Padronizar** — “total do pedido” é calculado de **um jeito**, em todos os relatórios.
- **Proteger** — mostre só o que pode ser visto:

```sql
CREATE VIEW clientes_para_o_suporte AS
SELECT id, nome, cidade, left(email, 2) || '***' AS email FROM clientes;

SELECT * FROM clientes_para_o_suporte ORDER BY id LIMIT 2;
```

| id | nome | cidade | email |
| --- | --- | --- | --- |
| 1 | Ana | Recife | an*** |
| 2 | Bia | São Paulo | bi*** |

O time de suporte recebe permissão na **view**, e não na tabela.

## Sempre em dia

```sql
UPDATE clientes SET cidade = 'Olinda' WHERE id = 1;

SELECT nome, cidade FROM clientes_para_o_suporte WHERE id = 1;
```

| nome | cidade |
| --- | --- |
| Ana | Olinda |

## Dá para gravar numa view?

Em views simples, de uma tabela só e sem agrupamento, sim: o `INSERT` e o `UPDATE` passam para a tabela. Com `GROUP BY` ou `DISTINCT`, não.

> [!atencao] Camadas de cebola
>
> View que usa view que usa view. A consulta parece simples e, por dentro, junta 14 tabelas para mostrar um nome. Quando ficar lento, olhe o [EXPLAIN](/conceitos/explain-no-sql): ele mostra as tabelas de verdade.
