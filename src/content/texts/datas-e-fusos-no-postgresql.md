> [!definicao]
>
> `TIMESTAMPTZ` guarda um **instante** exato, igual no mundo todo. `TIMESTAMP` guarda só o que um relógio de parede mostrava, **sem dizer de que cidade**. Use o primeiro.

> [!analogia] A ligação para o Japão
>
> “Me liga às 10h.” Dez horas **de onde**? Aqui é manhã, lá é noite. Se você disser “daqui a duas horas”, os dois entendem igual, cada um no seu relógio. `TIMESTAMPTZ` é o “daqui a duas horas”: um ponto no tempo que serve para todos.

```animacao
ligacao-para-o-japao
```

## Um instante, vários relógios

```sql
CREATE TABLE eventos (id INTEGER, quando TIMESTAMPTZ);
INSERT INTO eventos VALUES (1, '2026-07-01 09:00-03');

SELECT quando AT TIME ZONE 'America/Sao_Paulo' AS em_sao_paulo,
       quando AT TIME ZONE 'UTC' AS em_utc,
       quando AT TIME ZONE 'Asia/Tokyo' AS em_toquio
FROM eventos;
```

| em_sao_paulo | em_utc | em_toquio |
| --- | --- | --- |
| 2026-07-01 09:00:00 | 2026-07-01 12:00:00 | 2026-07-01 21:00:00 |

Foi gravado **um** instante. A hora muda conforme quem olha.

Apesar do nome, o tipo **não guarda** o fuso que você digitou. Ele converte para UTC ao gravar e para o fuso da sessão ao mostrar.

## O erro das 3 horas

> [!nao] TIMESTAMP sem fuso
>
> A aplicação em São Paulo grava `09:00`. O servidor em UTC lê `09:00`. Para um são 9 da manhã, para o outro, 6. Ninguém sabe qual está certo, porque a informação **não foi guardada**.

## O relatório do dia errado

Uma venda às 22h em São Paulo já é **o dia seguinte** em UTC. Para agrupar por dia, converta **antes**:

```sql
INSERT INTO eventos VALUES (2, '2026-07-01 22:30-03');

SELECT id,
       (quando AT TIME ZONE 'UTC')::date AS dia_em_utc,
       (quando AT TIME ZONE 'America/Sao_Paulo')::date AS dia_no_brasil
FROM eventos ORDER BY id;
```

| id | dia_em_utc | dia_no_brasil |
| --- | --- | --- |
| 1 | 2026-07-01 | 2026-07-01 |
| 2 | 2026-07-02 | 2026-07-01 |

## Somar tempo

```sql
SELECT TIMESTAMPTZ '2026-01-31 10:00-03' + INTERVAL '1 month' AS mais_um_mes,
       age(DATE '2026-12-27', DATE '1990-05-10') AS idade,
       date_trunc('hour', TIMESTAMPTZ '2026-07-01 09:47-03') AS hora_cheia;
```

| mais_um_mes | idade | hora_cheia |
| --- | --- | --- |
| 2026-02-28 10:00:00-03 | 36 years 7 mons 17 days | 2026-07-01 09:00:00-03 |

31 de janeiro mais um mês é 28 de fevereiro. Ele respeita o calendário.

## Qual usar

| O que é | Tipo |
| --- | --- |
| Quando o pedido foi feito | `TIMESTAMPTZ` |
| Aniversário, vencimento | `DATE` |
| Quanto durou | `INTERVAL` |
| “A loja abre às 9h”, em qualquer dia | `TIME` |
| Reunião futura às 10h **de Recife** | A hora local **e** o nome do fuso, em outra coluna |

O último caso surpreende: se o governo mudar o horário de verão, a reunião continua às 10h de lá, e o instante muda.

> [!atencao] Nome, e não número
>
> Prefira `America/Sao_Paulo` a `-03`. O nome conhece as mudanças de horário de verão, passadas e futuras. O número, não.
