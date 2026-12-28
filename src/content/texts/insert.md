> [!definicao]
>
> `INSERT` **acrescenta linhas** a uma tabela.

> [!analogia] Preencher a ficha nova
>
> Você pega uma ficha em branco, escreve nos campos e põe na gaveta. O que deixou em branco recebe o **padrão** da casa ou fica vazio. Campo obrigatório vazio? A ficha é devolvida.

```animacao
ficha-nova-na-gaveta
```

## O molde

```sql
INSERT INTO produtos (nome, categoria_id, preco, estoque)
VALUES ('Borracha', 1, 1.50, 100);

SELECT id, nome, preco FROM produtos WHERE nome = 'Borracha';
```

| id | nome | preco |
| --- | --- | --- |
| 7 | Borracha | 1.50 |

Não informamos o `id`: o banco deu o próximo número.

> [!sim] Sempre liste as colunas
>
> `INSERT INTO produtos (nome, preco) VALUES (...)`. Funciona mesmo que alguém crie uma coluna nova amanhã.

> [!nao] Confiar na posição
>
> `INSERT INTO produtos VALUES (...)`. Uma coluna a mais na tabela e o preço vai parar no estoque.

## Várias de uma vez

```sql
INSERT INTO produtos (nome, categoria_id, preco, estoque)
VALUES
  ('Régua', 1, 4.00, 30),
  ('Compasso', 1, 18.00, 8),
  ('Tesoura', 1, 12.00, 15)
RETURNING id, nome;
```

| id | nome |
| --- | --- |
| 8 | Régua |
| 9 | Compasso |
| 10 | Tesoura |

Uma viagem ao banco em vez de três. Com mil linhas, a diferença é de segundos para milésimos.

O `RETURNING` devolve o que acabou de entrar, já com o `id`. Existe no PostgreSQL, no SQLite e no MariaDB. No SQL Server, chama-se `OUTPUT`.

## Tudo ou nada

```sql
INSERT INTO produtos (nome, preco) VALUES ('Cola', 5.00), ('Fita', -3.00);
```

```text
ERROR: new row for relation "produtos" violates check constraint "produtos_preco_check"
DETAIL: Failing row contains (12, Fita, null, -3.00, 0).
```

```sql
SELECT count(*) AS colas FROM produtos WHERE nome = 'Cola';
```

| colas |
| --- |
| 0 |

A cola estava certa e também não entrou. Um comando é **inteiro** ou não é.

## Copiar de outra tabela

```sql
CREATE TABLE lista_de_reposicao (produto TEXT, faltam INTEGER);

INSERT INTO lista_de_reposicao (produto, faltam)
SELECT nome, 10 - estoque FROM produtos WHERE estoque < 10;

SELECT * FROM lista_de_reposicao ORDER BY faltam DESC, produto LIMIT 3;
```

| produto | faltam |
| --- | --- |
| Caneta azul | 10 |
| Mochila | 7 |
| Agenda 2027 | 5 |

> [!atencao] Nunca monte o texto com o que o usuário digitou
>
> Juntar pedaços de texto para formar o comando abre a porta para a [injeção de SQL](/conceitos/sql-injection), o ataque mais famoso contra bancos.
