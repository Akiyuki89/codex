> [!definicao]
>
> Um **índice** é uma estrutura **à parte**, ordenada, que diz em que lugar da tabela está cada valor. Com ele, o banco vai direto à linha em vez de ler tudo.

> [!analogia] O fim do livro de receitas
>
> Onde está o bolo de cenoura? Sem índice, você folheia as 800 páginas. Com o índice do final, procura a letra **B**, lê “bolo de cenoura, 312” e abre na 312. O índice não é a receita: é o **atalho** até ela.

```animacao
indice-do-livro
```

## Ver com os próprios olhos

Vamos criar 200 mil visitas e procurar as de uma pessoa:

```sql
CREATE TABLE visitas AS
SELECT n AS id, (n * 7919) % 50000 AS cliente_id, DATE '2026-01-01' + n % 300 AS dia
FROM generate_series(1, 200000) AS n;

ANALYZE visitas;
```

```sql Sem índice
EXPLAIN (COSTS OFF) SELECT * FROM visitas WHERE cliente_id = 42;
```

```text
Seq Scan on visitas
  Filter: (cliente_id = 42)
```

*Seq Scan* é ler a tabela **inteira**, linha por linha. Agora, com o índice:

```sql Com índice
CREATE INDEX visitas_cliente_idx ON visitas (cliente_id);

EXPLAIN (COSTS OFF) SELECT * FROM visitas WHERE cliente_id = 42;
```

```text
Bitmap Heap Scan on visitas
  Recheck Cond: (cliente_id = 42)
  ->  Bitmap Index Scan on visitas_cliente_idx
        Index Cond: (cliente_id = 42)
```

O banco passou a usar o índice **sozinho**. Você não muda a consulta.

## Por que é tão rápido

O índice é uma **árvore**. A cada passo, ela descarta quase tudo:

| Linhas na tabela | Sem índice, lê | Com índice, desce |
| --- | --- | --- |
| Mil | Mil | 2 níveis |
| 1 milhão | 1 milhão | 3 níveis |
| 1 bilhão | 1 bilhão | 4 a 5 níveis |

A tabela cresceu um milhão de vezes, e a busca ganhou dois ou três passos. É a mesma ideia da [busca binária](/conceitos/busca-binaria): crescimento [logarítmico](/conceitos/complexidade-big-o).

## Onde ele ajuda

- **`WHERE`** — achar por igualdade ou por intervalo.
- **`JOIN`** — achar o par na outra tabela.
- **`ORDER BY`** — o índice **já está em ordem**.
- **`UNIQUE`** — conferir se o valor já existe.

## Quais já existem

Chave primária e `UNIQUE` criam índice sozinhos. **Chave estrangeira não**, na maioria dos bancos. É o primeiro lugar a olhar quando algo está lento.

> [!atencao] Não é de graça
>
> O índice ocupa disco e precisa ser atualizado a cada `INSERT`, `UPDATE` e `DELETE`. Dez índices numa tabela são dez lugares para escrever. Crie os que servem a consultas **de verdade**: veja [quando não criar](/conceitos/quando-nao-criar-indice).
