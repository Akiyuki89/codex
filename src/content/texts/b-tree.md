> [!definicao]
>
> A **B-tree** é uma árvore **larga e baixa**, com os valores em ordem. Cada parada no caminho elimina quase tudo e aponta para a próxima, até a **folha**, que diz onde está a linha.

> [!analogia] As placas do shopping
>
> Na entrada: “lojas 1 a 300, à esquerda; 301 a 600, à direita”. No corredor: “301 a 320 nesta ala”. Na ala, as portas estão em ordem. Três placas, e você achou a loja 317 entre 600, sem olhar vitrine por vitrine.

```animacao
placas-do-shopping
```

## Quantos passos?

Cada **página** do índice tem 8 kB e guarda centenas de placas. Por isso a árvore cresce para os lados, quase nunca para baixo:

```sql
CREATE EXTENSION IF NOT EXISTS pageinspect;
CREATE TABLE mil AS SELECT n FROM generate_series(1, 1000) n;
CREATE TABLE milhao AS SELECT n FROM generate_series(1, 1000000) n;
CREATE INDEX mil_idx ON mil (n);
CREATE INDEX milhao_idx ON milhao (n);

SELECT 'mil' AS linhas, level + 1 AS niveis FROM bt_metap('mil_idx')
UNION ALL
SELECT 'um milhão', level + 1 FROM bt_metap('milhao_idx');
```

| linhas | niveis |
| --- | --- |
| mil | 2 |
| um milhão | 3 |

Mil vezes mais linhas, **um** nível a mais.

## Para que ele serve

| Operação | Usa? |
| --- | --- |
| `=`, `<`, `>`, `BETWEEN`, `IN` | Sim |
| `IS NULL` | Sim |
| `ORDER BY`, `min`, `max` | Sim, já está em ordem |
| `LIKE 'Ca%'` | Só com `text_pattern_ops` ou ordenação `C` |
| `LIKE '%aderno'` | Não |
| “A lista contém X” | Não: use [GIN](/conceitos/tipos-de-indice-no-postgresql) |

A pegadinha do `LIKE`: em português, a ordem alfabética do idioma não combina com comparação de prefixo. Crie assim:

```sql
CREATE INDEX produtos_nome_prefixo_idx ON produtos (nome text_pattern_ops);
```

## As folhas de mãos dadas

As folhas são ligadas uma à outra. Para “preço entre 10 e 50”, o banco desce **uma** vez até o 10 e anda para o lado até passar do 50.

## Por que o UUID aleatório atrapalha

Valor crescente entra sempre na **última** folha. Valor aleatório entra no meio de uma folha cheia, que precisa se **dividir** em duas. O índice fica maior e com buracos: compare em [UUID ou identity](/conceitos/uuid-ou-identity).

> [!atencao] Muitos repetidos?
>
> Quando um valor aparece mil vezes, o PostgreSQL guarda o valor **uma** vez com a lista de endereços. Índices em colunas repetitivas ficam bem menores do que parecem.
