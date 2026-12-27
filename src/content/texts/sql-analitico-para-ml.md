> [!definicao]
>
> **SQL analítico** é usar o banco para **resumir e comparar** muitas linhas, em vez de buscar uma. Para ML, ele responde a perguntas com tempo dentro: “quantos nos últimos 7 dias?”, “quanto desde o anterior?”, “qual era o valor naquele momento?”.

> [!analogia] A fila do pão com senha
>
> Você está com a senha 45 e consegue ver quem está **logo à frente** e **logo atrás**. Sabe há quanto tempo o 44 foi chamado, sem precisar decorar a fila inteira. E o preço do pão? Vale o que está **na placa agora**, escrito às 6 da manhã. Ninguém troca a placa a cada cliente.

```animacao
fila-do-pao-ml
```

## CTEs e agregações condicionais

```py preparar.py
import duckdb

con = duckdb.connect()
con.execute("""
CREATE TABLE eventos (conta TEXT, tipo TEXT, quando TIMESTAMP);
INSERT INTO eventos VALUES
  ('acme', 'login',  '2026-03-01 09:00'), ('acme', 'compra', '2026-03-08 10:00'),
  ('acme', 'login',  '2026-03-12 08:00'), ('acme', 'login',  '2026-03-14 20:00'),
  ('beta', 'login',  '2026-02-10 11:00'), ('beta', 'login',  '2026-03-13 15:00'),
  ('beta', 'compra', '2026-03-16 09:00');
""")
```

Queremos, na data de corte **15 de março**, os atributos de cada conta. Uma **CTE** (`WITH nome AS`) dá nome a um passo. O `FILTER` conta só as linhas que passam na condição:

```sql
WITH ate_o_corte AS (
  SELECT * FROM eventos
  WHERE quando < TIMESTAMP '2026-03-15'          -- nada do futuro
)
SELECT conta,
       count(*) FILTER (WHERE tipo = 'login') AS logins,
       count(*) FILTER (WHERE quando >= TIMESTAMP '2026-03-15' - INTERVAL 7 DAY) AS ult_7d,
       date_diff('day', max(quando), TIMESTAMP '2026-03-15') AS dias_parada
FROM ate_o_corte
GROUP BY conta
ORDER BY conta;
```

```text
┌─────────┬────────┬────────┬─────────────┐
│  conta  │ logins │ ult_7d │ dias_parada │
│ varchar │ int64  │ int64  │    int64    │
├─────────┼────────┼────────┼─────────────┤
│ acme    │      3 │      3 │           1 │
│ beta    │      2 │      1 │           2 │
└─────────┴────────┴────────┴─────────────┘
```

A compra da `beta` no dia 16 ficou de fora, como deve ser. O filtro do futuro mora **num lugar só**, na primeira etapa. Se cada conta tivesse o seu, um dia alguém esqueceria.

O `FILTER` existe no DuckDB, no PostgreSQL e no SQLite. Nos outros, escreva `sum(CASE WHEN … THEN 1 ELSE 0 END)`.

Uma armadilha: `dias_parada` conta **viradas de dia**, e não blocos de 24 horas. De 14 de março às 20h até a meia-noite do dia 15 são 4 horas e 1 dia.

## Janelas, lag e lead

Uma **função de janela** calcula olhando para linhas vizinhas **sem juntar** nada: todas as linhas continuam ali.

```sql
SELECT conta, quando, tipo,
       date_diff('day', lag(quando) OVER w, quando) AS dias_desde_o_anterior,
       count(*) OVER (w ROWS UNBOUNDED PRECEDING) AS n_ate_aqui
FROM eventos
WINDOW w AS (PARTITION BY conta ORDER BY quando)
ORDER BY conta, quando;
```

