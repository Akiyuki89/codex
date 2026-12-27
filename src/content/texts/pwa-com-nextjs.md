> [!definicao]
>
> Uma **PWA** (*Progressive Web App*) é um site que o celular trata como **aplicativo**: ícone na tela inicial, janela própria e, se você quiser, notificações e uso sem internet. Não passa por loja de aplicativos.

> [!analogia] A máquina de lanches no saguão
>
> A lanchonete fica na avenida. Um dia, ela instala uma **máquina no saguão do seu prédio**. Está sempre à mão, apita quando chega novidade e, se a rua alagar, ainda vende o que tem dentro. O site continua na avenida. A PWA é a máquina no saguão.

```animacao
maquina-de-lanches-nextjs
```

## Três degraus

| Degrau | O que ganha | O que precisa |
| --- | --- | --- |
| 1. Instalar | Ícone e janela própria | Manifesto e HTTPS |
| 2. Notificar | Aviso com o site fechado | Service worker e uma ação que envia |
| 3. Funcionar sem internet | Páginas guardadas | Service worker que guarda arquivos |

Suba só os degraus de que precisa. O primeiro está pronto no artigo de [ícones e manifesto](/conceitos/icones-e-manifest-no-nextjs).

## Internet que falha no meio do uso

O Next.js tem uma opção, ainda experimental, para quando a rede cai **com o site aberto**:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { useOffline: true },
};

export default nextConfig;
```

Sem ela, clicar em um link ou enviar um formulário sem rede dá erro. Com ela, o pedido **fica esperando** e é refeito quando a internet volta. O hook avisa a pessoa:

```tsx components/aviso-sem-internet.tsx
"use client";

import { useOffline } from "next/offline";

export function AvisoSemInternet() {
  const semInternet = useOffline();
  if (!semInternet) return null;
  return <p role="status">Sem internet. Vamos tentar de novo quando ela voltar.</p>;
}
```

Isso vale para links, prefetch e Server Actions. Um `fetch` seu, no navegador, continua por sua conta.

## Notificações

O **service worker** é um JavaScript que o navegador guarda e acorda mesmo com o site fechado. Ele recebe o aviso e mostra:

```js public/sw.js
self.addEventListener("push", (evento) => {
  const { titulo, texto } = evento.data.json();
  evento.waitUntil(self.registration.showNotification(titulo, { body: texto }));
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  evento.waitUntil(clients.openWindow("/pedidos"));
});
```

O botão registra o arquivo e pede a permissão:

```tsx components/ativar-avisos.tsx
"use client";

import { inscrever } from "@/app/actions";

export function AtivarAvisos({ chavePublica }: { chavePublica: string }) {
  async function ativar() {
    const registro = await navigator.serviceWorker.register("/sw.js");
    const inscricao = await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: chavePublica,
    });
    await inscrever(JSON.stringify(inscricao));
  }

  return <button onClick={ativar}>Avise quando ficar pronto</button>;
}
```

A **inscrição** é um endereço único daquele navegador. Guarde-a no banco, ligada à conta. Para enviar, o pacote `web-push` faz a conversa com a Apple, o Google e a Mozilla:

```ts app/actions.ts
"use server";

import webpush, { type PushSubscription } from "web-push";

const inscricoes: PushSubscription[] = []; // no site real, uma tabela no banco

export async function inscrever(texto: string) {
  const inscricao = JSON.parse(texto);
  if (typeof inscricao?.endpoint !== "string") return;
  inscricoes.push(inscricao);
}
```

```ts lib/avisar.ts
import "server-only";
import webpush, { type PushSubscription } from "web-push";

export async function avisar(inscricao: PushSubscription) {
  webpush.setVapidDetails(
    "mailto:contato@exemplo.com",
    process.env.NEXT_PUBLIC_VAPID!,
    process.env.VAPID_PRIVADA!,
  );
  const texto = JSON.stringify({ titulo: "Pedido pronto", texto: "Pode vir buscar" });
  await webpush.sendNotification(inscricao, texto);
}
```

As duas chaves, chamadas **VAPID**, provam que o aviso é seu. Gere uma vez:

```bash
npx web-push generate-vapid-keys
```

> [!sim] Peça na hora certa
>
> Pergunte pela permissão quando ela fizer sentido, como depois de um pedido. Se a pessoa nega, o navegador não deixa perguntar de novo.

No iPhone e no iPad, notificação só chega se o site foi **instalado** na tela inicial.

## Abrir do zero sem internet

O `useOffline` não cobre este caso: sem rede, o navegador nem recebe o HTML. É preciso um service worker que guarde páginas e arquivos. Escrever isso à mão é trabalhoso, e a biblioteca **Serwist** tem um pacote para o Next.js.

## Erro comum: service worker velho

Um `sw.js` guardado em cache pode prender a pessoa em uma versão antiga do site. Sirva-o sem cache, com uma [regra de cabeçalho](/conceitos/regras-de-rota-no-next-config): `Cache-Control: no-cache, no-store, must-revalidate`.

> [!atencao] Testar no computador
>
> Notificações exigem HTTPS. O navegador abre exceção para `localhost`. Para testar no celular pela rede de casa, use `next dev --experimental-https`, que cria um certificado de teste.
