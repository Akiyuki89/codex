> [!definicao]
>
> Um **índice** é uma lista ordenada que diz **onde está** cada valor de uma coluna. Com ele, o banco vai direto às linhas certas. Sem ele, lê uma por uma. No D1 isso pesa duas vezes: demora mais e **custa mais**, porque a conta é por linha lida.

> [!analogia] O índice do livro de receitas
>
> Você quer as receitas com banana. Sem índice, folheia as 400 páginas. Com índice, abre no fim, acha "banana: 12, 87, 230" e lê **três páginas**. O índice ocupa folhas e precisa ser refeito a cada receita nova. Vale a pena porque você procura mais do que escreve.

```animacao
indice-de-receitas-cloudflare
```

## Medir antes de mexer

Uma tabela com 20 mil pedidos, criada no D1 do computador:

```sql migrations/0001_pedidos.sql
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente INTEGER NOT NULL, situacao TEXT NOT NULL, total INTEGER NOT NULL);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
INSERT INTO pedidos (cliente, situacao, total)
SELECT i % 1000, CASE WHEN i % 50 = 0 THEN 'aberto' ELSE 'pago' END, i % 300 FROM n;
```

```js index.js
export default {
  async fetch(request, env) {
    const sql = new URL(request.url).searchParams.get("sql");     // só para medir, no computador
    const { results, meta } = await env.BANCO.prepare(sql).run();
    return new Response(`devolveu ${results.length}, leu ${meta.rows_read}\n`);
  },
};
```

```text os pedidos de um cliente, sem índice
devolveu 20, leu 20000
SCAN pedidos
```

Vinte linhas úteis, e o banco leu **as vinte mil**. O `EXPLAIN QUERY PLAN` mostra a causa: `SCAN` é "folheei tudo".

## Criar o índice

```sql migrations/0002_indice.sql
CREATE INDEX pedidos_cliente ON pedidos (cliente);
```

```text a mesma pergunta, com índice
devolveu 20, leu 21
SEARCH pedidos USING INDEX pedidos_cliente (cliente=?)
```

Agora é `SEARCH ... USING INDEX`: foi direto ao ponto.

## O que muda na conta

Uma página com essa consulta, aberta 3 milhões de vezes por mês, com os preços de **dezembro de 2026**:

```js conta.mjs
const visitas = 3_000_000, incluido = 25e9, porMilhao = 0.001;
for (const [nome, linhas] of [["sem índice", 20_000], ["com índice", 20]]) {
  const lidas = visitas * linhas;
  console.log(nome, "->", (lidas / 1e6).toLocaleString("pt-BR"), "milhões de linhas, US$", (Math.max(0, lidas - incluido) / 1e6 * porMilhao).toFixed(2));
}
```

```text por mês
sem índice -> 60.000 milhões de linhas, US$ 35.00
com índice -> 60 milhões de linhas, US$ 0.00
```

O dinheiro ainda é pouco. O problema maior é outro: o banco atende uma consulta por vez, e a lenta **segura a fila** de todos. No plano grátis, 250 visitas dessas acabam com a cota do dia.

## A ordem das colunas

Um índice com duas colunas funciona como lista telefônica: sobrenome e depois nome. Serve para "Silva" e para "Silva, Ana". **Não serve** para "todas as Anas".

```sql migrations/0003_composto.sql
CREATE INDEX pedidos_situacao_total ON pedidos (situacao, total);
```

```text três perguntas ao mesmo índice
WHERE situacao = 'aberto'
   SEARCH pedidos USING INDEX pedidos_situacao_total (situacao=?)
WHERE situacao = 'aberto' AND total > 250
   SEARCH pedidos USING INDEX pedidos_situacao_total (situacao=? AND total>?)
WHERE total > 250
   SCAN pedidos
```

A terceira voltou ao `SCAN`, porque o índice começa por `situacao`.

## Outros jeitos de perder o índice

| Escrito assim | O que acontece | Melhor |
| --- | --- | --- |
| `WHERE lower(email) = ?` | A função esconde a coluna | Grave já em minúsculas |
| `WHERE nome LIKE '%ana%'` | Não há começo para procurar | Busca de texto, com FTS5 |
| `ORDER BY total` sem índice | Lê tudo para ordenar | Índice que termina em `total` |
| `SELECT COUNT(*)` a cada visita | Conta todas as linhas | Guarde o número pronto |

```ramos
Criar um índice?
Olhe as consultas que mais rodam
A coluna aparece no WHERE de uma consulta frequente -> sim
A tabela tem poucas centenas de linhas -> não faz diferença
A tabela recebe muito mais gravação que leitura -> pense duas vezes
```

> [!nao] Índice também se paga na gravação
>
> Gravar um pedido nesta tabela escreve **três** linhas: a da tabela e uma em cada índice. O D1 cobra as três. Apague índice que nenhuma consulta usa. Mais sobre isso em [quando não criar um índice](/conceitos/quando-nao-criar-indice).

> [!atencao] O painel aponta o culpado
>
> Em vez de adivinhar, veja no painel do D1 as consultas que mais leram linhas. Ou guarde o `meta.rows_read` nos seus registros e procure as que leram muito e devolveram pouco.
