> [!definicao]
>
> **Heartbeat** é um sinal periódico para saber se o outro lado ainda existe. No WebSocket, são os quadros **ping** e **pong**.

> [!analogia] "Alô? Você está aí?"
>
> No meio da ligação, o outro lado fica mudo. Caiu, ou só está pensando? Você pergunta. Se ninguém responde, **desliga** e libera a linha.

## Por que é preciso

```animacao
quem-nao-responde-sai
```

Fechar a aba avisa o servidor. Entrar no túnel do metrô, **não**. Sem heartbeat, essas conexões mortas ficam ocupando memória, e a pessoa aparece online.

## No servidor

```ts
import { WebSocketServer, type WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });
const vivos = new WeakSet<WebSocket>();

wss.on("connection", (socket) => {
  vivos.add(socket);
  socket.on("pong", () => vivos.add(socket));
});

const rodada = setInterval(() => {
  for (const socket of wss.clients) {
    if (!vivos.has(socket)) { socket.terminate(); continue; } // não respondeu
    vivos.delete(socket);
    socket.ping();
  }
}, 30_000);

wss.on("close", () => clearInterval(rodada));
```

O navegador responde `pong` **sozinho**. No teste, com um cliente que não respondia, só ele foi cortado.

## No cliente

O JavaScript do navegador **não** vê ping nem pong. Para o cliente perceber que o servidor sumiu, envie também uma mensagem sua (`{ "type": "batida" }`) e reconecte se passarem, por exemplo, 45 segundos sem nenhuma.

## Qual intervalo?

| Curto demais (5 s) | Longo demais (5 min) |
| --- | --- |
| Gasta bateria e rede | Fantasmas online |
| 100 mil conexões viram 20 mil pings por segundo | O proxy corta antes, por inatividade |
