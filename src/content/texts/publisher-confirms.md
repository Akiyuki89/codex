> [!definicao]
>
> **Publisher confirm** é a resposta do broker para **quem publica**: "guardei a sua mensagem".

> [!analogia] O aviso de recebimento
>
> Jogar a carta na caixa do correio não prova nada. A **carta registrada** volta com um recibo assinado. Só com ele você risca o item da lista.

## Publicar com confirmação

```ts
const canal = await conexao.createConfirmChannel();

canal.publish("pedidos.eventos", "pedido.criado", corpo, {
  persistent: true,
  messageId: evento.id,
  mandatory: true,
});

await canal.waitForConfirms(); // lança erro se alguma foi recusada
```

Esperar **uma a uma** é lento. Publique um lote e espere uma vez:

```ts
for (const evento of lote) {
  canal.publish("pedidos.eventos", evento.tipo, Buffer.from(JSON.stringify(evento)), {
    persistent: true,
    messageId: evento.id,
  });
}
await canal.waitForConfirms();
```

## Confirmado, mas ninguém recebeu

> [!nao] A pegadinha
>
> Se nenhuma fila combina com a etiqueta, o broker **confirma e descarta**. No nosso teste, a confirmação chegou normalmente, e a mensagem não foi para lugar nenhum.

Com `mandatory: true`, ela volta para você:

```ts
canal.on("return", (msg) => {
  console.error("sem destino:", msg.fields.routingKey, msg.fields.replyText); // NO_ROUTE
});
```

## Se a confirmação não vier

A conexão caiu antes da resposta. A mensagem **pode ou não** ter chegado. Publique de novo com o **mesmo** `messageId`, e o consumidor descarta a repetida.

> [!sim] O melhor lugar para isso
>
> Um [outbox](/conceitos/outbox-com-rabbitmq): a linha só é marcada como enviada depois da confirmação.
