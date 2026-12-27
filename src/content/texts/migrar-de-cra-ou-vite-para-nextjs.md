> [!definicao]
>
> O **Vite** e o antigo **Create React App** (CRA) geram uma **SPA**: um HTML quase vazio, e o JavaScript desenha tudo no navegador. Migrar para o Next.js é colocar essa mesma aplicação dentro dele e, com calma, passar partes para o servidor.

> [!analogia] O quiosque que entra no shopping
>
> A pastelaria funcionava num trailer. No dia da mudança, o trailer entra **inteiro** no shopping, com o fogão e o letreiro. Continua vendendo pastel. Nos meses seguintes, passa a usar a luz, a limpeza e as mesas do shopping, e o trailer some aos poucos.

```animacao
quiosque-no-shopping-nextjs
```

## A aplicação de exemplo

```arvore
./
├── index.html
├── vite.config.ts
├── .env  # VITE_LOJA=Centro
└── src/
    ├── main.tsx  # liga o React na página
    ├── App.tsx
    └── index.css
```

```tsx src/App.tsx
import { useState } from "react";

export default function App() {
  const [itens, setItens] = useState(() => Number(localStorage.getItem("itens") ?? 0));

  function somar() {
    localStorage.setItem("itens", String(itens + 1));
    setItens(itens + 1);
  }

  return (
    <main>
      <h1>Loja {process.env.NEXT_PUBLIC_LOJA}</h1>
      <button onClick={somar}>{itens} na sacola</button>
    </main>
  );
}
```

Uma linha já mudou aqui: no Vite ela lia `import.meta.env.VITE_LOJA`.

## Fase 1: o trailer entra inteiro

Instale o Next.js e troque os comandos do `package.json`:

```bash
npm install next@latest
```

```json package.json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

**O `index.html` vira o layout.** A pasta `app` fica dentro de `src`, ao lado do que já existe:

```tsx src/app/layout.tsx
import type { Metadata } from "next";
import "../index.css";

export const metadata: Metadata = { title: "Loja" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
```

**O `main.tsx` vira uma página que atende qualquer endereço.** Os colchetes duplos são uma [rota opcional que pega tudo](/conceitos/rotas-dinamicas-no-nextjs), para o React Router continuar mandando:

```tsx src/app/[[...slug]]/page.tsx
import { Cliente } from "./cliente";

export function generateStaticParams() {
  return [{ slug: [""] }];
}

export default function Page() {
  return <Cliente />;
}
```

```tsx src/app/[[...slug]]/cliente.tsx
"use client";

import dynamic from "next/dynamic";

const App = dynamic(() => import("../../App"), { ssr: false });

export function Cliente() {
  return <App />;
}
```

O `ssr: false` é a peça principal. Ele diz para carregar a aplicação só no navegador, como antes. Sem isso, o servidor tentaria desenhar o `App` e pararia no `localStorage`, que só existe no navegador.

**A saída continua sendo uma pasta de arquivos:**

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  distDir: "dist",
};

export default nextConfig;
```

Assim a hospedagem de antes ainda serve, com a mesma regra de devolver o `index.html` para qualquer endereço. O build confirma:

```text
Route (app)
┌ ○ /_not-found
└   /[[...slug]]
  └ ● /
```

## O que trocar de nome

| Vite ou CRA | Next.js |
| --- | --- |
| `VITE_LOJA`, `REACT_APP_LOJA` | `NEXT_PUBLIC_LOJA` |
| `import.meta.env.VITE_LOJA` | `process.env.NEXT_PUBLIC_LOJA` |
| `<img src={logo} />` | `<img src={logo.src} />` ou [next/image](/conceitos/next-image) |
| `base` do Vite | `basePath` |
| `server.proxy` ou `proxy` do CRA | [rewrites](/conceitos/regras-de-rota-no-next-config) (sem `output: "export"`) |

A imagem importada chega como um objeto, com largura e altura. Por isso o `.src`.

## Fase 2: desmontar o trailer

Agora sim vêm as vantagens. Tire uma rota do React Router por vez:

**Uma rota por vez**

```fluxo
Crie app/sobre/page.tsx com o conteúdo da tela
Apague a rota do React Router
Troque os Link do react-router por next/link
Confira a página com o JavaScript desligado
Repita com a próxima
```

O endereço escrito por extenso ganha da rota que pega tudo, então as duas convivem. Quando a última tela sair, apague a pasta `[[...slug]]`.

Tire o `output: "export"` assim que quiser algo que precise de servidor, como [Server Actions](/conceitos/use-server) ou cookies.

> [!sim] Migre primeiro as páginas públicas
>
> A página inicial e a de produto ganham mais: chegam com o texto já no HTML, o que ajuda quem tem internet lenta e quem busca no Google. Um painel atrás de login pode ficar por último.

> [!nao] Tentar o caminho perfeito de primeira
>
> Trocar o roteador, a busca de dados e os estilos no mesmo pacote de mudanças vira semanas sem publicar. A fase 1 costuma caber em poucos arquivos e já pode ir ao ar.

> [!atencao] Será que você precisa?
>
> Um painel interno, atrás de login, sem busca no Google e já rápido, pode continuar no Vite sem culpa. Migre quando houver um ganho claro: primeira tela mais rápida, texto no HTML ou um servidor para guardar segredos.
