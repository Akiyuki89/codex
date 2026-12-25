> [!definicao]
>
> O WebSocket entrega **mensagens** de texto ou binárias. O **protocolo de aplicação** é a sua combinação sobre o que cada uma significa.

> [!analogia] O telefone não escolhe o idioma
>
> A linha leva a sua voz, mas não garante que vocês se entendam. Antes de ligar, combinem a língua e o que quer dizer "câmbio".

## Um envelope simples

```json
{ "type": "mensagem:enviar", "requestId": "c-17", "payload": { "salaId": "s1", "texto": "oi" }, "ts": 1777896000000 }
```

| Campo | Para quê |
| --- | --- |
| `type` | Dizer o que fazer. **Sempre** |
| `requestId` | Ligar a resposta ao pedido |
| `payload` | Os dados |
| `ts` | Quando foi enviada |

## Receber com cuidado

```ts
import { z } from "zod";

const Entrada = z.discriminatedUnion("type", [
  z.object({ type: z.literal("sala:entrar"), requestId: z.string(), payload: z.object({ salaId: z.string() }) }),
  z.object({
    type: z.literal("mensagem:enviar"),
    requestId: z.string(),
    payload: z.object({ salaId: z.string(), texto: z.string().max(2_000) }),
  }),
]);

socket.on("message", (dados, ehBinario) => {
  if (ehBinario) return;

  let json: unknown;
  try { json = JSON.parse(dados.toString()); } catch { return; }

  const msg = Entrada.safeParse(json);
  if (!msg.success) {
    socket.send(JSON.stringify({ type: "erro", payload: { motivo: "formato inválido" } }));
    return;
  }
  tratar(socket, msg.data);
});
```

## Tamanho máximo

```ts
new WebSocketServer({ port: 8080, maxPayload: 64 * 1024 });
```

Quem passa do limite é desconectado com o código **1009**. O padrão do `ws` é 100 MB: grande demais para quase todo mundo.

## Versão

Na conexão, o cliente diz qual versão fala, como `{ "type": "ola", "payload": { "versao": 2 } }`. Abas abertas há dias ainda usam o código **antigo**.
