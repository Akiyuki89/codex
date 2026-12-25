> [!definicao]
>
> O **handshake** é a conversa inicial, em HTTP, que transforma a conexão em WebSocket. Essa troca se chama **upgrade**.

> [!analogia] A senha da sala reservada
>
> Você entra pela porta comum do restaurante e diz ao recepcionista: "tenho a sala reservada". Ele confere e abre a porta interna. Dali em diante, as regras são outras.

## A conversa

```http
GET /chat HTTP/1.1
Host: loja.exemplo
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
Origin: https://loja.exemplo
```

```http
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

O `Accept` é calculado a partir da `Key`. Prova que o servidor **entende** WebSocket; não é segurança.

## Confira a origem

> [!atencao] CORS não vale aqui
>
> Qualquer site pode tentar abrir um WebSocket para o seu servidor, e o navegador **envia os cookies**. Se a sua autenticação é por cookie, um site malicioso conecta **como o usuário**.

```ts
import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const permitidas = new Set(["https://loja.exemplo"]);
const servidor = createServer();
const wss = new WebSocketServer({ noServer: true });

servidor.on("upgrade", (req, tcp, inicio) => {
  if (!permitidas.has(req.headers.origin ?? "")) {
    tcp.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    return;
  }
  wss.handleUpgrade(req, tcp, inicio, (socket) => wss.emit("connection", socket, req));
});
```

`Origin` protege contra **outros sites** no navegador. Um programa fora dele pode mentir, e por isso a [autenticação](/conceitos/autenticacao-no-websocket) continua necessária.

## No nginx

```nginx
location /chat {
  proxy_pass http://app;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_read_timeout 75s; # maior que o intervalo do heartbeat
}
```
