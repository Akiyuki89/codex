> [!definicao]
>
> No disco, a tabela é uma pilha de **páginas** de 8 kB. Cada página guarda várias **tuplas**, que são as versões das linhas. O banco nunca lê uma linha sozinha: lê a **página**.

> [!analogia] O álbum de figurinhas
>
> Para ver uma figurinha, você abre a **página** toda. Figurinha gigante não cabe: vai para um envelope no fim do álbum, com um bilhete “ver envelope 3”. E, se a figurinha rasgou, cola-se outra **em um espaço livre**.

```animacao
album-de-figurinhas
```

## Ver as páginas

```sql
CREATE TABLE figurinhas AS SELECT n AS id, 'figura ' || n AS nome FROM generate_series(1, 1000) n;

SELECT ctid, id FROM figurinhas WHERE id IN (1, 2, 186, 1000);
```

| ctid | id |
| --- | --- |
| (0,1) | 1 |
| (0,2) | 2 |
| (1,1) | 186 |
| (5,75) | 1000 |

`(0,1)` é página 0, posição 1. As linhas vizinhas moram juntas, e lê-las custa **uma** página só.

## Quanto ocupa

```sql
SELECT pg_size_pretty(pg_relation_size('figurinhas')) AS so_a_tabela,
       pg_relation_size('figurinhas') / 8192 AS paginas,
       pg_size_pretty(pg_total_relation_size('figurinhas')) AS com_indices_e_toast;
```

| so_a_tabela | paginas | com_indices_e_toast |
| --- | --- | --- |
| 64 kB | 8 | 72 kB |

## O envelope: TOAST

Uma linha precisa caber numa página. Valores acima de uns 2 kB são **comprimidos** e, se preciso, guardados numa tabela à parte, chamada TOAST. É automático.

A consequência prática: um `SELECT *` que não precisava do texto de 5 MB **busca o envelope** à toa. Mais um motivo para listar as colunas.

## A atualização barata: HOT

Um `UPDATE` cria uma linha nova. Normalmente, **todos** os índices ganham uma entrada nova também. Mas, se nenhuma coluna indexada mudou e há espaço **na mesma página**, os índices não são tocados. Isso se chama HOT.

Tabela atualizada o tempo todo? Deixe folga nas páginas:

```sql
CREATE TABLE contadores (id INTEGER PRIMARY KEY, valor BIGINT) WITH (fillfactor = 80);
```

E confira se está funcionando:

```sql
SELECT relname, n_tup_upd AS atualizacoes, n_tup_hot_upd AS baratas FROM pg_stat_user_tables LIMIT 0;
```

> [!atencao] Índice que ninguém vê
>
> Um índice numa coluna que muda a cada minuto, como `visto_em`, impede o HOT na tabela **inteira**. Às vezes, apagar um índice acelera mais do que criar.
