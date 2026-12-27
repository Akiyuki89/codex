> [!definicao]
>
> Há três formas de dizer em que parte cada linha mora: por **faixa** (`RANGE`), por **lista** de valores (`LIST`) ou por **sorteio** calculado (`HASH`).

> [!analogia] Organizar a turma em filas
>
> Por **altura**, do menor ao maior: faixa. Por **cidade de origem**: lista. Ou contando “um, dois, três, um, dois, três”: ninguém escolheu, mas as três filas ficam do **mesmo tamanho**. Isso é o hash.

```animacao
filas-da-turma
```

## LIST

```sql
CREATE TABLE lojas (id INTEGER, uf TEXT NOT NULL, nome TEXT) PARTITION BY LIST (uf);
CREATE TABLE lojas_nordeste PARTITION OF lojas FOR VALUES IN ('PE', 'RN', 'BA');
CREATE TABLE lojas_sudeste PARTITION OF lojas FOR VALUES IN ('SP', 'RJ');
CREATE TABLE lojas_outras PARTITION OF lojas DEFAULT;

INSERT INTO lojas VALUES (1, 'PE', 'Boa Vista'), (2, 'SP', 'Centro'), (3, 'RS', 'Moinhos');
SELECT tableoid::regclass AS parte, nome FROM lojas ORDER BY id;
```

| parte | nome |
| --- | --- |
| lojas_nordeste | Boa Vista |
| lojas_sudeste | Centro |
| lojas_outras | Moinhos |

A partição `DEFAULT` recebe o que não coube em nenhuma.

## HASH

```sql
CREATE TABLE sessoes (id INTEGER NOT NULL, dados TEXT) PARTITION BY HASH (id);
CREATE TABLE sessoes_0 PARTITION OF sessoes FOR VALUES WITH (MODULUS 4, REMAINDER 0);
CREATE TABLE sessoes_1 PARTITION OF sessoes FOR VALUES WITH (MODULUS 4, REMAINDER 1);
CREATE TABLE sessoes_2 PARTITION OF sessoes FOR VALUES WITH (MODULUS 4, REMAINDER 2);
CREATE TABLE sessoes_3 PARTITION OF sessoes FOR VALUES WITH (MODULUS 4, REMAINDER 3);

INSERT INTO sessoes SELECT n, 'x' FROM generate_series(1, 10000) n;
SELECT tableoid::regclass AS parte, count(*) FROM sessoes GROUP BY 1 ORDER BY 1;
```

| parte | count |
| --- | --- |
| sessoes_0 | 2489 |
| sessoes_1 | 2527 |
| sessoes_2 | 2530 |
| sessoes_3 | 2454 |

Quase iguais. Mas não dá para “apagar as antigas”: cada parte tem um pouco de tudo.

## Qual escolher

| Forma | Divide por | Serve quando |
| --- | --- | --- |
| `RANGE` | Data, número | Você consulta e descarta **por período** |
| `LIST` | País, tipo, cliente grande | Poucos valores, conhecidos |
| `HASH` | Id | Não há faixa natural, e uma tabela única é grande demais para o vacuum |

## Dá para combinar

Por mês e, dentro de cada mês, por região. Faça só com um motivo forte: 24 meses vezes 5 regiões são 120 tabelas para cuidar.

## Como achar a chave

Olhe as consultas mais frequentes. A coluna que está em **todos** os `WHERE` é a candidata. Se nenhuma está em todos, talvez particionar não seja a resposta.

> [!atencao] Mudar de gaveta
>
> Um `UPDATE` que troca a `uf` de PE para SP move a linha de partição sozinho: por baixo, é um `DELETE` e um `INSERT`. Funciona, e custa mais. Prefira uma chave que não muda.
