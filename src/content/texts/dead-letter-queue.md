> [!definicao]
>
> Uma **dead letter queue** guarda mensagens que não puderam ser processadas. A fila principal as manda para uma exchange, a **DLX**, que as entrega à DLQ.

> [!analogia] A seção de extravios
>
> A carta que ninguém conseguiu entregar não vai para o lixo. Vai para a **seção de extravios**, com um carimbo dizendo o motivo.

## Quando uma mensagem "morre"

| Motivo | `reason` no cabeçalho |
| --- | --- |
| `nack` ou `reject` sem devolver | `rejected` |
| O prazo (TTL) venceu | `expired` |
| A fila passou do tamanho máximo | `maxlen` |
| Passou do [limite de entregas](/conceitos/limite-de-entregas) | `delivery_limit` |

## Configurar

```animacao
caminho-para-a-dlq
```

```ts
await canal.assertExchange("dlx", "direct", { durable: true });

await canal.assertQueue("estoque.dlq", { durable: true, arguments: { "x-queue-type": "quorum" } });
await canal.bindQueue("estoque.dlq", "dlx", "estoque");

await canal.assertQueue("estoque", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-dead-letter-exchange": "dlx",
    "x-dead-letter-routing-key": "estoque",
  },
});
```

Uma DLQ **por fila** mostra de quem é o problema. Uma só para todas mistura os assuntos.

## Descobrir o motivo

```ts
const [morte] = msg.properties.headers?.["x-death"] ?? [];
console.log(morte?.reason, morte?.queue, morte?.count);
```

> [!atencao] O caminho até a DLQ também pode falhar
>
> Por padrão, essa transferência é "no máximo uma vez". Em filas quorum, a política `dead-letter-strategy: at-least-once`, junto com `overflow: reject-publish`, garante a entrega.

> [!nao] DLQ sem dono
>
> Se ninguém olha, ela é só um lugar mais educado para perder mensagens. Coloque [alerta](/conceitos/metricas-do-rabbitmq) em "maior que zero".
