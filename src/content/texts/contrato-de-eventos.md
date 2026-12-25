> [!definicao]
>
> O **contrato** é a lista de eventos, com nomes, formatos e respostas. Os dois lados dependem dele.

> [!analogia] O cardápio
>
> O cliente pede pelo nome que está no cardápio, e a cozinha sabe o que fazer. Se cada garçom inventar um nome, sai prato trocado.

## Nomes

| Evento | Sentido |
| --- | --- |
| `sala:entrar` | Cliente → servidor: um pedido |
| `mensagem:enviar` | Cliente → servidor: um pedido |
| `mensagem:nova` | Servidor → cliente: aconteceu |
| `presenca:mudou` | Servidor → cliente: aconteceu |

## Tipos compartilhados

```ts contrato.ts
export interface DoServidor {
  "mensagem:nova": (m: { id: number; salaId: string; texto: string }) => void;
}

export interface DoCliente {
  "mensagem:enviar": (
    dados: { salaId: string; texto: string },
    responder: (r: { ok: true; id: number } | { ok: false; erro: string }) => void,
  ) => void;
}
```

```ts servidor.ts
import { Server } from "socket.io";
import type { DoCliente, DoServidor } from "./contrato";

const io = new Server<DoCliente, DoServidor>(http);
```

```ts cliente.ts
import { io, type Socket } from "socket.io-client";
import type { DoCliente, DoServidor } from "./contrato";

const socket: Socket<DoServidor, DoCliente> = io(url); // a ordem se inverte
```

## Validar de verdade

```ts
const Enviar = z.object({ salaId: z.string(), texto: z.string().trim().min(1).max(2_000) });

socket.on("mensagem:enviar", async (dados, responder) => {
  const ok = Enviar.safeParse(dados);
  if (!ok.success) return responder({ ok: false, erro: "formato inválido" });
  // ...
});
```

> [!nao] "O TypeScript já garante"
>
> Os tipos não existem em produção. Qualquer pessoa abre o console e envia o que quiser. Se `responder` não for uma função, o seu código **quebra**.

## Versão

Envie a versão ao conectar, com `io(url, { auth: { token, versao: 3 } })`. O servidor pode adaptar a resposta ou pedir que a página recarregue.
