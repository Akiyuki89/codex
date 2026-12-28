> [!definicao]
>
> **Restrições** (*constraints*) são regras presas à tabela. O banco **recusa** qualquer gravação que as quebre, venha de onde vier.

> [!analogia] A catraca do metrô
>
> O cartaz “favor pagar a passagem” depende da boa vontade. A **catraca** não deixa passar. Regra no código do site é o cartaz: outro programa, um script ou alguém com pressa passa por cima. Regra no banco é a catraca.

```animacao
cartaz-e-catraca
```

## As quatro

| Regra | Diz |
| --- | --- |
| `NOT NULL` | Não pode ficar vazio |
| `UNIQUE` | Não pode repetir |
| `CHECK (condição)` | Precisa cumprir esta condição |
| `DEFAULT valor` | Se ninguém disser, é este |

## Dê nome às regras

O nome aparece na mensagem de erro. Compare `produtos_check1` com isto:

```sql
CREATE TABLE promocoes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produto_id INTEGER NOT NULL REFERENCES produtos (id),
  preco_de NUMERIC(10, 2) NOT NULL,
  preco_por NUMERIC(10, 2) NOT NULL,
  CONSTRAINT promocao_tem_de_ser_mais_barata CHECK (preco_por < preco_de)
);
```

```sql
INSERT INTO promocoes (produto_id, preco_de, preco_por) VALUES (1, 20, 25);
```

```text
ERROR: new row for relation "promocoes" violates check constraint "promocao_tem_de_ser_mais_barata"
DETAIL: Failing row contains (1, 1, 20.00, 25.00).
```

O `CHECK` comparou **duas colunas** da mesma linha. Quem ler o erro entende na hora.

## Único em conjunto

Um cliente só pode avaliar cada produto uma vez. O cliente repete, o produto repete, o **par** não:

```sql
CREATE TABLE avaliacoes (
  cliente_id INTEGER NOT NULL REFERENCES clientes (id),
  produto_id INTEGER NOT NULL REFERENCES produtos (id),
  nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  UNIQUE (cliente_id, produto_id)
);

INSERT INTO avaliacoes VALUES (1, 1, 5), (1, 2, 4), (2, 1, 3);
```

```sql
INSERT INTO avaliacoes VALUES (1, 1, 2);
```

```text
ERROR: duplicate key value violates unique constraint "avaliacoes_cliente_id_produto_id_key"
DETAIL: Key (cliente_id, produto_id)=(1, 1) already exists.
```

## NULL e as regras

- **`UNIQUE`** aceita vários `NULL`: “não sei” não é igual a “não sei”. No SQL Server, só um.
- **`CHECK`** deixa passar o `NULL`. A regra só barra quem dá **falso**, e `NULL > 0` dá “não sei”. Por isso, `NOT NULL` e `CHECK` andam juntos.

## Validar no programa ou no banco?

**Nos dois.** Cada um serve a alguém:

> [!sim] No programa
>
> Mostra “o e-mail precisa ter @” ao lado do campo, antes de enviar. É gentileza com a pessoa.

> [!sim] No banco
>
> Garante que o erro não entra nem pelo script das 3 da manhã. É proteção do dado.

> [!atencao] Regra nova em tabela velha
>
> Se já existem linhas que quebram a regra, o `ALTER TABLE ... ADD CONSTRAINT` falha. Primeiro ache e conserte: `SELECT * FROM t WHERE NOT (condição)`.
