> [!definicao]
>
> Em uma **work queue**, vários consumidores escutam a **mesma fila** e dividem o trabalho.

> [!analogia] Os caixas do mercado
>
> Uma fila única, cinco caixas. O próximo cliente vai para o **primeiro que ficar livre**. Abriu mais um caixa, a fila anda mais rápido.

## Montar

```animacao
uma-fila-varios-workers
```

```ts
await canal.assertQueue("gerar-pdf", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-delivery-limit": 3,
    "x-dead-letter-exchange": "dlx",
    "x-dead-letter-routing-key": "gerar-pdf",
  },
});

await canal.prefetch(1);
await canal.consume("gerar-pdf", async (msg) => {
  if (!msg) return;
  try {
    await gerarPdf(JSON.parse(msg.content.toString()));
    canal.ack(msg);
  } catch {
    canal.reject(msg, true);
  }
});
```

Para crescer, rode o mesmo programa em mais processos.

## A concorrência total

```text
processos × prefetch = quantas rodam ao mesmo tempo
4 × 10 = 40 → o banco aguenta?
```

## RabbitMQ ou BullMQ aqui?

| RabbitMQ | BullMQ |
| --- | --- |
| Workers em várias linguagens | Tudo em Node |
| O broker já existe na empresa | O Redis já existe |
| Mensagem simples | Agenda, progresso, pai e filho |
