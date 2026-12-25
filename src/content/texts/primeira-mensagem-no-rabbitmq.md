> [!definicao]
>
> O **amqplib** é a biblioteca que fala o protocolo do RabbitMQ, o **AMQP 0-9-1**, em Node.js.

> [!analogia] O primeiro pacote
>
> Você liga para o centro (**conexão**), escolhe um guichê (**canal**), pede uma esteira (**fila**) e põe o pacote nela. Do outro lado, alguém fica de olho na mesma esteira.

## Enviar e receber

```bash
npm install amqplib
```

```ts enviar.ts
import amqp from "amqplib";

const conexao = await amqp.connect("amqp://loja:senha@localhost");
const canal = await conexao.createChannel();

await canal.assertQueue("recibos", { durable: true, arguments: { "x-queue-type": "quorum" } });

canal.sendToQueue("recibos", Buffer.from(JSON.stringify({ pedidoId: "p_7" })), { persistent: true });

await canal.close();
await conexao.close();
```

```ts receber.ts
import amqp from "amqplib";

const conexao = await amqp.connect("amqp://loja:senha@localhost");
const canal = await conexao.createChannel();

await canal.assertQueue("recibos", { durable: true, arguments: { "x-queue-type": "quorum" } });
await canal.prefetch(10);

await canal.consume("recibos", async (msg) => {
  if (!msg) return; // o servidor cancelou o consumo
  const { pedidoId } = JSON.parse(msg.content.toString());

  await enviarRecibo(pedidoId);
  canal.ack(msg); // só agora a mensagem sai da fila
});
```

Rode os dois. Desligue o receptor, envie três mensagens e ligue de novo: elas estavam **esperando**.

## Declarar dos dois lados

`assertQueue` significa "garanta que existe". Faça no producer e no consumer, porque você não sabe quem sobe primeiro.

> [!nao] Declarar diferente
>
> Se a fila já existe e você muda um argumento, o canal fecha com `406 PRECONDITION_FAILED`. A configuração precisa ser **idêntica** nos dois.

> [!atencao] Fila comum que não é durável
>
> No RabbitMQ 4.3, declarar uma fila compartilhada com `durable: false` é recusado e **derruba a conexão inteira**. Use `durable: true`.
