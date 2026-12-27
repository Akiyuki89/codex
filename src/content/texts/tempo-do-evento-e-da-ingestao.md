> [!definicao]
>
> Todo evento tem **dois** horários. O **momento do evento** (*event time*) é quando ele **aconteceu**. O **momento da ingestão** (*ingestion time*) é quando ele **chegou** ao seu banco. Entre os dois, cabem segundos ou dias.

> [!analogia] O cartão-postal
>
> Sua amiga viaja e escreve no dia **5**: “está chovendo”. O cartão chega no dia **12**. Se alguém perguntar “o que você sabia sobre a viagem no dia 8?”, a resposta honesta é **nada**. O cartão já estava escrito, e não estava na sua caixa. Um modelo treinado com a data da carta acredita que você adivinhava.

```animacao
cartao-postal-ml
```

## Momento do evento e da ingestão

```py preparar.py
import duckdb

con = duckdb.connect()
con.execute("""
CREATE TABLE eventos (id TEXT, conta TEXT, ocorreu TIMESTAMPTZ, chegou TIMESTAMPTZ, versao INT);
INSERT INTO eventos VALUES
  ('e1', 'acme', '2026-03-05 10:00:00Z', '2026-03-05 10:00:02Z', 1),
  ('e2', 'acme', '2026-03-07 09:00:00Z', '2026-03-12 08:00:00Z', 1),
  ('e3', 'acme', '2026-03-08 01:30:00Z', '2026-03-08 01:30:01Z', 1),
  ('e3', 'acme', '2026-03-08 01:30:00Z', '2026-03-08 01:30:09Z', 1),
  ('e4', 'acme', '2026-03-06 12:00:00Z', '2026-03-08 02:00:00Z', 1),
  ('e1', 'acme', '2026-03-05 10:00:00Z', '2026-03-09 00:00:00Z', 2);
SET TimeZone = 'UTC';
""")
```

O celular ficou sem internet, e o `e2` chegou **cinco dias** depois. Quantos eventos existiam no dia 8, às 12h?

```sql
SELECT count(DISTINCT id) FILTER (WHERE ocorreu < TIMESTAMPTZ '2026-03-08 12:00Z') AS pelo_evento,
       count(DISTINCT id) FILTER (WHERE ocorreu < TIMESTAMPTZ '2026-03-08 12:00Z'
                                    AND chegou  < TIMESTAMPTZ '2026-03-08 12:00Z') AS o_que_se_sabia
FROM eventos;
```

```text
┌─────────────┬────────────────┐
│ pelo_evento │ o_que_se_sabia │
│    int64    │     int64      │
├─────────────┼────────────────┤
│           4 │              3 │
└─────────────┴────────────────┘
```

Hoje, olhando para trás, são 4. Naquele dia, o sistema via 3. Em produção, o modelo receberá **3**. Se treinar com 4, ele aprende num mundo que não existe.

| Para saber… | Use |
| --- | --- |
| O que aconteceu em março | `ocorreu` |
| O que o modelo **poderia ver** no corte | `ocorreu` **e** `chegou` |

> [!sim] Grave a hora da chegada desde o primeiro dia
>
> Uma coluna `chegou`, preenchida pelo banco, custa quase nada. Sem ela, não dá para reconstruir depois o que se sabia.

## Duplicatas, atrasos e reprocessamento

O `e3` está **repetido**. Quem envia não teve certeza da entrega e mandou de novo. Isso é o comportamento normal de filas que prometem “ao menos uma vez”.

E o `e1` foi **corrigido**: chegou uma versão 2 no dia 9. Isso acontece num **reprocessamento**, quando alguém conserta um erro e envia tudo outra vez.

A regra comum é ficar com **uma linha por id**, a de maior versão e, no empate, a que chegou primeiro:

```sql
SELECT id, versao, ocorreu, chegou
FROM eventos
QUALIFY row_number() OVER (PARTITION BY id ORDER BY versao DESC, chegou) = 1
ORDER BY id;
```

