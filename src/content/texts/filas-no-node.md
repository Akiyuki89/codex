## O que é comunicação com filas?

> [!definicao]
>
> Em vez de chamar outro serviço e esperar, você entrega uma **mensagem** a um intermediário, o **broker**. Quem precisa dela processa quando puder.

```fluxo
Produtor publica a mensagem
Broker guarda
Consumidor processa e confirma
```

O ganho: se o consumidor estiver fora do ar, a mensagem espera. Se houver um pico, a fila cresce, mas o sistema não cai.

## RabbitMQ ou Kafka?

### RabbitMQ — a central de entregas

A mensagem vai para uma fila, é entregue a um consumidor e **sai** depois da confirmação. Bom para **tarefas**: enviar e-mail, gerar PDF, processar pagamento.

### Kafka — o diário de bordo

A mensagem é gravada em um **log** e fica lá pelo tempo configurado. Vários consumidores leem no próprio ritmo e podem reler. Bom para **fluxos de eventos** em grande volume.

---

| | RabbitMQ | Kafka |
| --- | --- | --- |
| Modelo | Fila | Log de eventos |
| Depois de processar | A mensagem é removida | Continua gravada |
| Reler o passado | Não, nas filas comuns | Sim |
| Ordem | Por fila | Por partição |
| Destaque | Rotas flexíveis | Volume muito alto |

Na dúvida, comece pelo RabbitMQ. O Kafka resolve problemas maiores e cobra mais operação.

## RabbitMQ no Node

```js produtor.js
import amqp from "amqplib";

const conexao = await amqp.connect(process.env.RABBITMQ_URL);
const canal = await conexao.createConfirmChannel();
await canal.assertQueue("emails", { durable: true });

const mensagem = { id: "pedido-42", para: "ana@exemplo.com" };
canal.sendToQueue("emails", Buffer.from(JSON.stringify(mensagem)), {
  persistent: true, // gravada em disco: sobrevive a uma reinicialização
});

await canal.waitForConfirms(); // o broker recebeu
await conexao.close();
```

```js consumidor.js
import amqp from "amqplib";

const conexao = await amqp.connect(process.env.RABBITMQ_URL);
const canal = await conexao.createChannel();
await canal.assertQueue("emails", { durable: true });
await canal.prefetch(10); // no máximo 10 mensagens por vez

await canal.consume("emails", async (msg) => {
  if (!msg) return; // o broker cancelou o consumo

  try {
    await enviarEmail(JSON.parse(msg.content.toString()));
    canal.ack(msg); // só confirma DEPOIS de processar
  } catch (erro) {
    console.error(erro);
    canal.nack(msg, false, false); // não devolve para a mesma fila
  }
});
```

Com uma **dead letter queue** configurada, a mensagem recusada vai para uma fila separada, onde pode ser analisada. Sem ela, é descartada.

## Kafka no Node

Os consumidores se organizam em **grupos**. Dentro de um grupo, cada partição é lida por um consumidor só. Grupos diferentes recebem todos os eventos, sem interferir um no outro.

```js
await producer.send({
  topic: "pedidos",
  messages: [
    // A mesma chave vai sempre para a mesma partição: a ordem é mantida
    { key: pedido.id, value: JSON.stringify({ tipo: "PedidoCriado", pedido }) },
  ],
});
```

> [!atencao] Escolha da biblioteca
>
> Muitos tutoriais usam o `kafkajs`, que não recebe uma versão nova desde 2023. Em projetos novos, avalie o `@confluentinc/kafka-javascript`, mantido pela Confluent e com uma API parecida.

## A regra que não pode faltar

> [!nao] Não suponha entrega única
>
> Se o consumidor processa e cai antes de confirmar, a mensagem **volta**. RabbitMQ e Kafka costumam trabalhar com entrega **pelo menos uma vez**.

Por isso, o consumidor deve ser **idempotente**: processar a mesma mensagem duas vezes precisa ter o mesmo efeito de processar uma. O jeito comum é guardar o `id` de cada mensagem já processada, na mesma transação do trabalho.

## Aprofunde

Veja [Exchanges e filas](/conceitos/exchanges-e-filas), [Confirmação de mensagens](/conceitos/confirmacao-de-mensagens) e [Idempotência](/conceitos/idempotencia). Para tarefas em segundo plano com Redis, há as [Filas de tarefas](/conceitos/filas-de-tarefas).
