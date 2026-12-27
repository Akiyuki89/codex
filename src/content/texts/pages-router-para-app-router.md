> [!definicao]
>
> Migrar do **Pages Router** para o **App Router** é mudar as rotas da pasta `pages/` para a pasta `app/`. O Next.js aceita as **duas ao mesmo tempo**, então a mudança pode levar meses, com o site no ar.

> [!analogia] As linhas de ônibus
>
> A cidade não troca todas as linhas numa noite. Ela passa **uma linha por vez** para o corredor novo, e as outras seguem na rua antiga. O passageiro chega ao destino do mesmo jeito. Só uma coisa é proibida: a mesma linha nos dois lugares.

```animacao
linhas-de-onibus-nextjs
```

## O ponto de partida

Uma página do jeito antigo, com busca de dados e um pouco de interação:

```tsx pages/pratos.tsx
import { useState } from "react";
import type { InferGetStaticPropsType } from "next";
import Head from "next/head";
import { buscarPratos } from "../lib/cardapio";

export async function getStaticProps() {
  return { props: { pratos: await buscarPratos() }, revalidate: 3600 };
}

type Props = InferGetStaticPropsType<typeof getStaticProps>;

export default function Page({ pratos }: Props) {
  const [busca, setBusca] = useState("");
  return (
    <>
      <Head>
        <title>Cardápio</title>
      </Head>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} />
      <ul>
        {pratos
          .filter((prato) => prato.nome.includes(busca))
          .map((prato) => (
            <li key={prato.id}>{prato.nome}</li>
          ))}
      </ul>
    </>
  );
}
```

## Passo 1: o layout raiz

A pasta `app/` precisa do próprio `<html>`. Copie para ele o que estiver no `_app` e no `_document`, mas **não apague** os dois: as páginas antigas ainda usam.

```tsx app/layout.tsx
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

## Passo 2: a tela vai inteira, com "use client"

Copie o componente quase sem mexer. Sai o `<Head>`, sai a busca de dados, entra a marca de [Client Component](/conceitos/use-client):

```tsx app/pratos/lista.tsx
"use client";

import { useState } from "react";
import type { Prato } from "@/lib/cardapio";

export function Lista({ pratos }: { pratos: Prato[] }) {
  const [busca, setBusca] = useState("");
  return (
    <>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} />
      <ul>
        {pratos
          .filter((prato) => prato.nome.includes(busca))
          .map((prato) => (
            <li key={prato.id}>{prato.nome}</li>
          ))}
      </ul>
    </>
  );
}
```

## Passo 3: os dados e o título vão para o page.tsx

```tsx app/pratos/page.tsx
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";
import { Lista } from "./lista";

export const metadata: Metadata = { title: "Cardápio" };

async function pratosGuardados() {
  "use cache";
  cacheLife("hours");
  return buscarPratos();
}

export default async function Page() {
  return <Lista pratos={await pratosGuardados()} />;
}
```

O `getStaticProps` com `revalidate` virou uma função com [use cache](/conceitos/use-cache). Ela exige `cacheComponents` ligado no `next.config`.

## Passo 4: apague o arquivo antigo

Enquanto os dois existirem, o build recusa:

```text
Error: App Router and Pages Router both match path: /pratos
Next.js does not support having both App Router and Pages Router routes matching the same path. Please remove one of the conflicting routes.
```

Removido o `pages/pratos.tsx`, a rota passa a ser do App Router. As outras páginas da pasta `pages/` nem percebem.

## Tabela de tradução

| Pages Router | App Router |
| --- | --- |
| `getStaticProps` | Server Component com `"use cache"` |
| `getServerSideProps` | Server Component sem cache, dentro de `<Suspense>` |
| `getStaticPaths` | [generateStaticParams](/conceitos/generate-static-params) |
| `req.cookies`, `req.headers` | `await cookies()`, `await headers()` |
| `{ notFound: true }` | [notFound()](/conceitos/pagina-nao-encontrada-no-nextjs) |
| `<Head>` | `metadata` ou `generateMetadata` |
| `_app.tsx` e `_document.tsx` | `app/layout.tsx` |
| `pages/404.tsx`, `_error.tsx` | `not-found.tsx`, `error.tsx` |
| `pages/api/x.ts` | `app/api/x/route.ts` |
| `useRouter().query` | `useParams()` e `useSearchParams()` |
| `useRouter().pathname` | `usePathname()` |

## Um componente usado nos dois lados

O `useRouter` de `next/router` falha dentro de `app/`, e o de `next/navigation` falha em `pages/`. Para um componente dividido pelos dois, existe um meio-termo:

```tsx componentes/voltar.tsx
"use client";

import { useRouter } from "next/compat/router";

export function Voltar() {
  const antigo = useRouter();
  return <button onClick={() => (antigo ? antigo.back() : window.history.back())}>Voltar</button>;
}
```

Em `app/`, ele devolve `null` em vez de quebrar.

> [!sim] Migre primeiro uma página de pouco movimento
>
> Uma página "sobre" ensina o caminho inteiro (layout, estilos, título, publicação) sem risco. Deixe a tela de pagamento para quando a equipe já souber o ritmo.

> [!nao] Parar no passo 3
>
> Com `"use client"` no topo de tudo, o App Router funciona, mas o navegador baixa o mesmo tanto de JavaScript de antes. O ganho vem ao devolver ao servidor o que não tem interação.

> [!atencao] Trocar de pasta recarrega a página
>
> Entre uma rota de `pages/` e uma de `app/`, o clique no link faz um carregamento completo, porque são dois roteadores. Por isso, migre juntas as telas que a pessoa usa em sequência, como a lista e o detalhe.
