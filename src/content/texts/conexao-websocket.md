> [!definicao]
>
> **WebSocket** é um protocolo padrão da web em que a conexão **fica aberta** e os dois lados falam quando quiserem (*full-duplex*).

> [!analogia] Carta ou telefone
>
> HTTP é trocar cartas: uma pergunta, uma resposta, fim. WebSocket é um **telefonema**: atendeu, a linha fica aberta, e qualquer um fala sem precisar discar de novo.

## O caminho

```animacao
linha-aberta
```

## Um servidor mínimo

```bash
npm install ws
```

```ts servidor.ts
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080, maxPayload: 64 * 1024 });

wss.on("connection", (socket) => {
  socket.on("message", (dados) => {
    socket.send(`você disse: ${dados}`);
  });
  socket.on("error", console.error);
});
```

## No navegador

```js
const socket = new WebSocket("wss://loja.exemplo/chat");

socket.addEventListener("open", () => socket.send("oi"));
socket.addEventListener("message", (evento) => console.log(evento.data));
socket.addEventListener("close", (evento) => console.log("fechou", evento.code));
```

O Node atual também tem `WebSocket` como **cliente**, sem instalar nada.

## O que não vem pronto

O protocolo só leva mensagens. Fica com você:

| Falta | Artigo |
| --- | --- |
| Perceber que a conexão morreu | [Heartbeat](/conceitos/heartbeat-do-websocket) |
| Conectar de novo | [Reconexão](/conceitos/reconexao-do-websocket) |
| Saber se a mensagem chegou | [Ack e retry](/conceitos/ack-e-retry-no-websocket) |
| Grupos de usuários | [Canais](/conceitos/canais-no-websocket-puro) |
