> [!definicao]
>
> Os **tipos** do dia a dia no PostgreSQL são poucos: `INTEGER` e `BIGINT` para contar, `NUMERIC` para valores exatos e `TEXT` para textos.

> [!analogia] Os potes da despensa
>
> Farinha vai no pote grande, sal no pequeno. Sopa em **peneira** é má ideia, mesmo que a peneira seja do tamanho certo. Dinheiro em `FLOAT` é sopa na peneira: vaza um pouquinho a cada vez.

```animacao
potes-da-despensa
```

## Números inteiros

| Tipo | Vai até | Ocupa |
| --- | --- | --- |
| `SMALLINT` | 32 mil | 2 bytes |
| `INTEGER` | 2,1 bilhões | 4 bytes |
| `BIGINT` | 9 quintilhões | 8 bytes |

Parece muito, mas 2,1 bilhões acabam: basta uma tabela de eventos com 6 milhões de linhas por dia, e em um ano você chegou lá. O erro vem de madrugada:

```sql
SELECT 2147483647 + 1;
```

```text
ERROR: integer out of range
```

## Dinheiro

```sql
SELECT (0.1::float8 + 0.2::float8 = 0.3::float8) AS float_acerta,
       (0.1::numeric + 0.2::numeric = 0.3::numeric) AS numeric_acerta;
```

| float_acerta | numeric_acerta |
| --- | --- |
| false | true |

`FLOAT` guarda uma **aproximação**. Serve para temperatura e distância, onde a oitava casa não importa. `NUMERIC(10, 2)` guarda **exato**: até 10 dígitos, 2 deles depois da vírgula.

> [!sim] Outra saída
>
> Guardar **centavos** em `BIGINT`: R$ 19,90 vira 1990. É exato e rápido. Só não esqueça de dividir na hora de mostrar.

> [!nao] O tipo MONEY
>
> Ele existe, mas depende da configuração de idioma do servidor. Evite.

## Texto

```sql
SELECT pg_column_size('Ana'::text) AS em_text,
       pg_column_size('Ana'::varchar(200)) AS em_varchar,
       pg_column_size('Ana'::char(20)) AS em_char;
```

| em_text | em_varchar | em_char |
| --- | --- | --- |
| 7 | 7 | 24 |

`TEXT` e `VARCHAR(200)` ocupam o **mesmo**: só o que foi escrito. O `CHAR(20)` completa com espaços, e quase nunca é o que você quer.

Use `TEXT`. Se há um limite **de verdade**, escreva a regra:

```sql
CREATE TABLE avisos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo TEXT NOT NULL CHECK (length(titulo) BETWEEN 3 AND 80)
);
```

Mudar um `CHECK` depois é simples. E ele aceita um **mínimo**, coisa que o `VARCHAR` não faz.

## CEP, CPF e telefone

São **texto**. Você não soma dois CEPs, e o número `01310` perderia o zero.

> [!atencao] Espaço conta
>
> A ordem das colunas muda o tamanho da linha: o PostgreSQL alinha valores de 8 bytes. Em tabelas com bilhões de linhas, pôr as colunas largas primeiro (`BIGINT`, `TIMESTAMPTZ`) economiza disco. Nas outras, prefira a ordem que faz sentido para quem lê.
