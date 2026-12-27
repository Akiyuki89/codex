> [!definicao]
>
> **Tempo real** é a tela mudar sozinha quando algo acontece no servidor: o pedido ficou pronto, chegou mensagem. O normal da web é o contrário: o navegador pergunta, e o servidor só responde.

> [!analogia] O jogo pelo rádio
>
> Você pode ligar para um amigo no estádio a cada cinco minutos e perguntar o placar. Ou pode **deixar o rádio ligado**: o locutor fala quando sai gol, e você só escuta. Para conversar com ele, aí sim, precisa de um telefone. São os três jeitos deste artigo.

```animacao
jogo-pelo-radio-nextjs
```

## Qual usar

| Jeito | Direção | Use quando |
| --- | --- | --- |
| *Polling*: perguntar a cada N segundos | A tela pergunta | Alguns segundos de atraso não incomodam |
| **SSE** (*Server-Sent Events*) | Só do servidor para a tela | Status, notificação, progresso |
| **WebSocket** | Os dois sentidos | Chat, jogo, edição a várias mãos |

Comece pelo primeiro. Ele não mantém conexão aberta e funciona em qualquer hospedagem. O [SWR e o TanStack Query](/conceitos/swr-e-tanstack-query) fazem isso com uma opção.

## SSE: o rádio ligado

A rota devolve um texto que **não termina**. Cada aviso é uma linha que começa com `data:` e acaba com uma linha em branco:

```ts app/api/pedidos/[id]/eventos/route.ts
import { connection } from "next/server";

const etapas = ["recebido", "no forno", "pronto"];

export async function GET(request: Request) {
  await connection(); // sempre no pedido, nunca no build

  const texto = new TextEncoder();
  const stream = new ReadableStream({
    async start(controle) {
      for (const etapa of etapas) {
        if (request.signal.aborted) return; // a pessoa fechou a página
        controle.enqueue(texto.encode(`data: ${JSON.stringify({ etapa })}\n\n`));
        await new Promise((ok) => setTimeout(ok, 1000)); // simula a cozinha
      }
      controle.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
```

```bash
curl -sN http://localhost:3000/api/pedidos/7/eventos
```

```text As linhas chegam com um segundo entre elas
data: {"etapa":"recebido"}

data: {"etapa":"no forno"}

data: {"etapa":"pronto"}
```

No navegador, o `EventSource` escuta e **religa sozinho** se a conexão cair:

```tsx components/status-do-pedido.tsx
"use client";

import { useEffect, useState } from "react";

export function StatusDoPedido({ id }: { id: string }) {
  const [etapa, setEtapa] = useState("…");

  useEffect(() => {
    const radio = new EventSource(`/api/pedidos/${id}/eventos`);
    radio.onmessage = (evento) => {
      const { etapa } = JSON.parse(evento.data);
      setEtapa(etapa);
      if (etapa === "pronto") radio.close(); // sem isso, ele religa
    };
    return () => radio.close();
  }, [id]);

  return <p>{`Pedido ${id}: ${etapa}`}</p>;
}
```

## WebSocket: o telefone

Um [WebSocket](/conceitos/conexao-websocket) começa como um pedido comum e depois troca de protocolo. Um [Route Handler](/conceitos/route-handlers) não faz essa troca. As saídas:

- **Um servidor separado** só para isso, em Node.js, NestJS ou Go. O Next.js cuida das páginas.
- **Um serviço pronto**, como Pusher ou Ably. Sua action avisa o serviço, e ele avisa as telas.

## O aviso que se perde

O pedido ficou pronto no servidor A, mas a tela da Ana está ligada ao servidor B. Com mais de uma cópia no ar, guardar a lista de ouvintes na memória **não funciona**. Os servidores precisam de um ponto em comum, como o [Redis](/conceitos/websocket-em-varios-servidores), para repassar os avisos.

## Erro comum: hospedagem que corta a conexão

Em plataformas que cobram por tempo de execução, uma conexão aberta por horas é cortada, ou sai cara. Confira o limite antes. O `EventSource` religa, então o serviço continua, mas o servidor deve saber retomar de onde parou.

> [!atencao] Depois do aviso, os dados de sempre
>
> O evento não precisa carregar a página inteira. Mande só “algo mudou” e chame `router.refresh()`. O Next.js busca de novo os [Server Components](/conceitos/server-components), com as mesmas regras de acesso, e você não mantém duas versões da mesma tela.
