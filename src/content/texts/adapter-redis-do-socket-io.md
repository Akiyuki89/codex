> [!definicao]
>
> O **adapter** é a peça do Socket.IO que entrega para as salas. O padrão usa a memória. O **adapter Redis** liga vários servidores.

> [!analogia] O rádio entre os salões
>
> Cada salão ganha um rádio na mesma frequência. O DJ fala uma vez, e **todos** os salões repetem. O código da festa não muda.

## Pub/Sub

```bash
npm install @socket.io/redis-adapter ioredis
```

```ts
import { createAdapter } from "@socket.io/redis-adapter";
import { Redis } from "ioredis";
import { Server } from "socket.io";

const publica = new Redis(process.env.REDIS_URL!);
const io = new Server(http, { adapter: createAdapter(publica, publica.duplicate()) });

io.to("sala:1").emit("mensagem:nova", m); // agora chega em todos os servidores
```

## Pub/Sub ou Streams?

| | Pub/Sub | Streams |
| --- | --- | --- |
| Pacote | `@socket.io/redis-adapter` | `@socket.io/redis-streams-adapter` |
| Se o Redis pisca | Perde o que passou | Continua de onde parou |
| [Recuperação de estado](/conceitos/ciclo-de-vida-no-socket-io) | Não funciona | Funciona |

## O que passa a valer para todos

```ts
const todos = await io.in("sala:1").fetchSockets(); // de todos os servidores
io.in("user:42").disconnectSockets();
```

> [!atencao] fetchSockets pergunta a cada servidor
>
> É mais lento e pode estourar o prazo se um deles não responder. Não chame a cada mensagem.

## Enviar de outro processo

Um worker do BullMQ não tem conexões, mas pode falar com as salas pelo `@socket.io/redis-emitter`:

```ts
import { Emitter } from "@socket.io/redis-emitter";

new Emitter(redis).to("user:42").emit("relatorio:pronto", { url });
```

## O custo

Todo envio passa pelo Redis e chega a **todos** os servidores, mesmo os que não têm ninguém naquela sala. Se o Redis cair, cada servidor atende só os seus.
