> [!definicao]
>
> **Script de terceiros** é um código que vem de outra empresa: estatística, chat, mapa. O `<Script>` do Next.js deixa você escolher **quando** ele carrega, para não atrasar o que é seu.

> [!analogia] Vendedor na hora do jantar
>
> A família está sentando à mesa e a campainha toca: é um **vendedor**. Você pode largar tudo e atender. Ou pode pedir que ele volte **depois da sobremesa**. O produto dele é o mesmo. A diferença é se a comida esfria. O `strategy` é o que você responde na porta.

```animacao
vendedor-no-jantar-nextjs
```

## Colocar um script

```tsx app/layout.tsx
import Script from "next/script";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Script src="/medidor.js" />
        <Script src="/chat.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
```

No layout raiz, ele é carregado **uma vez**, mesmo que a pessoa navegue por dez páginas. Precisa só numa tela? Coloque naquela `page.tsx`.

## Os momentos

| `strategy` | Quando | Para quê |
| --- | --- | --- |
| `beforeInteractive` | Antes do código do Next.js | Aviso de cookies, detector de robôs |
| `afterInteractive` (padrão) | Logo que a página funciona | Estatística |
| `lazyOnload` | Quando o navegador descansa | Chat, botões de rede social |
| `worker` | Fora da linha principal | Experimental. Não funciona com o App Router |

Na dúvida, comece por `lazyOnload` e só suba se fizer falta.

## Um script escrito na página

Muitos serviços pedem para colar um trecho. Dê um `id`, para o Next.js saber que é sempre o mesmo:

```tsx app/estatistica.tsx
import Script from "next/script";

export function Estatistica({ conta }: { conta: string }) {
  return (
    <>
      <Script src="https://estatistica.exemplo.com/coletor.js" />
      <Script id="iniciar-estatistica">
        {`window.fila = window.fila || []; window.fila.push(["conta", ${JSON.stringify(conta)}]);`}
      </Script>
    </>
  );
}
```

## Esperar o script chegar

O mapa só pode ser desenhado depois que a biblioteca carregou. Funções como `onReady` exigem um [Client Component](/conceitos/use-client):

```tsx app/mapa.tsx
"use client";

import Script from "next/script";
import { useRef } from "react";

declare global {
  interface Window {
    Mapa?: { desenhar(lugar: HTMLElement): void };
  }
}

export function Mapa() {
  const caixa = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={caixa} style={{ height: 300 }} />
      <Script
        src="https://mapas.exemplo.com/v3.js"
        onReady={() => caixa.current && window.Mapa?.desenhar(caixa.current)}
      />
    </>
  );
}
```

`onLoad` roda uma vez, quando o arquivo chega. `onReady` roda também **toda vez** que o componente volta à tela, e por isso serve melhor ao mapa.

## Serviços do Google

O pacote `@next/third-parties` já traz o Google Analytics, o Tag Manager, o Maps e o YouTube prontos:

```tsx exemplos/com-analytics.tsx
import { GoogleAnalytics } from "@next/third-parties/google";

export function Medicao() {
  return <GoogleAnalytics gaId="G-XXXXXXX" />;
}
```

Instale antes com `npm install @next/third-parties`.

> [!nao] Encher o site de scripts
>
> Cada um é código que você não controla e que pode ficar lento amanhã. Antes de incluir, pergunte quem usa aquele dado.

> [!atencao] Privacidade vem antes
>
> Em muitos países, scripts que acompanham a pessoa só podem carregar **depois** que ela aceita. Desenhe o `<Script>` só quando houver o aceite: `{aceitou && <Script … />}`.
