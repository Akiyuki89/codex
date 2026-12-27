> [!definicao]
>
> O **ícone** aparece na aba, nos favoritos e na tela do celular. O **manifest** é a ficha do site para quando ele é instalado como aplicativo. No Next.js, basta um arquivo com o **nome certo** na pasta `app`.

> [!analogia] Etiqueta no caderno
>
> No começo do ano, você cola uma **etiqueta** em cada caderno. No meio de vinte, acha o seu pelo desenho, sem ler. Quem não etiqueta fica com o caderno em branco igual aos outros. A aba do navegador é essa pilha, e o ícone é a etiqueta.

```animacao
etiqueta-no-caderno-nextjs
```

## Os nomes que o Next.js procura

```arvore
app/
├── favicon.ico     # aba, só na raiz
├── icon.svg        # aba, em navegadores atuais
├── apple-icon.png  # tela inicial do iPhone, 180 x 180
├── manifest.ts     # ficha do aplicativo
└── layout.tsx
```

Você não escreve nenhuma etiqueta. O Next.js mede a imagem e monta tudo.

## Desenhar o ícone

Não tem um arquivo? Desenhe com as mesmas regras da [imagem de compartilhamento](/conceitos/image-response):

```tsx app/icon.tsx
import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#b4430d",
          color: "white",
          borderRadius: 8,
          fontSize: 22,
        }}
      >
        R
      </div>
    ),
    size,
  );
}
```

## A ficha do aplicativo

```ts app/manifest.ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Restaurante da Praia",
    short_name: "Praia",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#b4430d",
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
```

`display: "standalone"` abre sem a barra do navegador. O resto do caminho até virar aplicativo está em [PWA](/conceitos/pwa-com-nextjs).

## A cor da barra

A cor em volta da página, no celular, fica numa exportação separada, chamada `viewport`:

```tsx app/layout.tsx
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "Restaurante da Praia" };

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#14110f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

```bash
curl -s http://localhost:3000 | grep -oE '<(link rel="(icon|manifest)"|meta name="(theme-color|viewport)")[^>]*>'
```

```text
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"/>
<meta name="theme-color" content="#14110f" media="(prefers-color-scheme: dark)"/>
<link rel="manifest" href="/manifest.webmanifest"/>
<link rel="icon" href="/icon?53fd869fc29f3172" type="image/png" sizes="32x32"/>
```

A etiqueta `viewport`, que faz o site caber no celular, já vem de fábrica.

> [!nao] Impedir o zoom
>
> `maximumScale: 1` trava o zoom com os dedos. Quem enxerga pouco depende dele. Não use.

> [!nao] Colocar themeColor em metadata
>
> Ele mudou para `viewport`. No lugar antigo, é ignorado e gera um aviso.

> [!atencao] Troquei o ícone e continua o velho
>
> O navegador guarda o ícone da aba com muito carinho. Teste numa janela anônima antes de mexer no código.
