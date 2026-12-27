> [!definicao]
>
> **Seletividade** é a fração de linhas que o filtro deixa passar. Pouca linha, o índice vale a pena. Muita linha, é mais barato **ler tudo**.

> [!analogia] Recolher os ovos
>
> Três ovos marcados num galinheiro de mil ninhos: vá **direto** aos três. Oitocentos marcados: ande pelo corredor e recolha tudo, em vez de consultar a lista e correr de um lado para outro. Uns cinquenta: anote os corredores, **ponha em ordem** e passe uma vez só em cada.

```animacao
ovos-no-galinheiro
```

## Os três caminhos, na mesma tabela

```sql
CREATE TABLE ninhos AS
SELECT n AS id, (random(1, 1000)) AS marca, repeat('.', 80) AS resto FROM generate_series(1, 200000) n;
CREATE INDEX ninhos_marca_idx ON ninhos (marca);
CREATE INDEX ninhos_id_idx ON ninhos (id);
ANALYZE ninhos;
```

```sql Uma linha
EXPLAIN (COSTS OFF) SELECT * FROM ninhos WHERE id = 7;
```

```text
Index Scan using ninhos_id_idx on ninhos
  Index Cond: (id = 7)
```

```sql Umas mil linhas espalhadas
EXPLAIN (COSTS OFF) SELECT * FROM ninhos WHERE marca <= 5;
```

```text
Bitmap Heap Scan on ninhos
  Recheck Cond: (marca <= 5)
  ->  Bitmap Index Scan on ninhos_marca_idx
        Index Cond: (marca <= 5)
```

```sql Quase tudo
EXPLAIN (COSTS OFF) SELECT * FROM ninhos WHERE marca <= 800;
```

```text
Seq Scan on ninhos
  Filter: (marca <= 800)
```

O índice é o mesmo. O que mudou foi **quanto** passa pelo filtro.

## Por que o bitmap existe

Ir ao índice, depois à tabela, voltar ao índice, ir a outra página: esse vaivém é caro. O bitmap lê o índice **todo de uma vez**, marca as páginas num mapa e visita cada uma **uma vez**, em ordem. De quebra, ele combina dois índices com `AND` e `OR`.

## A ordem física também conta

Se a tabela foi gravada na ordem da coluna, as linhas vizinhas estão na mesma página, e o índice rende muito mais. O banco mede isso:

```sql
SELECT attname AS coluna, round(correlation::numeric, 1) AS correlacao
FROM pg_stats WHERE tablename = 'ninhos' AND attname IN ('id', 'marca') ORDER BY 1;
```

| coluna | correlacao |
| --- | --- |
| id | 1.0 |
| marca | 0.0 |

1 é ordem perfeita, 0 é bagunça.

## Coluna sim-ou-não

`ativo` com metade de cada: índice inútil. `ativo` com 1% de falsos: o índice ajuda **só** para procurar os falsos. O certo é o [parcial](/conceitos/indices-parciais-e-de-expressao): `WHERE NOT ativo`.

> [!atencao] Teste, não teime
>
> Desconfia do banco? Numa sessão de teste, `SET enable_seqscan = off;` e rode o `EXPLAIN ANALYZE` outra vez. Quase sempre o caminho que você queria é mais lento. Nunca deixe isso ligado em produção.
