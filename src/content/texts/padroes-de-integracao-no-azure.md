> [!definicao]
>
> Quando sistemas conversam por mensagens, os mesmos **cinco problemas** aparecem. Cada um tem um padrão conhecido, e o Azure tem uma peça para ajudar.

## 1. Gravei no banco, mas não publiquei

> [!analogia] O recado na mesma folha
>
> Você anota a venda e, **na mesma folha**, *"avisar o estoque"*. Quem passar depois lê a folha e avisa. Ou a folha existe com os dois, ou com nenhum.

```animacao
recado-na-folha
```

É o **outbox**: o evento é gravado na **mesma transação** do dado.

```sql outbox.sql
BEGIN;
INSERT INTO pedidos (id, cliente_id, total) VALUES ('ped-991', 'cli-42', 199.90);
INSERT INTO outbox (id, tipo, corpo) VALUES ('evt-1', 'PedidoCriado', '{"pedidoId":"ped-991"}');
COMMIT;
```

Um processo lê a tabela e publica. Com Cosmos DB, o [change feed](/conceitos/change-feed-do-cosmos-db) faz esse papel.

## 2. Recebi duas vezes

É o **inbox**: anote o ID da mensagem **na mesma transação** do efeito.

```ts inbox.ts
import type { Pool } from "pg";

export async function umaVezSo(banco: Pool, mensagemId: string, efeito: (sql: (q: string, v: unknown[]) => Promise<unknown>) => Promise<void>) {
  const c = await banco.connect();
  try {
    await c.query("BEGIN");
    const { rowCount } = await c.query("INSERT INTO inbox (id) VALUES ($1) ON CONFLICT DO NOTHING", [mensagemId]);
    if (rowCount === 1) await efeito((q, v) => c.query(q, v)); // 0: já foi tratada
    await c.query("COMMIT");
  } catch (erro) {
    await c.query("ROLLBACK");
    throw erro;
  } finally {
    c.release();
  }
}
```

## 3. O terceiro passo falhou

Reservei o estoque e cobrei, mas a entrega não aceita o endereço. Não há `ROLLBACK` entre sistemas. A [saga](/conceitos/sagas) executa os passos **ao contrário**: estorna e devolve ao estoque.

| Estilo | Como | No Azure |
| --- | --- | --- |
| **Orquestrada** | Um maestro manda | [Durable Functions](/conceitos/durable-functions) |
| **Coreografada** | Cada um reage ao evento do outro | Tópicos do [Service Bus](/conceitos/azure-service-bus) |

Até três passos, a coreografia é leve. Mais que isso, ninguém consegue responder *"em que ponto está o pedido?"* sem um maestro.

## 4. O contrato mudou

| Mudança | Quebra alguém? |
| --- | --- |
| Acrescentar um campo opcional | Não |
| Renomear ou remover um campo | **Sim** |
| Mudar de número para texto | **Sim** |
| Mudar o **significado** mantendo o nome | **Sim, e em silêncio** |

Se precisa quebrar, publique `PedidoCriado.v2` **ao lado** do antigo, até o último consumidor mudar. O **Schema Registry** do Event Hubs guarda os contratos e recusa os que quebram a compatibilidade.

## 5. Chega mais rápido do que eu trato

A fila é um **amortecedor**: o pico vira espera, e não queda. Três cuidados:

- Limite quantas mensagens cada consumidor pega ao mesmo tempo.
- [Escale](/conceitos/escala-no-aks) pelo **tamanho da fila**.
- Se a dependência caiu, **pare de consumir** (*circuit breaker*), em vez de queimar as tentativas.

> [!atencao] A idade diz mais que o tamanho
>
> Dez mil mensagens tratadas em um minuto não são problema. **Dez** paradas há duas horas são. Meça a **idade da mais antiga**, e não só a quantidade.
