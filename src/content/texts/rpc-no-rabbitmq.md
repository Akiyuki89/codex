> [!definicao]
>
> **RPC** é chamar uma função em outro serviço e esperar o resultado. Pelo RabbitMQ, o pedido vai por uma fila, e a resposta volta por outra.

> [!analogia] Conversar por carta
>
> Você escreve "quanto custa?" com um envelope **já selado** para a volta. Funciona. Mas, se está com pressa, por que não **telefonar**?

## Como funciona

```ts
const pendentes = new Map<string, (corpo: string) => void>();

await canal.consume("amq.rabbitmq.reply-to", (msg) => {
  if (msg) pendentes.get(msg.properties.correlationId)?.(msg.content.toString());
}, { noAck: true });

function perguntar(fila: string, dados: object, prazoMs = 3_000): Promise<string> {
  const id = randomUUID();
  return new Promise<string>((resolver, rejeitar) => {
    const relogio = setTimeout(() => rejeitar(new Error("sem resposta")), prazoMs);
    pendentes.set(id, (corpo) => { clearTimeout(relogio); resolver(corpo); });
    canal.sendToQueue(fila, Buffer.from(JSON.stringify(dados)), {
      replyTo: "amq.rabbitmq.reply-to",
      correlationId: id,
      expiration: prazoMs, // venceu, não adianta mais responder
    });
  }).finally(() => pendentes.delete(id));
}
```

Do outro lado:

```ts
await canal.consume("calcular-preco", async (msg) => {
  if (!msg) return;
  const preco = await calcular(JSON.parse(msg.content.toString()));
  canal.sendToQueue(msg.properties.replyTo, Buffer.from(JSON.stringify({ preco })), {
    correlationId: msg.properties.correlationId,
  });
  canal.ack(msg);
});
```

`amq.rabbitmq.reply-to` é um atalho do broker: a resposta volta direto, sem fila de verdade.

## Por que evitar

| Risco | |
| --- | --- |
| Tempo | A resposta pode demorar ou nunca chegar |
| Acoplamento | Você volta a depender do outro estar no ar |
| Depuração | Um erro 500 vira silêncio |

> [!sim] A divisão que costuma funcionar
>
> **Pergunta com resposta imediata:** HTTP ou [gRPC](/conceitos/o-que-e-grpc). **Avisar e delegar:** RabbitMQ.
