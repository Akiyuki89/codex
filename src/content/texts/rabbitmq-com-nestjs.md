> [!definicao]
>
> O módulo de **microservices** do NestJS conecta controllers ao RabbitMQ: cada método escuta um **padrão** de mensagem.

> [!analogia] A recepcionista bilíngue
>
> Você continua escrevendo controllers. A recepcionista (o transporte) atende o RabbitMQ e chama o método certo.

## Consumir

```bash
npm install @nestjs/microservices amqplib amqp-connection-manager
```

```ts main.ts
import { NestFactory } from "@nestjs/core";
import { type MicroserviceOptions, Transport } from "@nestjs/microservices";

const app = await NestFactory.createMicroservice<MicroserviceOptions>(EstoqueModule, {
  transport: Transport.RMQ,
  options: {
    urls: ["amqp://app:senha@localhost:5672"],
    queue: "estoque.pedido-criado",
    queueOptions: { durable: true, arguments: { "x-queue-type": "quorum" } },
    prefetchCount: 10,
    noAck: false, // você confirma
  },
});
await app.listen();
```

```ts estoque.controller.ts
import { Controller } from "@nestjs/common";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";

@Controller()
export class EstoqueController {
  @EventPattern<string>("pedido.criado") // o <string> permite tipar o contexto no modo strict
  async aoCriarPedido(@Payload() dados: { pedidoId: string }, @Ctx() contexto: RmqContext) {
    const canal = contexto.getChannelRef();
    const msg = contexto.getMessage();
    try {
      await this.reservar(dados.pedidoId);
      canal.ack(msg);
    } catch {
      canal.reject(msg, true);
    }
  }

  private async reservar(pedidoId: string) {}
}
```

## Evento ou pergunta?

| Decorator | Quem envia usa | Espera resposta? |
| --- | --- | --- |
| `@EventPattern` | `client.emit()` | Não |
| `@MessagePattern` | `client.send()` | Sim: é [RPC](/conceitos/rpc-no-rabbitmq) |

> [!atencao] O formato é do NestJS
>
> Ele envia `{ "pattern": "pedido.criado", "data": {...} }`. Um producer em Python que manda só os dados **não** encontra o método, a menos que você escreva um *deserializer*.

> [!atencao] emit não espera confirmação do broker
>
> Para eventos críticos, publique pelo [outbox](/conceitos/outbox-com-rabbitmq), com amqplib e confirms.
