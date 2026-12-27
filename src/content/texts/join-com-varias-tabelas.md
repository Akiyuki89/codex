> [!definicao]
>
> Dá para encadear quantos `JOIN` precisar: cada um acrescenta **mais uma tabela** ao que já está montado. O cuidado é não **multiplicar linhas** sem perceber.

> [!analogia] Vagões do trem
>
> A locomotiva é a primeira tabela. Cada `JOIN` engata um vagão. Com um vagão por engate, tudo bem. Se em um engate entram **três** vagões, tudo que vem depois é repetido três vezes, inclusive o dinheiro.

```animacao
vagoes-do-trem
```

## Quatro tabelas

```sql
SELECT p.id AS pedido, c.nome AS cliente, pr.nome AS produto, i.quantidade
FROM pedidos p
JOIN clientes c      ON c.id = p.cliente_id
JOIN itens_pedido i  ON i.pedido_id = p.id
JOIN produtos pr     ON pr.id = i.produto_id
WHERE p.status = 'pago'
ORDER BY p.id, pr.nome;
```

| pedido | cliente | produto | quantidade |
| --- | --- | --- | --- |
| 1 | Ana | Caderno | 2 |
| 1 | Ana | Caneta azul | 5 |
| 2 | Bia | Mochila | 1 |
| 5 | Bia | Agenda 2027 | 1 |
| 5 | Bia | Caderno | 3 |

Siga as chaves como um mapa: pedido → cliente; pedido → itens → produto.

## A soma dobrada

Vamos registrar pagamentos. O pedido 1 vale 55 e foi pago em duas vezes:

```sql
CREATE TABLE pagamentos (id INTEGER PRIMARY KEY, pedido_id INTEGER, valor NUMERIC(10, 2));
INSERT INTO pagamentos VALUES (1, 1, 30.00), (2, 1, 25.00);

SELECT sum(i.quantidade * i.preco_unitario) AS vendido, sum(pg.valor) AS recebido
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN pagamentos pg  ON pg.pedido_id = p.id
WHERE p.id = 1;
```

| vendido | recebido |
| --- | --- |
| 110.00 | 110.00 |

Vendido 110? O pedido vale 55! Olhe as linhas antes da soma:

```sql
SELECT i.produto_id, i.quantidade * i.preco_unitario AS item, pg.id AS pagamento, pg.valor
FROM itens_pedido i
JOIN pagamentos pg ON pg.pedido_id = i.pedido_id
WHERE i.pedido_id = 1
ORDER BY i.produto_id, pg.id;
```

| produto_id | item | pagamento | valor |
| --- | --- | --- | --- |
| 1 | 40.00 | 1 | 30.00 |
| 1 | 40.00 | 2 | 25.00 |
| 3 | 15.00 | 1 | 30.00 |
| 3 | 15.00 | 2 | 25.00 |

São 2 itens × 2 pagamentos = 4 linhas. Cada item entrou na conta duas vezes, e cada pagamento também. **Não deu erro nenhum.** É assim que relatório errado chega à diretoria.

## A cura: resumir antes, juntar depois

```sql
WITH itens AS (
  SELECT pedido_id, sum(quantidade * preco_unitario) AS vendido
  FROM itens_pedido GROUP BY pedido_id
), pagos AS (
  SELECT pedido_id, sum(valor) AS recebido
  FROM pagamentos GROUP BY pedido_id
)
SELECT p.id, itens.vendido, coalesce(pagos.recebido, 0) AS recebido
FROM pedidos p
JOIN itens ON itens.pedido_id = p.id
LEFT JOIN pagos ON pagos.pedido_id = p.id
WHERE p.id <= 2
ORDER BY p.id;
```

| id | vendido | recebido |
| --- | --- | --- |
| 1 | 55.00 | 55.00 |
| 2 | 150.00 | 0 |

Cada lado vira **uma linha por pedido** antes de se encontrar com o outro. Um com um, nada se multiplica.

## Como desconfiar

- [ ] Sei quantas linhas deveriam sair e conferi com `count(*)`
- [ ] Testei o total de **um** pedido que conheço
- [ ] Não há dois “muitos” ligados ao mesmo pai na mesma soma
- [ ] Não usei `DISTINCT` para esconder repetição

> [!atencao] SUM(DISTINCT) não conserta
>
> Parece a solução, mas ele soma **valores** diferentes. Dois itens de 20 reais virariam um só.
