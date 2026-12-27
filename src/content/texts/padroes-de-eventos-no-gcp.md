> [!definicao]
>
> Publicar e consumir é a parte fácil. Estes são os desenhos que mantêm um sistema de eventos **correto** quando algo cai no meio.

> [!analogia] O carteiro e o livro de protocolo
>
> O escritório não solta uma carta sem **anotar no livro**, no mesmo ato em que assina o contrato. Se o carteiro faltar, o livro mostra o que ainda não saiu. E quem recebe **também** tem um livro, para não pagar a mesma conta duas vezes.

```animacao
livro-de-protocolo
```

## Outbox: não perder

O problema: gravar o pedido e publicar são **dois** lugares. A queda entre um e outro deixa um pedido sem aviso.

```sql outbox.sql
BEGIN;

INSERT INTO pedidos (id, cliente, total) VALUES ('8412', 'ana', 12990);

-- o evento nasce na MESMA transação
INSERT INTO outbox (id, tipo, chave, dados)
VALUES ('8412-PedidoCriado', 'PedidoCriado', '8412', '{"id": "8412", "total": 12990}');

COMMIT;
```

Um processo separado lê a tabela, publica e marca como enviado. Se cair no meio, publica de novo: por isso o consumidor é idempotente.

```ts publica-outbox.ts
import { PubSub } from "@google-cloud/pubsub";
import type { Pool } from "pg";

interface Linha {
  id: string;
  tipo: string;
  chave: string;
  dados: Record<string, unknown>;
}

const topico = new PubSub().topic("pedidos", { messageOrdering: true });

export async function esvaziarOutbox(banco: Pool) {
  const conexao = await banco.connect();
  try {
    await conexao.query("BEGIN");
    // SKIP LOCKED: dois publicadores não pegam a mesma linha
    const { rows } = await conexao.query<Linha>(
      `SELECT id, tipo, chave, dados FROM outbox WHERE enviado_em IS NULL
       ORDER BY criado_em LIMIT 100 FOR UPDATE SKIP LOCKED`,
    );
    await Promise.all(
      rows.map((l) =>
        topico.publishMessage({
          json: { eventoId: l.id, ...l.dados },
          attributes: { tipo: l.tipo },
          orderingKey: l.chave,
        }),
      ),
    );
    await conexao.query("UPDATE outbox SET enviado_em = now() WHERE id = ANY($1)", [
      rows.map((l) => l.id),
    ]);
    await conexao.query("COMMIT");
    return rows.length;
  } catch (erro) {
    await conexao.query("ROLLBACK");
    throw erro;
  } finally {
    conexao.release();
  }
}
```

No Spanner e no AlloyDB, os **fluxos de mudanças** fazem esse papel sem a tabela extra. No Cloud SQL, o [Datastream](/conceitos/datastream-e-dataform) lê o diário do banco.

## Esquema: não quebrar

```hcl esquema.tf
resource "google_pubsub_schema" "pedido" {
  name = "pedido-criado"
  type = "AVRO"

  definition = jsonencode({
    type = "record"
    name = "PedidoCriado"
    fields = [
      { name = "eventoId", type = "string" },
      { name = "id", type = "string" },
      { name = "total", type = "long" },
      # campo novo: com valor padrão, os antigos continuam valendo
      { name = "cupom", type = ["null", "string"], default = null },
    ]
  })
}

resource "google_pubsub_topic" "contrato" {
  name = "pedidos-com-contrato"

  schema_settings {
    schema   = google_pubsub_schema.pedido.id
    encoding = "JSON"
  }
}
```

A mensagem fora do formato é **recusada na publicação**. O erro aparece no time que errou, e não nos cinco que consomem.

| Mudança | Pode? |
| --- | --- |
| Acrescentar campo com valor padrão | Sim |
| Remover um campo que alguém lê | Não |
| Trocar o tipo ou o significado | Não: crie `PedidoCriado` versão 2, em outro tópico |

## Entre projetos

O time de estoque tem o próprio projeto. Ele cria a assinatura **lá**, apontando para o tópico **daqui**, e o dono do tópico autoriza:

```hcl outro-projeto.tf
resource "google_pubsub_topic_iam_member" "estoque_assina" {
  topic  = google_pubsub_topic.pedidos.id
  role   = "roles/pubsub.subscriber"
  member = "serviceAccount:terraform@loja-estoque.iam.gserviceaccount.com"
}
```

Assim, cada time paga, vigia e reprocessa a **sua** assinatura.

## Quando o consumidor não dá conta

1. A idade da mais antiga sobe: **mais consumidores**, até o limite do banco.
2. O banco é o gargalo: agrupe gravações, em lotes de cem.
3. Está fora do ar: as mensagens esperam, por 7 dias no padrão da assinatura.
4. O acumulado perdeu o valor: `seek` para agora.

> [!dominio]
>
> Evento gordo ou magro? O **magro** leva só o identificador, e cada consumidor consulta a API: em um pico, dez consumidores viram dez vezes mais chamadas. O **gordo** leva os dados, e ninguém precisa perguntar. Prefira o gordo com moderação: o que os consumidores usam, sem dados pessoais que eles não precisam ver.
