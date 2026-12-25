> [!definicao]
>
> No NestJS, um **gateway** é uma classe que recebe eventos de WebSocket, como um controller recebe requisições.

> [!analogia] O mesmo escritório, outra janela
>
> Os funcionários e as regras são os mesmos. O controller atende na janela do HTTP, e o gateway, na janela do **telefone**.

## Um gateway

```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

```ts chat.gateway.ts
import { UsePipes, ValidationPipe } from "@nestjs/common";
import {
  ConnectedSocket, MessageBody, type OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";

@WebSocketGateway({ namespace: "chat", cors: { origin: "https://loja.exemplo" } })
@UsePipes(new ValidationPipe({ whitelist: true, exceptionFactory: () => new WsException("formato inválido") }))
export class ChatGateway implements OnGatewayInit {
  @WebSocketServer() io!: Server;

  constructor(private readonly chat: ChatService, private readonly auth: AuthService) {}

  afterInit(io: Server) {
    io.use(async (socket, next) => {
      try {
        socket.data.usuarioId = await this.auth.verificar(socket.handshake.auth.token);
        next();
      } catch { next(new Error("não autorizado")); }
    });
  }

  @SubscribeMessage("mensagem:enviar")
  async enviar(@MessageBody() dados: EnviarDto, @ConnectedSocket() socket: Socket) {
    const mensagem = await this.chat.salvar(socket.data.usuarioId, dados);
    socket.to(`sala:${dados.salaId}`).emit("mensagem:nova", mensagem);
    return { ok: true, id: mensagem.id }; // vira o ack
  }
}
```

Registre em `providers`, e não em `controllers`.

## O que muda em relação ao HTTP

| | HTTP | Gateway |
| --- | --- | --- |
| Erro | `HttpException` | `WsException` |
| Quem recebe o erro | A resposta | O evento `exception` no cliente |
| Guard | A cada requisição | A cada **evento** |
| Pipe e filter globais | Valem | **Não valem**: aplique no gateway |

> [!nao] Guard para barrar a conexão
>
> O guard só roda quando chega um evento. Sem o middleware, a pessoa **já está conectada** e recebe os envios das salas em que entrou.

## Avisar a partir de outro lugar

```ts
@Injectable()
export class PedidosService {
  constructor(private readonly chat: ChatGateway) {}

  async enviar(pedido: Pedido) {
    this.chat.io.to(`user:${pedido.clienteId}`).emit("pedido:enviado", { id: pedido.id });
  }
}
```

Para várias instâncias, crie uma classe que estende `IoAdapter`, configure nela o [adapter Redis](/conceitos/adapter-redis-do-socket-io) e registre com `app.useWebSocketAdapter()`.
