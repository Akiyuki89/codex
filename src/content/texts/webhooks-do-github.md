> [!definicao]
>
> Com um **webhook**, você não pergunta se algo mudou. O **GitHub chama a sua URL** quando acontece.

```fluxo
Alguém abre um PR
GitHub envia um POST
Sua API confere a assinatura
Responde 202
Processa em segundo plano
```

Configure em *Settings → Webhooks*: a URL, o segredo e **só os eventos** de que você precisa.

## O que chega

- **`X-GitHub-Event`:** o tipo, como `push` ou `pull_request`.
- **`X-GitHub-Delivery`:** o código único da entrega.
- **`X-Hub-Signature-256`:** a assinatura do corpo.

## Conferir a assinatura

A sua URL é pública, então qualquer um pode mandar um POST fingindo ser o GitHub. A assinatura separa os verdadeiros:

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

export function assinaturaValida(corpo: Buffer, assinatura: string, segredo: string) {
  const hash = createHmac("sha256", segredo).update(corpo).digest("hex");
  const a = Buffer.from(assinatura);
  const b = Buffer.from(`sha256=${hash}`);
  return a.length === b.length && timingSafeEqual(a, b);
}
```

> [!nao] Calcular a assinatura sobre o JSON já convertido
>
> Um espaço a menos muda o resultado. Use o corpo **cru**, byte a byte, como chegou.

## Entregas repetidas e perdidas

- O GitHub espera **10 segundos** pela resposta. Responda rápido e processe em uma fila.
- Falhou? Ele **não tenta de novo sozinho**. Dá para reenviar pela página de entregas ou pela API.
- A mesma entrega pode chegar duas vezes. Guarde o `X-GitHub-Delivery` e ignore a repetida.
