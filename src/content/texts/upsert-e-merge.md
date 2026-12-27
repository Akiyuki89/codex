> [!definicao]
>
> **Upsert** é a mistura de *update* com *insert*: **se a linha não existe, cria; se existe, atualiza**. Tudo num comando só.

> [!analogia] O cartão de fidelidade
>
> Na padaria, você dá o telefone. Se já tem cadastro, somam um ponto. Se não tem, fazem o cadastro na hora com um ponto. O atendente não manda você voltar outro dia para saber qual dos dois é.

```animacao
cartao-de-fidelidade
```

## Por que não procurar antes?

Parece natural: “procuro; se não achei, insiro”. Funciona sozinho no seu computador. Com dois pedidos ao mesmo tempo:

| Pedido A | Pedido B |
| --- | --- |
| Procura: não existe | |
| | Procura: não existe |
| Insere | |
| | Insere **de novo**, ou dá erro |

O upsert decide **dentro do banco**, e não sobra brecha entre as duas etapas.

## ON CONFLICT

```sql
CREATE TABLE pontos (cliente_id INTEGER PRIMARY KEY, total INTEGER NOT NULL);

INSERT INTO pontos VALUES (1, 10)
ON CONFLICT (cliente_id) DO UPDATE SET total = pontos.total + EXCLUDED.total;

INSERT INTO pontos VALUES (1, 5)
ON CONFLICT (cliente_id) DO UPDATE SET total = pontos.total + EXCLUDED.total;

SELECT * FROM pontos;
```

| cliente_id | total |
| --- | --- |
| 1 | 15 |

- **`ON CONFLICT (cliente_id)`** — “se já houver alguém com este `cliente_id`”. A coluna precisa ser única.
- **`pontos.total`** — o valor que **já estava** lá.
- **`EXCLUDED.total`** — o valor que **tentou entrar**.

Só quer ignorar o repetido? `ON CONFLICT DO NOTHING`:

```sql
INSERT INTO clientes (nome, email) VALUES ('Ana de novo', 'ana@exemplo.com')
ON CONFLICT (email) DO NOTHING;

SELECT count(*) AS anas FROM clientes WHERE email = 'ana@exemplo.com';
```

| anas |
| --- |
| 1 |

## MERGE: sincronizar duas listas

Chegou a planilha do fornecedor com preços novos. Quem existe, atualiza. Quem não existe, entra:

```sql
CREATE TABLE planilha (nome TEXT, preco NUMERIC(10, 2));
INSERT INTO planilha VALUES ('Caderno', 21.00), ('Grampeador', 28.00);

MERGE INTO produtos AS p
USING planilha AS f ON f.nome = p.nome
WHEN MATCHED THEN UPDATE SET preco = f.preco
WHEN NOT MATCHED THEN INSERT (nome, preco) VALUES (f.nome, f.preco);

SELECT nome, preco FROM produtos WHERE nome IN ('Caderno', 'Grampeador') ORDER BY nome;
```

| nome | preco |
| --- | --- |
| Caderno | 21.00 |
| Grampeador | 28.00 |

## Nos outros bancos

| Banco | Upsert simples | `MERGE` |
| --- | --- | --- |
| PostgreSQL | `ON CONFLICT` | Sim |
| SQLite | `ON CONFLICT` | Não |
| MySQL | `ON DUPLICATE KEY UPDATE` | Não |
| SQL Server e Oracle | Use `MERGE` | Sim |

> [!atencao] MERGE não é à prova de corrida
>
> Com dois `MERGE` ao mesmo tempo, os dois podem concluir que a linha não existe, e um deles falha por duplicidade. Para muitas gravações simultâneas no PostgreSQL, o `ON CONFLICT` é o mais seguro.
