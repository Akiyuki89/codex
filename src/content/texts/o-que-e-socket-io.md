> [!definicao]
>
> O **Socket.IO** é uma biblioteca para trocar **eventos com nome** entre navegador e servidor, nos dois sentidos.

> [!analogia] Do telefone para o interfone do prédio
>
> O WebSocket é a linha. O Socket.IO é o sistema do prédio: tem botão por apartamento (**salas**), entrada social e de serviço (**namespaces**), porteiro (**middleware**), e religa sozinho quando cai a luz.

## As peças

| Peça | O que é |
| --- | --- |
| **Evento** | Uma mensagem com nome: `emit` envia, `on` escuta |
| **Sala** | Um grupo de conexões |
| **Namespace** | Uma área separada: `/chat`, `/admin` |
| **Middleware** | Uma função que aprova ou barra a conexão |
| **Ack** | A resposta de um evento |
| **Adapter** | O que liga vários servidores |

## Um exemplo inteiro

```bash
npm install socket.io socket.io-client
```

```ts servidor.ts
import { createServer } from "node:http";
import { Server } from "socket.io";

const http = createServer();
const io = new Server(http, { cors: { origin: "https://loja.exemplo" } });

io.on("connection", (socket) => {
  socket.on("mensagem:enviar", async ({ salaId, texto }, responder) => {
    const mensagem = await salvar(salaId, texto);
    socket.to(salaId).emit("mensagem:nova", mensagem);
    responder({ ok: true, id: mensagem.id });
  });
});

http.listen(3000);
```

```ts cliente.ts
import { io } from "socket.io-client";

const socket = io("https://api.loja.exemplo");

socket.on("mensagem:nova", (mensagem) => mostrar(mensagem));
socket.emit("mensagem:enviar", { salaId: "s1", texto: "oi" }, (resposta: { ok: boolean }) => {
  if (resposta.ok) marcarComoEnviada();
});
```

> [!atencao] Começa por HTTP, e depois troca
>
> Por padrão, a conexão abre com long polling e sobe para WebSocket. Funciona em mais redes, mas exige [sticky sessions](/conceitos/sticky-sessions) com vários servidores. Para ir direto: `io(url, { transports: ["websocket"] })`.
