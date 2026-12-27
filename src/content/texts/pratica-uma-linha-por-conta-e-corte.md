> [!definicao]
>
> Nesta prática, você monta a tabela que alimenta quase todo modelo de cliente: **uma linha por conta e por data de corte**, só com o que se **sabia** naquele momento.

> [!analogia] A foto do dia da festa
>
> A foto foi tirada às 20h. Quem chegou às 21h **esteve** na festa e **não está** na foto. Ninguém cola a pessoa depois. Cada data de corte é um clique: mostra quem já tinha chegado, e nada além disso.

```animacao
foto-da-festa-ml
```

## O desafio

Gere uma linha por conta e data de corte. Um evento ocorrido ontem que chegou amanhã deve ficar **de fora** da previsão de hoje.

## 1. Os dados, com casos plantados

```py corte.py
import duckdb

con = duckdb.connect()
con.execute("""
CREATE TABLE contas (conta TEXT, criada_em DATE);
INSERT INTO contas VALUES ('acme', '2026-01-10'), ('beta', '2026-02-01'),
                          ('calma', '2026-01-20'), ('nova', '2026-03-12');

CREATE TABLE eventos (id INT, conta TEXT, tipo TEXT, ocorreu TIMESTAMP, chegou TIMESTAMP);
INSERT INTO eventos VALUES
  (1, 'acme', 'login',  '2026-03-01 09:00', '2026-03-01 09:00'),
  (2, 'acme', 'login',  '2026-03-07 10:00', '2026-03-07 10:00'),
  (3, 'acme', 'compra', '2026-03-09 18:00', '2026-03-11 07:00'),  -- ontem, chega amanhã
  (4, 'acme', 'login',  '2026-03-14 08:00', '2026-03-14 08:00'),
  (5, 'beta', 'login',  '2026-03-08 12:00', '2026-03-08 12:00'),
  (5, 'beta', 'login',  '2026-03-08 12:00', '2026-03-08 12:05'),  -- repetido
  (6, 'nova', 'login',  '2026-03-13 16:00', '2026-03-13 16:00');

CREATE TABLE cortes (corte TIMESTAMP);
INSERT INTO cortes VALUES ('2026-03-10 00:00'), ('2026-03-17 00:00');
""")
```

O evento **3** é o do enunciado. Para a previsão do dia 10, ele aconteceu **ontem** (dia 9) e só chega **amanhã** (dia 11).

## 2. A consulta

A receita tem três passos: todas as combinações válidas de conta e corte, os eventos visíveis em cada uma e o resumo.

```sql atributos.sql
CREATE VIEW atributos AS
WITH base AS (                             -- grão: conta x corte
  SELECT c.conta, k.corte
  FROM contas c CROSS JOIN cortes k
  WHERE c.criada_em < k.corte              -- a conta já existia
), visiveis AS (
  SELECT DISTINCT b.conta, b.corte, e.id, e.tipo, e.ocorreu
  FROM base b
  JOIN eventos e
    ON  e.conta = b.conta
    AND e.ocorreu < b.corte                -- já tinha acontecido
    AND e.chegou  < b.corte                -- e já se sabia
)
SELECT b.conta, b.corte,
       count(v.id) AS eventos,
       count(v.id) FILTER (WHERE v.ocorreu >= b.corte - INTERVAL 7 DAY) AS ult_7d,
       count(v.id) FILTER (WHERE v.tipo = 'compra') AS compras,
       date_diff('day', max(v.ocorreu), b.corte) AS dias_parada
FROM base b
LEFT JOIN visiveis v USING (conta, corte)
GROUP BY b.conta, b.corte;
```

```sql
SELECT * REPLACE (CAST(corte AS DATE) AS corte)
FROM atributos ORDER BY corte, conta;
```

```text
┌─────────┬────────────┬─────────┬────────┬─────────┬─────────────┐
│  conta  │   corte    │ eventos │ ult_7d │ compras │ dias_parada │
│ varchar │    date    │  int64  │ int64  │  int64  │    int64    │
├─────────┼────────────┼─────────┼────────┼─────────┼─────────────┤
│ acme    │ 2026-03-10 │       2 │      1 │       0 │           3 │
│ beta    │ 2026-03-10 │       1 │      1 │       0 │           2 │
│ calma   │ 2026-03-10 │       0 │      0 │       0 │        NULL │
│ acme    │ 2026-03-17 │       4 │      1 │       1 │           3 │
│ beta    │ 2026-03-17 │       1 │      0 │       0 │           9 │
│ calma   │ 2026-03-17 │       0 │      0 │       0 │        NULL │
│ nova    │ 2026-03-17 │       1 │      1 │       0 │           4 │
└─────────┴────────────┴─────────┴────────┴─────────┴─────────────┘
```

