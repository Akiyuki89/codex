> [!definicao]
>
> O **outbox** é uma tabela de “**recados a enviar**”, gravada na **mesma transação** do dado. A **inbox** é a tabela de “**recados já recebidos**”, no lado de quem recebe.

> [!analogia] A bandeja de saída
>
> Você assina o contrato e, no mesmo gesto, põe a carta de aviso na **bandeja de saída**. O mensageiro passa e leva. Se ele se atrasar, a carta está lá. Do outro lado, a recepção anota o **número** de cada carta. Chegou a 57 de novo? “Essa eu já tratei.”

```animacao
bandeja-de-saida
```

## O problema

> [!nao] Gravar e publicar em seguida
>
> O pedido foi gravado. O programa caiu **antes** de avisar a fila. O estoque nunca soube. Na ordem inversa: avisou, e a gravação falhou. O estoque baixou um pedido que não existe.

São dois sistemas, e nenhuma [transação](/conceitos/transacoes) cobre os dois.

## Outbox: um só COMMIT

```sql
CREATE TABLE outbox (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tipo TEXT NOT NULL,
  dados JSONB NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  publicado_em TIMESTAMPTZ
);
CREATE INDEX outbox_pendentes_idx ON outbox (id) WHERE publicado_em IS NULL;

BEGIN;
WITH novo AS (INSERT INTO pedidos (cliente_id) VALUES (3) RETURNING id, cliente_id)
INSERT INTO outbox (tipo, dados)
SELECT 'PedidoCriado', jsonb_build_object('pedido_id', id, 'cliente_id', cliente_id) FROM novo;
COMMIT;

SELECT id, tipo, dados FROM outbox WHERE publicado_em IS NULL;
```

| id | tipo | dados |
| --- | --- | --- |
| 1 | PedidoCriado | {"pedido_id": 7, "cliente_id": 3} |

Ou existem o pedido **e** o recado, ou nenhum dos dois.

## O mensageiro

Vários podem rodar ao mesmo tempo, sem pegar o mesmo recado:

```sql
BEGIN;
SELECT id, tipo, dados FROM outbox
WHERE publicado_em IS NULL ORDER BY id LIMIT 10
FOR UPDATE SKIP LOCKED;
-- aqui o programa publica na fila e espera a confirmação
UPDATE outbox SET publicado_em = now() WHERE id = 1;
COMMIT;
```

E se ele publicar e cair antes do `UPDATE`? Na próxima volta, publica **de novo**. Por isso a entrega é “ao menos uma vez”, e o outro lado precisa aguentar repetição.

## Inbox: tratar uma vez só

```sql
CREATE TABLE inbox (mensagem_id TEXT PRIMARY KEY, recebida_em TIMESTAMPTZ NOT NULL DEFAULT now());

WITH nova AS (
  INSERT INTO inbox (mensagem_id) VALUES ('pedido-criado-1') ON CONFLICT DO NOTHING RETURNING 1
)
UPDATE produtos SET estoque = estoque - 1 WHERE id = 1 AND EXISTS (SELECT 1 FROM nova)
RETURNING estoque;
```

| estoque |
| --- |
| 11 |

A mesma mensagem outra vez:

```sql
WITH nova AS (
  INSERT INTO inbox (mensagem_id) VALUES ('pedido-criado-1') ON CONFLICT DO NOTHING RETURNING 1
), baixa AS (
  UPDATE produtos SET estoque = estoque - 1 WHERE id = 1 AND EXISTS (SELECT 1 FROM nova) RETURNING 1
)
SELECT count(*) AS baixas FROM baixa;
```

| baixas |
| --- |
| 0 |

Zero. O estoque não baixou duas vezes. A anotação e a baixa estão no mesmo comando: não existe uma sem a outra.

## Cuidados

- **Limpeza** — a outbox cresce. Apague as publicadas antigas, ou [particione](/conceitos/particionamento-de-tabelas) por dia.
- **Ordem** — com vários mensageiros, recados podem trocar de ordem. Mande a versão ou a data dentro deles.
- **Atraso** — alerta se o recado mais velho pendente passar de um minuto.

> [!atencao] O id que apareceu depois
>
> Os números são dados na ordem do `INSERT`, mas as transações confirmam em outra. O recado 11 pode aparecer **antes** do 10. Quem lê guardando “parei no 11” perde o 10. Marcar cada um como publicado, como acima, não tem esse problema.
