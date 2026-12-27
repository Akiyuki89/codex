> [!definicao]
>
> `UPDATE` **muda** linhas que já existem. `DELETE` **apaga** linhas. O `WHERE` diz **quais**. Sem ele, são **todas**.

> [!analogia] O corretivo e a tesoura
>
> `UPDATE` é o corretivo, e `DELETE` é a tesoura. O `WHERE` é o dedo que aponta a ficha certa. Sem o dedo, o corretivo passa na gaveta **inteira**.

```animacao
corretivo-sem-mira
```

## Mudar

```sql
UPDATE produtos
SET preco = 22.00, estoque = estoque - 1
WHERE id = 1;

SELECT nome, preco, estoque FROM produtos WHERE id = 1;
```

| nome | preco | estoque |
| --- | --- | --- |
| Caderno | 22.00 | 11 |

O `estoque - 1` usa o valor **que está no banco agora**. É mais seguro do que ler 12 no programa, calcular 11 e gravar 11: enquanto você calculava, outra venda pode ter mudado o número.

## Apagar

```sql
DELETE FROM itens_pedido WHERE pedido_id = 4;
DELETE FROM pedidos WHERE id = 4;

SELECT count(*) AS pedidos_restantes FROM pedidos;
```

| pedidos_restantes |
| --- |
| 5 |

Primeiro os itens, depois o pedido. Na ordem inversa, a [chave estrangeira](/conceitos/chave-estrangeira) não deixa.

## O pior dia da vida de alguém

```sql
UPDATE clientes SET email = 'ana@novo.com';
```

Faltou `WHERE id = 1`. Agora **todos** os clientes têm o e-mail da Ana. O banco não pergunta “tem certeza?”.

## O cinto de segurança

```sql
BEGIN;

UPDATE produtos SET preco = preco * 1.10 WHERE categoria_id = 2;

SELECT nome, preco FROM produtos WHERE categoria_id = 2 ORDER BY id;
```

| nome | preco |
| --- | --- |
| Caderno | 24.20 |
| Agenda 2027 | 49.50 |

Olhe com calma. Está certo? `COMMIT;`. Está errado? `ROLLBACK;`, e nada aconteceu:

```sql
ROLLBACK;

SELECT nome, preco FROM produtos WHERE categoria_id = 2 ORDER BY id;
```

| nome | preco |
| --- | --- |
| Caderno | 22.00 |
| Agenda 2027 | 45.00 |

## Mudar com base em outra tabela

O cliente devolveu o pedido 2. Os itens voltam para o estoque:

```sql
UPDATE produtos AS p
SET estoque = p.estoque + i.quantidade
FROM itens_pedido AS i
WHERE i.produto_id = p.id AND i.pedido_id = 2;

SELECT nome, estoque FROM produtos WHERE id = 2;
```

| nome | estoque |
| --- | --- |
| Mochila | 4 |

O `UPDATE ... FROM` é do PostgreSQL e do SQL Server. No MySQL, escreve-se `UPDATE produtos JOIN itens_pedido ... SET`.

- [ ] Rodei o `SELECT` com o mesmo `WHERE`
- [ ] A quantidade de linhas é a que eu esperava
- [ ] Estou dentro de um `BEGIN`
- [ ] Estou no banco certo, e não no de produção

> [!atencao] Apagar de vez ou só esconder?
>
> Muitos sistemas não apagam: marcam a linha como excluída. Há prós e contras em [auditoria e exclusão lógica](/conceitos/auditoria-e-exclusao-logica).