Confira com os dados na mão:

- **`acme` no dia 10**: 2 eventos e **nenhuma** compra. A compra do dia 9 ainda não tinha chegado.
- **`acme` no dia 17**: 4 eventos e 1 compra. Agora ela aparece.
- **`beta`**: 1 evento. O `DISTINCT` tirou o repetido.
- **`calma`**: zero eventos, e está na lista. É o `LEFT JOIN`. Uma conta silenciosa é justamente a que mais interessa.
- **`nova`**: só no segundo corte. No primeiro, ela não existia.

## 3. Testes que provam

```py corte.py
def valor(sql):
    return con.sql(sql).fetchall()[0][0]

# 1. o grão: nenhuma dupla (conta, corte) repetida
assert valor("SELECT count(*) - count(DISTINCT (conta, corte)) FROM atributos") == 0

# 2. o caso do enunciado
compras = "SELECT compras FROM atributos WHERE conta = 'acme' AND corte = '{}'"
assert valor(compras.format("2026-03-10")) == 0
assert valor(compras.format("2026-03-17")) == 1

# 3. o futuro não muda o passado
antes = con.sql("SELECT * FROM atributos WHERE corte = '2026-03-10' ORDER BY conta").fetchall()
con.execute(
    "INSERT INTO eventos VALUES (99, 'beta', 'compra', '2026-03-09 01:00', '2026-03-20 00:00')"
)
depois = con.sql("SELECT * FROM atributos WHERE corte = '2026-03-10' ORDER BY conta").fetchall()
assert antes == depois
print("3 testes passaram")
```

```text
3 testes passaram
```

O terceiro é o mais valioso. Ele diz: **chegue o que chegar depois, a foto do dia 10 não muda**.

## 4. Quanto custaria esquecer a chegada?

```sql
SELECT k.corte,
       count(DISTINCT e.id) FILTER (WHERE e.chegou < k.corte) AS o_que_se_sabia,
       count(DISTINCT e.id) AS sem_olhar_a_chegada
FROM cortes k
JOIN eventos e ON e.ocorreu < k.corte
GROUP BY k.corte
ORDER BY k.corte;
```

```text
┌─────────────────────┬────────────────┬─────────────────────┐
│        corte        │ o_que_se_sabia │ sem_olhar_a_chegada │
│      timestamp      │     int64      │        int64        │
├─────────────────────┼────────────────┼─────────────────────┤
│ 2026-03-10 00:00:00 │              3 │                   5 │
│ 2026-03-17 00:00:00 │              6 │                   7 │
└─────────────────────┴────────────────┴─────────────────────┘
```

No dia 10, sobram dois eventos que ninguém tinha visto: a compra da `acme` e o evento 99, que o teste acabou de plantar.

## O que concluir

- O corte precisa das **duas** datas. Só com `ocorreu`, o treino veria eventos que a previsão real não teve.
- Começar pelo **cadastro**, e não pelos eventos, mantém as contas paradas na tabela.
- O corte usa `<` à meia-noite. Combine isso com quem roda a previsão, para os dois lados usarem o mesmo limite.

## Limitação

A tabela `contas` guarda só o estado de hoje. Se tivéssemos usado o plano ou o tamanho da conta, eles viriam **do presente**, e seria preciso uma [dimensão com histórico](/conceitos/grao-da-observacao). A consulta também confia na coluna `chegou`: se uma recarga antiga regravou essa data, o passado foi apagado, e nenhum SQL o recupera.

## Vá além

1. Gere os cortes de toda segunda-feira do trimestre com `generate_series`.
2. Acrescente “dias entre os dois últimos eventos”, com `lag`.
3. Acrescente o rótulo dos 14 dias seguintes, na [próxima prática](/conceitos/pratica-rotulo-de-inatividade).

> [!atencao] Muitos cortes por conta não são muitos exemplos
>
> Dez cortes da mesma conta em dez semanas são quase o mesmo exemplo repetido. Eles ajudam, e enganam na contagem. Ao separar treino e teste, a conta inteira vai para o mesmo lado, ou o corte é feito [pelo tempo](/conceitos/validacao-temporal).