```text
┌─────────┬─────────────────────┬─────────┬───────────────────────┬────────────┐
│  conta  │       quando        │  tipo   │ dias_desde_o_anterior │ n_ate_aqui │
│ varchar │      timestamp      │ varchar │         int64         │   int64    │
├─────────┼─────────────────────┼─────────┼───────────────────────┼────────────┤
│ acme    │ 2026-03-01 09:00:00 │ login   │                  NULL │          1 │
│ acme    │ 2026-03-08 10:00:00 │ compra  │                     7 │          2 │
│ acme    │ 2026-03-12 08:00:00 │ login   │                     4 │          3 │
│ acme    │ 2026-03-14 20:00:00 │ login   │                     2 │          4 │
│ beta    │ 2026-02-10 11:00:00 │ login   │                  NULL │          1 │
│ beta    │ 2026-03-13 15:00:00 │ login   │                    31 │          2 │
│ beta    │ 2026-03-16 09:00:00 │ compra  │                     3 │          3 │
└─────────┴─────────────────────┴─────────┴───────────────────────┴────────────┘
```

- **`PARTITION BY conta`**: uma fila para cada conta. Ninguém olha a fila do outro.
- **`ORDER BY quando`**: a ordem da fila.
- **`lag`**: o valor da linha **anterior**. A primeira não tem, e dá `NULL`.
- **`ROWS UNBOUNDED PRECEDING`**: do começo da fila até esta linha.

O `lead` olha a linha **seguinte**. Ele é ótimo para criar o **rótulo**, como “quando foi o próximo evento?”. Num **atributo**, é vazamento: na hora da previsão, o próximo evento ainda não aconteceu.

Mais sobre janelas em [window functions](/conceitos/window-functions).

## Joins temporais e as-of

A placa do pão muda às vezes. Cada venda precisa do preço que valia **naquele momento**. As horas nunca são iguais, então o `JOIN` comum não acha nada.

O **join as-of** (“na situação de”) procura a linha **mais recente até** aquele instante:

```sql
CREATE TABLE saude (conta TEXT, medida_em TIMESTAMP, nota INT);
INSERT INTO saude VALUES
  ('acme', '2026-03-01 00:00', 80), ('acme', '2026-03-10 00:00', 55),
  ('beta', '2026-03-12 00:00', 90);

SELECT e.conta, e.quando, s.nota, s.medida_em
FROM eventos e
ASOF LEFT JOIN saude s
  ON e.conta = s.conta AND e.quando >= s.medida_em
ORDER BY e.conta, e.quando;
```

```text
┌─────────┬─────────────────────┬───────┬─────────────────────┐
│  conta  │       quando        │ nota  │      medida_em      │
│ varchar │      timestamp      │ int32 │      timestamp      │
├─────────┼─────────────────────┼───────┼─────────────────────┤
│ acme    │ 2026-03-01 09:00:00 │    80 │ 2026-03-01 00:00:00 │
│ acme    │ 2026-03-08 10:00:00 │    80 │ 2026-03-01 00:00:00 │
│ acme    │ 2026-03-12 08:00:00 │    55 │ 2026-03-10 00:00:00 │
│ acme    │ 2026-03-14 20:00:00 │    55 │ 2026-03-10 00:00:00 │
│ beta    │ 2026-02-10 11:00:00 │  NULL │ NULL                │
│ beta    │ 2026-03-13 15:00:00 │    90 │ 2026-03-12 00:00:00 │
│ beta    │ 2026-03-16 09:00:00 │    90 │ 2026-03-12 00:00:00 │
└─────────┴─────────────────────┴───────┴─────────────────────┘
```

O primeiro evento da `beta` ficou sem nota, porque a primeira medição veio um mês depois. **Está certo.** Naquele dia, ninguém sabia. Preencher com 90 seria dar ao modelo uma informação do futuro.

Nem todo banco tem `ASOF JOIN`. No PostgreSQL, o mesmo se faz com [LATERAL](/conceitos/lateral-join), `ORDER BY … DESC` e `LIMIT 1`. No pandas, é o `merge_asof`.

> [!sim] Limite a idade do valor
>
> Uma nota medida há dois anos é “a última conhecida” e já não vale nada. Acrescente a idade como coluna ou descarte o que passou de um prazo.

> [!atencao] Empate na mesma hora
>
> Se duas linhas têm o mesmo horário, a ordem entre elas não é garantida, e o `lag` pode mudar de uma execução para outra. Acrescente um desempate no `ORDER BY`, como o número do evento. Resultado que muda sozinho costuma ser isto.
