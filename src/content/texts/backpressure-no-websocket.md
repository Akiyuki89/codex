> [!definicao]
>
> **Backpressure** acontece quando você envia mais rápido do que o outro lado consegue receber. A diferença se acumula na **memória do servidor**.

> [!analogia] A pia entupida
>
> A torneira joga mais água do que o ralo leva. Por um tempo, a pia aguenta. Depois, **molha a cozinha inteira**, e não só aquela pia.

## Na prática

```animacao
pia-que-enche
```

Um cliente parou de ler, e enviamos 30 mensagens de 1 MB:

```text
bufferedAmount: 28 MB presos na memória, por UM cliente
```

Com mil celulares em rede ruim, o processo cai, e leva junto quem estava bem.

## O que fazer

```ts
import type { WebSocket } from "ws";

const LIMITE_AVISO = 256 * 1024;
const LIMITE_CORTE = 4 * 1024 * 1024;

function enviar(socket: WebSocket, texto: string, descartavel: boolean) {
  if (socket.bufferedAmount > LIMITE_CORTE) return socket.terminate();
  if (descartavel && socket.bufferedAmount > LIMITE_AVISO) return; // pula esta
  socket.send(texto);
}
```

| Estratégia | Quando |
| --- | --- |
| **Descartar** | Posição, cotação: a próxima substitui |
| **Juntar** | Guardar só o último valor de cada item |
| **Desconectar** | Passou do limite; ele [volta e se atualiza](/conceitos/reconexao-do-websocket) |

No Socket.IO, `volatile` descarta se o cliente não estiver pronto:

```ts
io.to("jogo:1").volatile.emit("posicoes", posicoes);
```

> [!nao] Aumentar a memória
>
> Só adia. Buffer sem limite é vazamento com outro nome.
