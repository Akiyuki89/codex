> [!definicao]
>
> Um **índice composto** tem **mais de uma coluna**. Ele é ordenado pela primeira e, dentro dela, pela segunda, e assim por diante. Por isso, **a ordem importa**.

> [!analogia] A lista telefônica
>
> Ela é ordenada por **sobrenome** e, dentro dele, por nome. Achar “Silva, Ana”: um instante. Achar todos os “Silva”: também. Achar todas as **Anas**, de qualquer sobrenome? Aí é preciso ler a lista inteira. A lista é a mesma: a pergunta é que não combina com a ordem.

```animacao
lista-telefonica
```

## O caso mais comum

“Os últimos pedidos **deste cliente**”:

```sql
CREATE TABLE visitas AS
SELECT n AS id, (n * 7919) % 5000 AS cliente_id, DATE '2026-01-01' + n % 300 AS dia
FROM generate_series(1, 200000) AS n;
CREATE INDEX visitas_cliente_dia_idx ON visitas (cliente_id, dia DESC);
ANALYZE visitas;

EXPLAIN (COSTS OFF)
SELECT * FROM visitas WHERE cliente_id = 42 ORDER BY dia DESC LIMIT 5;
```

```text
Limit
  ->  Index Scan using visitas_cliente_dia_idx on visitas
        Index Cond: (cliente_id = 42)
```

Repare no que **não** apareceu: não há `Sort`. As linhas já saem em ordem, e o banco lê cinco e para.

## Para quem ele serve

Com um índice em `(cliente_id, dia)`:

| Filtro | Aproveita? |
| --- | --- |
| `cliente_id = 42` | Sim |
| `cliente_id = 42 AND dia = '2026-05-01'` | Sim, ao máximo |
| `cliente_id = 42 AND dia > '2026-05-01'` | Sim, ao máximo |
| `dia = '2026-05-01'` | Quase nada |

Um índice em `(cliente_id, dia)` torna desnecessário outro só em `(cliente_id)`.

## Qual coluna primeiro?

1. As que você compara com **`=`**.
2. Depois, **uma** de intervalo (`>`, `BETWEEN`) ou de `ORDER BY`.

> [!sim] Igualdade, depois intervalo
>
> `(cliente_id, dia)` para `cliente_id = 42 AND dia > X`. Vai ao cliente e lê um trecho contínuo.

> [!nao] Intervalo primeiro
>
> `(dia, cliente_id)`. Lê **todos** os clientes daquele período e descarta quase tudo.

> [!atencao] Skip scan
>
> O PostgreSQL 18 aprendeu a “pular” a primeira coluna quando ela tem **poucos** valores diferentes, como um status. Ajuda, mas não substitui a ordem certa.
