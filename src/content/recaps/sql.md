## select-e-filtros
- `SELECT` escolhe colunas, `WHERE` filtra linhas e `ORDER BY` ordena.
- Sem `ORDER BY`, a ordem não é garantida.
- Compare com `IS NULL`: `= NULL` nunca é verdadeiro.

## join
- `INNER JOIN` mantém só as linhas com par. `LEFT JOIN` mantém todas as da esquerda.
- Filtrar a tabela da direita no `WHERE` anula o `LEFT JOIN`. Ponha a condição no `ON`.
- Juntar duas listas grandes multiplica linhas e distorce somas.

## agregacao-com-group-by
- `GROUP BY` reúne linhas iguais, e `COUNT`, `SUM` e `AVG` dão um resultado por grupo.
- `COUNT(*)` conta todas as linhas. `COUNT(coluna)` ignora os nulos.
- Para ver o detalhe ao lado do total, use funções de janela.

## normalizacao
- Cada informação fica em um só lugar, e cada coluna depende da chave da sua tabela.
- Não guarde uma lista em uma coluna de texto: crie outra tabela.
- Nem toda repetição é erro. O preço da compra precisa ficar gravado no pedido.

## indices
- É uma cópia organizada de colunas, que leva direto às linhas, como o índice de um livro.
- Acelera a leitura, ocupa espaço e deixa a escrita mais lenta.
- Uma função sobre a coluna esconde o índice, e em índices compostos a ordem importa.

## cte
- `WITH` dá nome a uma consulta intermediária, só durante aquela instrução.
- A versão recursiva percorre hierarquias e precisa de uma condição de parada.
- Serve para organizar. Não é, por si só, uma otimização.
