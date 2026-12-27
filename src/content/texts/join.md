> [!definicao]
>
> `JOIN` junta **linhas de duas tabelas** em uma só, a partir de algo que elas têm em comum. O `INNER JOIN`, que é o padrão, mantém só as linhas que **têm par**.

> [!analogia] Os pares de meias
>
> Numa gaveta, os pés esquerdos. Na outra, os direitos. Você pega cada esquerdo e procura o direito **da mesma cor**. Achou, junta. Meia sem par fica de fora. A cor é a condição do `ON`.

```animacao
pares-de-meias
```

## O pedido só sabe o número

```sql
SELECT id, cliente_id, status FROM pedidos WHERE id <= 3 ORDER BY id;
```

| id | cliente_id | status |
| --- | --- | --- |
| 1 | 1 | pago |
| 2 | 2 | pago |
| 3 | 1 | enviado |

Quem é o cliente 1? O pedido não sabe. O nome mora na tabela de clientes. O `JOIN` busca:

```sql
SELECT p.id AS pedido, c.nome AS cliente, p.status
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id
ORDER BY p.id;
```

| pedido | cliente | status |
| --- | --- | --- |
| 1 | Ana | pago |
| 2 | Bia | pago |
| 3 | Ana | enviado |
| 4 | Caio | cancelado |
| 5 | Bia | pago |
| 6 | Ana | aberto |

Leia o `ON` assim: “o cliente cujo **id** é igual ao **cliente_id** deste pedido”.

## Passo a passo

1. Pega o pedido 1, que tem `cliente_id` 1.
2. Procura em clientes quem tem `id` 1. É a Ana.
3. Cola as duas linhas lado a lado.
4. Repete com o próximo pedido.

A Ana apareceu **três vezes**: ela tem três pedidos. Isso está certo. O resultado tem uma linha **por par** encontrado.

## Quem ficou de fora

A Duda e o Edu nunca compraram. Nenhum pedido aponta para eles, então o `INNER JOIN` não os mostra. Quer vê-los assim mesmo? É o [LEFT JOIN](/conceitos/left-right-e-full-join).

## Filtrar depois de juntar

```sql
SELECT p.id AS pedido, c.nome, c.cidade
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE c.cidade = 'Recife' AND p.status = 'pago';
```

| pedido | nome | cidade |
| --- | --- | --- |
| 1 | Ana | Recife |

Com as tabelas coladas, o `WHERE` pode usar colunas **das duas**.

## Os três erros de quem começa

- **Esquecer o prefixo.** As duas tabelas têm `id`. Escreva `p.id` ou `c.id`, senão vem o erro “coluna ambígua”.
- **Ligar as colunas erradas.** `ON c.id = p.id` junta o cliente 1 com o **pedido** 1. Não dá erro, só dá resultado errado.
- **Usar vírgula no lugar do JOIN.** `FROM pedidos, clientes` sem condição cola **tudo com tudo**.

> [!atencao] E a velocidade?
>
> Juntar é o trabalho mais comum de um banco relacional, e ele é muito bom nisso. O que deixa lento é faltar [índice](/conceitos/indices) na coluna da ligação.
