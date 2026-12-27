> [!definicao]
>
> Há dois caminhos para indexar JSONB: um **índice de expressão**, para **um campo** conhecido, ou um **GIN**, que indexa **tudo** o que há no documento.

> [!analogia] Etiqueta na capa ou índice remissivo
>
> Se todos procuram a pasta pelo **número do processo**, cole o número na capa. Se cada um procura por uma coisa, nome, rua ou data, alguém precisa ler as pastas inteiras e fazer um **índice de tudo**. Dá mais trabalho a cada pasta nova.

```animacao
etiqueta-na-capa
```

```sql
CREATE TABLE docs AS
SELECT n AS id, jsonb_build_object('email', 'p' || n || '@x.com', 'uf', (ARRAY['PE','SP','RN'])[1 + n % 3], 'nivel', n % 400) AS dados
FROM generate_series(1, 100000) n;
```

## Um campo só

```sql
CREATE INDEX docs_email_idx ON docs ((dados ->> 'email'));
ANALYZE docs;

EXPLAIN (COSTS OFF) SELECT id FROM docs WHERE dados ->> 'email' = 'p42@x.com';
```

```text
Index Scan using docs_email_idx on docs
  Index Cond: ((dados ->> 'email'::text) = 'p42@x.com'::text)
```

Repare nos **dois** pares de parênteses: a expressão precisa deles. O índice é um [B-tree](/conceitos/b-tree) comum, pequeno, e serve para ordenar também.

## Qualquer campo

```sql
CREATE INDEX docs_tudo_idx ON docs USING gin (dados jsonb_path_ops);

EXPLAIN (COSTS OFF) SELECT id FROM docs WHERE dados @> '{"uf": "PE", "nivel": 42}';
```

```text
Bitmap Heap Scan on docs
  Recheck Cond: (dados @> '{"uf": "PE", "nivel": 42}'::jsonb)
  ->  Bitmap Index Scan on docs_tudo_idx
        Index Cond: (dados @> '{"uf": "PE", "nivel": 42}'::jsonb)
```

Um índice serve para qualquer combinação de campos, desde que você pergunte com `@>`.

## As duas versões do GIN

| | Padrão (`jsonb_ops`) | `jsonb_path_ops` |
| --- | --- | --- |
| Entende | `@>`, `?`, `?\|`, `?&`, `@?`, `@@` | `@>`, `@?`, `@@` |
| Tamanho | Maior | Menor |
| Escolha | Pergunta “existe o campo?” | Só contenção. O mais comum |

## O índice que não é usado

> [!nao] Pergunta diferente
>
> Com o GIN acima, `WHERE dados ->> 'uf' = 'PE'` lê a tabela **toda**. O GIN conhece `@>`, não a seta. Reescreva como `dados @> '{"uf": "PE"}'`.

## Qual escolher

- **Igualdade ou ordem num campo fixo** — expressão.
- **Filtros que mudam a cada tela** — GIN.
- **Maior que, menor que, entre** — expressão, com conversão: `((dados ->> 'nivel')::int)`.

> [!atencao] Coluna gerada, o meio-termo
>
> `email TEXT GENERATED ALWAYS AS (dados ->> 'email') STORED` cria uma coluna de verdade, com estatísticas próprias, que se atualiza sozinha. Veja [colunas geradas](/conceitos/generated-columns).
