> [!definicao]
>
> Consultar JSONB é **filtrar** pelo conteúdo do documento e **abrir** o que está dentro dele em linhas e colunas comuns.

> [!analogia] A sacola do mercado
>
> Você pergunta “**tem leite** aí?” sem tirar nada da sacola: é a contenção. Para conferir a nota, você **põe tudo na bancada**, um item por vez: é abrir a lista em linhas.

```animacao
sacola-do-mercado
```

Os dados do exemplo:

```sql
CREATE TABLE sacolas (id INTEGER PRIMARY KEY, dados JSONB NOT NULL);
INSERT INTO sacolas VALUES
  (1, '{"cliente": "Ana", "pago": true, "itens": [{"nome": "leite", "qtd": 2, "preco": 5.5}, {"nome": "pão", "qtd": 6, "preco": 0.8}]}'),
  (2, '{"cliente": "Bia", "pago": false, "itens": [{"nome": "café", "qtd": 1, "preco": 18}]}');
```

## Tem isto dentro?

```sql
SELECT dados ->> 'cliente' AS cliente FROM sacolas WHERE dados @> '{"itens": [{"nome": "leite"}]}';
```

| cliente |
| --- |
| Ana |

`@>` lê-se “**contém**”. Você escreve só o pedaço que interessa. E `dados ? 'pago'` pergunta se o **campo** existe.

## Pôr na bancada

```sql
SELECT s.id, item ->> 'nome' AS nome, (item ->> 'qtd')::int * (item ->> 'preco')::numeric AS subtotal
FROM sacolas s
CROSS JOIN LATERAL jsonb_array_elements(s.dados -> 'itens') AS item
ORDER BY s.id, nome;
```

| id | nome | subtotal |
| --- | --- | --- |
| 1 | leite | 11.0 |
| 1 | pão | 4.8 |
| 2 | café | 18 |

## Uma tabela de verdade

`JSON_TABLE`, do padrão SQL, declara as colunas e os tipos de uma vez:

```sql
SELECT s.id, t.*
FROM sacolas s,
     JSON_TABLE(s.dados, '$.itens[*]' COLUMNS (
       ordem FOR ORDINALITY,
       nome TEXT PATH '$.nome',
       qtd INTEGER PATH '$.qtd',
       preco NUMERIC PATH '$.preco'
     )) AS t
ORDER BY s.id, t.ordem;
```

| id | ordem | nome | qtd | preco |
| --- | --- | --- | --- | --- |
| 1 | 1 | leite | 2 | 5.5 |
| 1 | 2 | pão | 6 | 0.8 |
| 2 | 1 | café | 1 | 18 |

É mais claro quando há muitas colunas. Existe desde o PostgreSQL 17.

## Procurar com condição

O *JSONPath* aceita filtros dentro do caminho:

```sql
SELECT id, jsonb_path_query_array(dados, '$.itens[*] ? (@.preco > 5).nome') AS caros FROM sacolas ORDER BY id;
```

| id | caros |
| --- | --- |
| 1 | ["leite"] |
| 2 | ["café"] |

`$` é o documento, `[*]` é “todos os itens”, `?` é “tal que” e `@` é o item da vez.

## O caminho de volta

```sql
SELECT jsonb_build_object('cliente', c.nome, 'pedidos', jsonb_agg(p.id ORDER BY p.id)) AS documento
FROM clientes c JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id ORDER BY c.id LIMIT 1;
```

| documento |
| --- |
| {"cliente": "Ana", "pedidos": [1, 3, 6]} |

> [!atencao] Valor que não converte
>
> Um documento com `"qtd": "duas"` derruba a consulta inteira no `::int`. O `JSON_TABLE` devolve `NULL` por padrão e segue. Para dados de terceiros, ele é o mais seguro.
