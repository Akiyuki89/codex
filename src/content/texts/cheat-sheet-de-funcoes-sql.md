> [!definicao]
>
> Uma **cola** para deixar aberta ao lado. Cada linha mostra a função, o que ela faz e o que devolve. Os resultados são do PostgreSQL 19.

> [!analogia] A tabuada na capa do caderno
>
> Ninguém tem vergonha de olhar a tabuada na capa. Com o uso, você para de olhar. Esta página é a sua capa do caderno.

## Texto

| Função | Faz | Resultado |
| --- | --- | --- |
| `upper('ana')` | Maiúsculas | `ANA` |
| `lower('ANA')` | Minúsculas | `ana` |
| `initcap('ana maria')` | Iniciais maiúsculas | `Ana Maria` |
| `length('ação')` | Quantas letras | `4` |
| `trim('  oi  ')` | Tira espaços das pontas | `oi` |
| `ltrim('0042', '0')` | Tira do começo | `42` |
| `left('Caderno', 3)` | As primeiras | `Cad` |
| `right('Caderno', 2)` | As últimas | `no` |
| `substring('Caderno' FROM 3 FOR 2)` | Do meio | `de` |
| `position('@' IN 'a@b')` | Onde está | `2` |
| `replace('a-b', '-', '/')` | Troca | `a/b` |
| `lpad('42', 5, '0')` | Completa à esquerda | `00042` |
| `split_part('a;b;c', ';', 2)` | Quebra e pega um | `b` |
| `repeat('ab', 3)` | Repete | `ababab` |
| `reverse('abc')` | Ao contrário | `cba` |
| `concat('a', NULL, 'b')` | Junta e ignora nulos | `ab` |
| `concat_ws(', ', 'a', NULL, 'b')` | Junta com separador | `a, b` |
| `starts_with('Caderno', 'Cad')` | Começa com | `true` |

Detalhes em [funções de texto](/conceitos/funcoes-de-texto-no-sql).

## Expressões regulares

| Função | Faz | Resultado |
| --- | --- | --- |
| `'abc123' ~ '\d+'` | Combina? | `true` |
| `regexp_replace('a1b2', '\d', '', 'g')` | Troca tudo que combina | `ab` |
| `regexp_substr('pedido 42', '\d+')` | Extrai | `42` |
| `regexp_count('a1b2c3', '\d')` | Conta | `3` |

## Números

| Função | Faz | Resultado |
| --- | --- | --- |
| `round(2.567, 2)` | Arredonda | `2.57` |
| `trunc(2.567, 2)` | Corta | `2.56` |
| `ceil(2.1)` | Para cima | `3` |
| `floor(2.9)` | Para baixo | `2` |
| `abs(-5)` | Sem sinal | `5` |
| `mod(7, 2)` | Resto | `1` |
| `power(2, 10)` | Potência | `1024` |
| `sqrt(16)` | Raiz | `4` |
| `greatest(3, 9, 5)` | O maior da lista | `9` |
| `least(3, 9, 5)` | O menor da lista | `3` |
| `random(1, 6)` | Sorteia entre 1 e 6 | varia |

## Datas

| Função | Faz | Resultado |
| --- | --- | --- |
| `current_date` | Hoje | varia |
| `now()` | Agora, com fuso | varia |
| `DATE '2026-01-31' + 1` | Soma dias | `2026-02-01` |
| `DATE '2026-03-10' - DATE '2026-03-01'` | Dias entre duas datas | `9` |
| `extract(year FROM DATE '2026-04-15')` | Uma parte | `2026` |
| `date_trunc('month', DATE '2026-04-15')::date` | Começo do mês | `2026-04-01` |
| `to_char(DATE '2026-04-15', 'DD/MM/YYYY')` | Formata | `15/04/2026` |
| `to_date('15/04/2026', 'DD/MM/YYYY')` | Lê um texto | `2026-04-15` |
| `make_date(2026, 4, 15)` | Monta | `2026-04-15` |

Detalhes em [funções de data](/conceitos/funcoes-de-data-no-sql).

## Nulos e condições

| Função | Faz | Resultado |
| --- | --- | --- |
| `coalesce(NULL, NULL, 'c')` | O primeiro que não é nulo | `c` |
| `nullif(5, 5)` | Nulo se forem iguais | `NULL` |
| `5 IS DISTINCT FROM NULL` | Diferente, contando o nulo | `true` |
| `CASE WHEN 1 > 0 THEN 'sim' ELSE 'não' END` | Se, então, senão | `sim` |
| `CAST('42' AS INTEGER)` | Converte | `42` |

## Agregação

Para muitas linhas, um valor.

| Função | Faz |
| --- | --- |
| `count(*)` | Conta linhas |
| `count(c)` | Conta onde `c` não é nulo |
| `count(DISTINCT c)` | Conta valores diferentes |
| `sum(c)`, `avg(c)` | Soma e média |
| `min(c)`, `max(c)` | Menor e maior |
| `string_agg(c, ', ' ORDER BY c)` | Junta textos |
| `array_agg(c)` | Junta numa lista |
| `bool_and(c)`, `bool_or(c)` | Todos? Algum? |
| `percentile_cont(0.5) WITHIN GROUP (ORDER BY c)` | Mediana |
| `f(c) FILTER (WHERE x)` | Só as linhas que cumprem `x` |

## Janela

Sempre com `OVER (PARTITION BY ... ORDER BY ...)`.

| Função | Faz |
| --- | --- |
| `row_number()` | Numera, sem repetir |
| `rank()` | Repete no empate e pula |
| `dense_rank()` | Repete no empate e não pula |
| `ntile(4)` | Divide em 4 partes |
| `lag(c)`, `lead(c)` | A linha anterior e a seguinte |
| `first_value(c)`, `last_value(c)` | A primeira e a última da moldura |
| `sum(c) OVER (ORDER BY d ROWS UNBOUNDED PRECEDING)` | Acumulado |

## JSON

| Escreva | Faz | Resultado |
| --- | --- | --- |
| `'{"a": 1}'::jsonb -> 'a'` | Lê como JSON | `1` |
| `'{"a": "x"}'::jsonb ->> 'a'` | Lê como texto | `x` |
| `json_build_object('id', 1)` | Monta um objeto | `{"id" : 1}` |
| `json_agg(c)` | Junta linhas numa lista | `[...]` |

## O nome em outros bancos

| PostgreSQL | MySQL | SQL Server |
| --- | --- | --- |
| `length(t)` | `CHAR_LENGTH(t)` | `LEN(t)` |
| `a \|\| b` | `CONCAT(a, b)` | `CONCAT(a, b)` |
| `string_agg(c, ', ')` | `GROUP_CONCAT(c SEPARATOR ', ')` | `STRING_AGG(c, ', ')` |
| `now()` | `NOW()` | `SYSDATETIME()` |
| `d + 7` | `DATE_ADD(d, INTERVAL 7 DAY)` | `DATEADD(day, 7, d)` |
| `date_trunc('month', d)` | `DATE_FORMAT(d, '%Y-%m-01')` | `DATETRUNC(month, d)` |
| `to_char(d, 'DD/MM/YYYY')` | `DATE_FORMAT(d, '%d/%m/%Y')` | `FORMAT(d, 'dd/MM/yyyy')` |
| `coalesce(a, b)` | `COALESCE(a, b)` | `COALESCE(a, b)` |
| `random()` | `RAND()` | `RAND()` |

> [!atencao] LENGTH no MySQL
>
> Ele conta **bytes**, e `ação` dá 6. Para contar letras, use `CHAR_LENGTH`.