```text
┌─────────┬────────┬──────────────────────────┬──────────────────────────┐
│   id    │ versao │         ocorreu          │          chegou          │
│ varchar │ int32  │ timestamp with time zone │ timestamp with time zone │
├─────────┼────────┼──────────────────────────┼──────────────────────────┤
│ e1      │      2 │ 2026-03-05 10:00:00+00   │ 2026-03-09 00:00:00+00   │
│ e2      │      1 │ 2026-03-07 09:00:00+00   │ 2026-03-12 08:00:00+00   │
│ e3      │      1 │ 2026-03-08 01:30:00+00   │ 2026-03-08 01:30:01+00   │
│ e4      │      1 │ 2026-03-06 12:00:00+00   │ 2026-03-08 02:00:00+00   │
└─────────┴────────┴──────────────────────────┴──────────────────────────┘
```

O `QUALIFY` filtra pelo resultado da janela. Onde ele não existe, use uma CTE com o `row_number` e filtre depois.

Cuidado com a ordem das coisas. Para reconstruir o dia 8, **primeiro** corte pela chegada, **depois** tire as duplicatas. Ao contrário, a versão 2 do `e1`, que chegou no dia 9, expulsaria a versão 1, e o evento sumiria:

```sql
WITH certo AS (
  SELECT id FROM eventos WHERE chegou < TIMESTAMPTZ '2026-03-08 12:00Z'
  QUALIFY row_number() OVER (PARTITION BY id ORDER BY versao DESC, chegou) = 1
), errado AS (
  SELECT id FROM (
    SELECT * FROM eventos
    QUALIFY row_number() OVER (PARTITION BY id ORDER BY versao DESC, chegou) = 1
  ) WHERE chegou < TIMESTAMPTZ '2026-03-08 12:00Z'
)
SELECT (SELECT string_agg(id, ' ' ORDER BY id) FROM certo) AS corta_e_deduplica,
       (SELECT string_agg(id, ' ' ORDER BY id) FROM errado) AS deduplica_e_corta;
```

```text
┌───────────────────┬───────────────────┐
│ corta_e_deduplica │ deduplica_e_corta │
│      varchar      │      varchar      │
├───────────────────┼───────────────────┤
│ e1 e3 e4          │ e3 e4             │
└───────────────────┴───────────────────┘
```

**Quanto esperar pelos atrasados?** Meça a demora de cada evento. Se 99% chegam em 2 horas, feche o dia 2 horas depois da meia-noite e aceite o 1% que falta.

## Fusos horários e eventos fora de ordem

O `e3` ocorreu à 1h30 do dia 8 em **UTC**, o horário de referência do mundo. No Recife, eram 22h30 do dia **7**. Em que dia ele conta?

```sql
SELECT id,
       CAST(ocorreu AT TIME ZONE 'UTC' AS DATE) AS dia_utc,
       CAST(ocorreu AT TIME ZONE 'America/Recife' AS DATE) AS dia_recife
FROM eventos
WHERE id IN ('e2', 'e3')
GROUP BY ALL
ORDER BY id;
```

```text
┌─────────┬────────────┬────────────┐
│   id    │  dia_utc   │ dia_recife │
│ varchar │    date    │    date    │
├─────────┼────────────┼────────────┤
│ e2      │ 2026-03-07 │ 2026-03-07 │
│ e3      │ 2026-03-08 │ 2026-03-07 │
└─────────┴────────────┴────────────┘
```

A regra que evita sofrimento: **guarde em UTC**, com o fuso marcado. Converta só ao definir “dia” para quem lê. E escreva qual fuso foi usado, porque “chamados por dia” muda com ele.

Horário de verão merece atenção: há dias de 23 e de 25 horas. O Brasil não o adota desde 2019, mas seus clientes de fora podem adotar.

**Fora de ordem**: o `e4` aconteceu no dia 6 e chegou depois do `e3`, que é do dia 8. Se o programa supõe que o último a chegar é o mais recente, ele erra o “último evento” da conta. Ordene **sempre** por `ocorreu`, e nunca pela ordem de chegada ou pelo id.

> [!nao] Confiar no relógio do celular
>
> A hora do evento vem do aparelho do usuário, e há aparelhos em 1970 ou em 2040. Compare com a chegada. Um evento que “ocorreu” depois de chegar está com o relógio errado.

> [!atencao] O atraso também é um sinal
>
> Integrações que começam a demorar costumam estar quebrando. Acompanhe a diferença entre `chegou` e `ocorreu` por cliente. Muitas vezes, o aviso aparece ali dias antes de alguém abrir um chamado.
