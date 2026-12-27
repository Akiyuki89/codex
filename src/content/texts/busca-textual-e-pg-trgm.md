> [!definicao]
>
> O PostgreSQL tem duas buscas em texto. A **textual** (*full text search*) entende **palavras** da língua. A por **trigramas** compara **pedacinhos** de três letras e acha o que é **parecido**.

> [!analogia] O bibliotecário e o amigo que lembra mais ou menos
>
> O bibliotecário entende: você pede “corridas” e ele traz livros sobre “**correr**”. O amigo distraído diz “aquele do **Machdo** de Assis”, e você sabe de quem ele fala, porque é quase igual. Um conhece a língua. O outro, a semelhança.

```animacao
bibliotecario-e-amigo
```

## Por palavras

```sql
CREATE TABLE artigos (
  id INTEGER PRIMARY KEY, titulo TEXT, corpo TEXT,
  busca TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('portuguese', titulo), 'A') || setweight(to_tsvector('portuguese', corpo), 'B')
  ) STORED
);
CREATE INDEX artigos_busca_idx ON artigos USING gin (busca);

INSERT INTO artigos VALUES
  (1, 'Como correr melhor', 'Dicas para as suas corridas de rua.'),
  (2, 'Bolos de cenoura', 'A receita da avó, com cobertura.'),
  (3, 'Tênis novos', 'Qual escolher para correr na chuva.');

SELECT id, titulo, round(ts_rank(busca, q)::numeric, 2) AS nota
FROM artigos, websearch_to_tsquery('portuguese', 'corrida') AS q
WHERE busca @@ q
ORDER BY nota DESC;
```

| id | titulo | nota |
| --- | --- | --- |
| 1 | Como correr melhor | 0.67 |
| 3 | Tênis novos | 0.24 |

Você pediu “corrida”, e ele achou “correr”. Veja o porquê:

```sql
SELECT to_tsvector('portuguese', 'As corridas de rua') AS vira;
```

| vira |
| --- |
| 'corr':2 'rua':4 |

As palavras são reduzidas à **raiz**, e as comuns, como “as” e “de”, somem. O peso `A` faz o título valer mais que o corpo.

`websearch_to_tsquery` entende o jeito que as pessoas buscam: `"bolo de cenoura" -chocolate`.

## Por parecença

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE TABLE autores (nome TEXT);
INSERT INTO autores VALUES ('Machado de Assis'), ('Clarice Lispector'), ('Jorge Amado');
CREATE INDEX autores_trgm_idx ON autores USING gin (nome gin_trgm_ops);

SELECT nome, round(similarity(nome, 'Machdo de Asis')::numeric, 2) AS parecido
FROM autores WHERE nome % 'Machdo de Asis';
```

| nome | parecido |
| --- | --- |
| Machado de Assis | 0.60 |

O mesmo índice também resolve o que o B-tree não consegue: `ILIKE '%assis%'`, com curinga **no começo**.

## Sem acento

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;
SELECT unaccent('Avó, maçã e pão') AS sem_acento;
```

| sem_acento |
| --- |
| Avo, maca e pao |

## Qual usar

| Preciso de | Use |
| --- | --- |
| Buscar palavras em artigos, com relevância | Textual |
| Nomes, códigos, erro de digitação, completar | Trigramas |
| Achar pelo **sentido**: “animal de estimação” e “cachorro” | [pgvector](/conceitos/pgvector) |
| Filtros, sinônimos, destaque e milhões de textos | Um buscador dedicado, como o Elasticsearch |

> [!atencao] Comece aqui
>
> Um buscador à parte é outro sistema para manter **igual** ao banco. Muita gente instala um para buscar em 50 mil produtos, e o PostgreSQL daria conta sozinho.
