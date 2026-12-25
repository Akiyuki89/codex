> [!analogia] A mudança e a tinta
>
> O servidor manda a casa montada. Se a tinta vai em **outro caminhão**, os moradores veem tudo branco por um instante. O registro coloca a tinta no mesmo caminhão.

```animacao
styled-ssr
```

## Configurar no App Router

### 1. Ligar o plugin

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compiler: { styledComponents: true },
};

export default nextConfig;
```

### 2. Criar o registro

```tsx lib/registry.tsx
"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";

export function StyledRegistry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const estilos = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{estilos}</>;
  });

  if (typeof window !== "undefined") return <>{children}</>;
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>;
}
```

### 3. Usar no layout

```tsx app/layout.tsx
import type { ReactNode } from "react";
import { StyledRegistry } from "../lib/registry";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <StyledRegistry>{children}</StyledRegistry>
      </body>
    </html>
  );
}
```

## Em Server Components

```tsx app/page.tsx
import styled from "styled-components";      // sem "use client"

const Titulo = styled.h1`
  color: var(--marca);
`;

export default function Pagina() {
  return <Titulo>Renderizado no servidor</Titulo>;
}
```

| | Client Component | Server Component |
| --- | --- | --- |
| `styled.h1` | ✓ | ✓ desde a 6.3 |
| `ThemeProvider` e `props.theme` | ✓ | ✗ sem efeito |
| Tema com `createTheme` ou variáveis CSS | ✓ | ✓ |
| Quem envia o CSS | O registro | Uma tag `<style>` ao lado do elemento, na versão 6 |

> [!atencao] Na versão 6, evite `:first-child` no servidor
>
> Aquela tag `<style>` conta como filho. Use `:first-of-type`. A versão 7 acaba com esse problema.

## Fora do Next.js

```tsx
import { renderToString } from "react-dom/server";
import { ServerStyleSheet } from "styled-components";

const sheet = new ServerStyleSheet();
try {
  const html = renderToString(sheet.collectStyles(<App />));
  const estilos = sheet.getStyleTags();      // coloque no <head>
} finally {
  sheet.seal();
}
```

> [!nao] "As classes do servidor e do cliente não batem"
>
> É falta do plugin: sem ele, o nome da classe pode sair diferente em cada lado. Confira o passo 1.
