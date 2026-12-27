> [!definicao]
>
> Um **provedor** (*provider*) é o componente que distribui um valor para todos os que estão dentro dele, sem passar de mão em mão. No App Router, ele precisa ser um **Client Component**.

> [!analogia] O roteador de Wi-Fi
>
> Você põe um roteador na sala, e qualquer aparelho da casa se conecta sem fio. Ninguém puxa cabo de quarto em quarto. E a geladeira velha, que não usa internet, segue funcionando igual: estar **dentro do alcance** não a transforma em computador. As páginas dentro de um provedor também não viram cliente.

```animacao
roteador-de-wifi-nextjs
```

Se o Context do React é novidade, veja antes a [introdução ao contexto](/conceitos/introducao-ao-contexto).

## O que não funciona

Chamar `createContext` num arquivo de servidor, como o `layout.tsx`, para o build:

```text
./app/layout.tsx:2:10
Error: You're importing a module that depends on `createContext` into a React
Server Component module. This API is only available in Client Components. To fix,
mark the file (or its parent) with the `"use client"` directive.
```

O servidor desenha a página e vai embora. Ele não fica ali guardando um valor que muda.

## O jeito certo: um arquivo só para o provedor

```tsx app/ui/provedor-de-mesa.tsx
"use client";

import { createContext, useContext, useState } from "react";

type Mesa = { itens: number; adicionar: () => void };

const ContextoDaMesa = createContext<Mesa | null>(null);

export function ProvedorDeMesa({ children }: { children: React.ReactNode }) {
  const [itens, setItens] = useState(0);

  return (
    <ContextoDaMesa value={{ itens, adicionar: () => setItens((n) => n + 1) }}>
      {children}
    </ContextoDaMesa>
  );
}

export function useMesa() {
  const mesa = useContext(ContextoDaMesa);
  if (!mesa) throw new Error("useMesa precisa estar dentro de ProvedorDeMesa");
  return mesa;
}
```

O layout **continua no servidor** e só embrulha:

```tsx app/layout.tsx
import "./globals.css";
import { ProvedorDeMesa } from "./ui/provedor-de-mesa";
import { Contador } from "./ui/contador";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <ProvedorDeMesa>
          <header>
            Restaurante <Contador />
          </header>
          {children}
        </ProvedorDeMesa>
      </body>
    </html>
  );
}
```

```tsx app/ui/contador.tsx
"use client";

import { useMesa } from "./provedor-de-mesa";

export function Contador() {
  const { itens, adicionar } = useMesa();
  return <button onClick={adicionar}>Mesa: {itens}</button>;
}
```

A página pode ser `async` e falar com o banco, mesmo dentro do provedor. Ela chega como `children`, [já pronta](/conceitos/use-client).

## Dado do servidor dentro do contexto

O usuário logado vem do servidor e interessa a muitos botões. Passe a **promise**, sem `await`, para o layout não ficar parado esperando:

```tsx app/conta/provedor-de-usuario.tsx
"use client";

import { createContext, use } from "react";

type Usuario = { nome: string };

const ContextoDoUsuario = createContext<Promise<Usuario> | null>(null);

export function ProvedorDeUsuario(props: { usuario: Promise<Usuario>; children: React.ReactNode }) {
  return <ContextoDoUsuario value={props.usuario}>{props.children}</ContextoDoUsuario>;
}

export function Saudacao() {
  const promessa = use(ContextoDoUsuario);
  if (!promessa) return null;
  return <p>Olá, {use(promessa).nome}</p>; // espera aqui, no componente que usa
}
```

```tsx app/conta/page.tsx
import { Suspense } from "react";
import { ProvedorDeUsuario, Saudacao } from "./provedor-de-usuario";

async function buscarUsuario() {
  await new Promise((ok) => setTimeout(ok, 500));
  return { nome: "Ana" };
}

export default function Page() {
  return (
    <ProvedorDeUsuario usuario={buscarUsuario()}>
      <Suspense fallback={<p>Olá…</p>}>
        <Saudacao />
      </Suspense>
    </ProvedorDeUsuario>
  );
}
```

## Preciso mesmo de contexto?

| Situação | Use |
| --- | --- |
| Tema, carrinho, janela aberta | Contexto |
| Dois Server Components querem o mesmo dado | Busque nos dois, com [`cache`](/conceitos/react-cache) |
| Filtro, página, busca | [A URL](/conceitos/estado-na-url-no-nextjs) |

> [!sim] Provedor perto de quem usa
>
> Se só a área `/painel` usa um provedor, coloque-o em `app/painel/layout.tsx`. As outras páginas não baixam aquele código.

## Erro comum: "use client" no layout

Diante do erro do `createContext`, a saída mais tentadora é pôr `"use client"` no próprio `layout.tsx`. O erro some, e tudo que o layout importa vira cliente. Além disso, `export const metadata` [deixa de funcionar](/conceitos/metadata-no-nextjs) ali. Separe o provedor num arquivo.

> [!atencao] Junte os provedores num arquivo só
>
> Com tema, carrinho e avisos, o layout vira uma escada. Crie `app/provedores.tsx` com `"use client"`, aninhe todos lá dentro e use um único `<Provedores>` no layout.
