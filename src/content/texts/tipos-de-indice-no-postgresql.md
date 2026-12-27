> [!definicao]
>
> O PostgreSQL tem **vários tipos** de índice. Cada um foi feito para um tipo de **pergunta**. O padrão, [B-tree](/conceitos/b-tree), resolve a maioria.

> [!analogia] Cada busca, uma ferramenta
>
> Achar um **nome**: lista telefônica. Achar todas as receitas com **cenoura**: índice de ingredientes. Achar a padaria **mais perto**: mapa. Achar um extrato de **março** numa pilha guardada por data: etiquetas nas caixas. Usar o mapa para achar um nome não funciona.

```animacao
ferramentas-de-busca
```

| Tipo | Pergunta | Exemplo |
| --- | --- | --- |
| **B-tree** | Igual, maior, menor, em ordem | Id, data, preço |
| **GIN** | Contém? | Listas, [JSONB](/conceitos/indices-em-jsonb), [busca em texto](/conceitos/busca-textual-e-pg-trgm) |
| **GiST** | Cruza? Está perto? | [Reservas](/conceitos/restricoes-avancadas-no-postgresql), [mapas](/conceitos/postgis-e-timescaledb) |
| **BRIN** | Em que bloco da pilha? | Registros gravados em ordem de data |
| **Hash** | É igual? | Raro. O B-tree quase sempre basta |

## GIN: o índice de ingredientes

Uma linha tem **vários** valores, e o índice aponta de cada valor para as linhas:

```sql
CREATE TABLE receitas AS
SELECT n AS id, ARRAY['ing' || n % 500, 'ing' || n % 77, 'ing' || n % 900] AS ingredientes
FROM generate_series(1, 100000) n;
CREATE INDEX receitas_ing_idx ON receitas USING gin (ingredientes);
ANALYZE receitas;

EXPLAIN (COSTS OFF) SELECT * FROM receitas WHERE ingredientes @> '{ing12,ing5}';
```

```text
Bitmap Heap Scan on receitas
  Recheck Cond: (ingredientes @> '{ing12,ing5}'::text[])
  ->  Bitmap Index Scan on receitas_ing_idx
        Index Cond: (ingredientes @> '{ing12,ing5}'::text[])
```

Ele lê a lista do 12, a do 5, e fica com quem está **nas duas**. O preço: gravar é mais lento, porque cada linha entra em várias listas.

## BRIN: as etiquetas nas caixas

Não aponta para linhas. Anota só o **menor e o maior** valor de cada grupo de páginas:

```sql
CREATE TABLE leituras AS
SELECT n AS id, TIMESTAMPTZ '2026-01-01' + n * INTERVAL '10 seconds' AS quando
FROM generate_series(1, 1000000) n;
CREATE INDEX leituras_btree ON leituras (quando);
CREATE INDEX leituras_brin ON leituras USING brin (quando);

SELECT indexrelid::regclass AS indice, pg_size_pretty(pg_relation_size(indexrelid)) AS tamanho
FROM pg_index WHERE indrelid = 'leituras'::regclass ORDER BY 1;
```

| indice | tamanho |
| --- | --- |
| leituras_btree | 21 MB |
| leituras_brin | 24 kB |

Centenas de vezes menor. Só funciona se a tabela está **fisicamente** em ordem, como registros que chegam no tempo. Se os valores estão embaralhados, toda caixa vai “de janeiro a dezembro”, e a etiqueta não ajuda.

> [!atencao] Comece pelo B-tree
>
> Só troque quando a pergunta não for de igual, maior ou menor. A pergunta decide o índice, e não o tipo da coluna.
