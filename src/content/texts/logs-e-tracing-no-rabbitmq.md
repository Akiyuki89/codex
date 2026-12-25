> [!definicao]
>
> Uma operação passa por vários serviços em momentos diferentes. O **id de correlação**, levado na mensagem, junta tudo de novo.

> [!analogia] O código de rastreio
>
> O pacote passa por cinco cidades. Cada uma anota na própria planilha, mas todas escrevem o **mesmo código**. Com ele, você monta a viagem inteira.

## O que registrar

```ts
await canal.consume("estoque", async (msg) => {
  if (!msg) return;
  const log = logger.child({
    fila: "estoque",
    exchange: msg.fields.exchange,
    routingKey: msg.fields.routingKey,
    messageId: msg.properties.messageId,
    correlationId: msg.properties.correlationId,
    tentativa: (msg.properties.headers?.["x-delivery-count"] ?? 0) + 1,
  });

  const inicio = performance.now();
  await processar(msg);
  log.info({ duracaoMs: Math.round(performance.now() - inicio) }, "processada");
  canal.ack(msg);
});
```

O `x-delivery-count` vem pronto nas filas quorum.

## Passar adiante

Se este consumidor publica outra mensagem, repasse o **mesmo** `correlationId`, com um `messageId` **novo**:

```ts
canal.publish("estoque.eventos", "estoque.reservado", corpo, {
  messageId: randomUUID(),
  correlationId: msg.properties.correlationId,
});
```

## Com OpenTelemetry

A instrumentação do amqplib coloca o cabeçalho `traceparent` ao publicar e o lê ao consumir. No painel de traces, você vê a requisição HTTP, a espera na fila e o processamento na mesma linha do tempo.

> [!atencao] O tempo na fila aparece como um vazio
>
> O intervalo entre publicar e consumir é a **espera**. Se ele é maior que o processamento, faltam consumidores.
