> [!definicao]
>
> Um **covering index** (índice de cobertura) contém **todas** as colunas que a consulta usa. O banco responde só com ele, sem visitar a tabela: é o *Index Only Scan*.

> [!analogia] O cardápio com preço
>
> Um cardápio só com nomes faz você chamar o garçom para saber cada preço. Se o **preço já está** ao lado do nome, você decide sozinho. Mas, se imprimir junto a receita, a foto e a história do prato, o cardápio vira uma lista telefônica.

```animacao
cardapio-com-preco
```

## A carona

```sql
CREATE TABLE vendas AS
SELECT n AS id, n % 5000 AS cliente_id, DATE '2026-01-01' + n % 300 AS dia, (n % 900)::numeric AS valor, repeat('x', 200) AS observacao
FROM generate_series(1, 200000) n;

CREATE INDEX vendas_cobertura_idx ON vendas (cliente_id, dia) INCLUDE (valor);
```

```sql
VACUUM ANALYZE vendas;
```

```sql
EXPLAIN (COSTS OFF) SELECT dia, valor FROM vendas WHERE cliente_id = 42;
```

```text
Index Only Scan using vendas_cobertura_idx on vendas
  Index Cond: (cliente_id = 42)
```

- **`(cliente_id, dia)`** — as colunas de **busca**, em ordem.
- **`INCLUDE (valor)`** — vai de **carona** nas folhas. Não ajuda a procurar, mas evita abrir a tabela.

Peça `observacao`, e a mágica acaba: ela não está no índice.

## O papel do vacuum

O índice não sabe se a linha está visível para **você**: isso está na tabela. O banco mantém um mapa das páginas em que todas as linhas são visíveis para todos, e quem atualiza esse mapa é o [vacuum](/conceitos/vacuum).

Em `EXPLAIN ANALYZE`, olhe:

```text
Heap Fetches: 0
```

Zero é o ideal. Número alto quer dizer que ele teve de conferir na tabela, e o ganho sumiu.

## Quando usar

> [!sim] Consulta muito frequente e estreita
>
> “Preço e estoque pelo código”, mil vezes por segundo. Uma ou duas colunas de carona.

> [!nao] INCLUDE com seis colunas
>
> O índice fica quase do tamanho da tabela, e cada `UPDATE` em qualquer uma delas tem de mexer nele.

> [!atencao] UNIQUE com carona
>
> `CREATE UNIQUE INDEX ... (email) INCLUDE (nome)` garante e-mail sem repetir **e** responde o nome. O `INCLUDE` não entra na regra de unicidade.
