> [!definicao]
>
> `RETURNING` faz um `INSERT`, `UPDATE` ou `DELETE` **devolver as linhas** que tocou, como se fosse um `SELECT`.

> [!analogia] O recibo na hora
>
> Você entrega o casaco na chapelaria e recebe **na mesma hora** a ficha 47. Sem o recibo, teria de voltar ao fim da fila para perguntar “qual é o número do meu casaco?”. E, enquanto isso, alguém pode ter entregado outro casaco igual.

```animacao
recibo-da-chapelaria
```

## O id que acabou de nascer

```sql
INSERT INTO clientes (nome, email) VALUES ('Fábio', 'fabio@exemplo.com')
RETURNING id, criado_em IS NOT NULL AS tem_data;
```

| id | tem_data |
| --- | --- |
| 6 | true |

Uma ida ao banco, sem risco de pegar o id de outra pessoa.

## Antes e depois

Do PostgreSQL 18 em diante, `old` e `new` mostram os dois lados:

```sql
UPDATE produtos SET preco = round(preco * 1.10, 2) WHERE preco < 25
RETURNING nome, old.preco AS antes, new.preco AS depois;
```

| nome | antes | depois |
| --- | --- | --- |
| Caderno | 20.00 | 22.00 |
| Caneta azul | 3.00 | 3.30 |
| Lápis | 2.00 | 2.20 |

## O que foi apagado

```sql
DELETE FROM itens_pedido WHERE pedido_id = 4 RETURNING produto_id, quantidade;
```

| produto_id | quantidade |
| --- | --- |
| 2 | 1 |

## Encadear

Mover linhas de uma tabela para outra, num comando só:

```sql
CREATE TABLE pedidos_arquivados (LIKE pedidos);

WITH movidos AS (
  DELETE FROM pedidos WHERE status = 'cancelado' RETURNING *
)
INSERT INTO pedidos_arquivados SELECT * FROM movidos
RETURNING id, status;
```

| id | status |
| --- | --- |
| 4 | cancelado |

Ou tudo acontece, ou nada. Não existe o instante em que o pedido sumiu de um lado e ainda não chegou ao outro.

## Criou ou atualizou?

Num [upsert](/conceitos/upsert-e-merge), dá para saber qual dos dois aconteceu:

```sql
INSERT INTO clientes (nome, email) VALUES ('Ana Lima', 'ana@exemplo.com')
ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome
RETURNING id, new.nome, old.nome AS era, old.id IS NULL AS e_novo;
```

| id | nome | era | e_novo |
| --- | --- | --- | --- |
| 1 | Ana Lima | Ana | false |

> [!atencao] Só o necessário
>
> `RETURNING *` num `UPDATE` de 100 mil linhas traz as 100 mil pela rede. Peça as colunas, ou não peça nada.
