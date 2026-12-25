> [!definicao]
>
> O WebSocket não sabe o que é uma sala. Você cria uma: um nome ligado a um **conjunto de conexões**.

> [!analogia] A lista de presença
>
> Na porta de cada sala há uma lista. Para dar um recado à sala 3, você lê a lista dela e fala com cada um. Quem sai, **risca o nome**.

## O código

```ts
import { WebSocket } from "ws";

const salas = new Map<string, Set<WebSocket>>();

function entrar(sala: string, socket: WebSocket) {
  const membros = salas.get(sala) ?? new Set();
  membros.add(socket);
  salas.set(sala, membros);
}

function sair(sala: string, socket: WebSocket) {
  const membros = salas.get(sala);
  membros?.delete(socket);
  if (membros?.size === 0) salas.delete(sala);
}

function enviarPara(sala: string, msg: object, exceto?: WebSocket) {
  const texto = JSON.stringify(msg); // uma vez, e não uma por pessoa
  for (const socket of salas.get(sala) ?? []) {
    if (socket !== exceto && socket.readyState === WebSocket.OPEN) socket.send(texto);
  }
}

socket.on("close", () => {
  for (const sala of salas.keys()) sair(sala, socket);
});
```

> [!nao] Esquecer o close
>
> A lista cresce com conexões mortas que nunca são liberadas. É um dos [vazamentos de memória](/conceitos/memory-leaks) mais comuns.

> [!atencao] Entrar não é ter permissão
>
> Confira se a pessoa **pode** entrar antes de chamar `entrar`. Veja [Autorização em tempo real](/conceitos/autorizacao-em-tempo-real).

> [!atencao] Só vale para um servidor
>
> Com duas instâncias, cada uma tem a sua tabela. O recado precisa passar por um [canal comum](/conceitos/websocket-em-varios-servidores), como o Redis.
