> [!definicao]
>
> **Markdown** é um jeito de escrever texto formatado com marcas leves: `##` para título, `**` para negrito. O **MDX** é Markdown que também aceita **componentes React** no meio do texto.

> [!analogia] O livro pop-up
>
> A maior parte é um livro comum, com parágrafos e títulos. Em algumas páginas, você abre e um castelo **salta do papel**. O texto é o Markdown. O castelo é o seu componente.

```animacao
livro-pop-up-nextjs
```

## Instale e ligue

```bash
npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx remark-gfm
```

```ts next.config.ts
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["ts", "tsx", "mdx"],
};

const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm"] }, // tabelas e listas de tarefas
});

export default withMDX(nextConfig);
```

No Turbopack, o nome do plugin vai entre aspas. Funções do JavaScript não atravessam para o Rust, a linguagem em que ele é feito.

## Como cada elemento aparece

O arquivo `mdx-components.tsx`, na raiz do projeto, é **obrigatório**. Nele você troca as etiquetas comuns pelos seus componentes:

```tsx mdx-components.tsx
import type { MDXComponents } from "mdx/types";
import Link from "next/link";

const components: MDXComponents = {
  h2: ({ children }) => <h2 className="titulo">{children}</h2>,
  a: ({ href = "", children }) => <Link href={href}>{children}</Link>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
```

## Escreva um artigo

```tsx components/curtir.tsx
"use client";

import { useState } from "react";

export function Curtir() {
  const [total, setTotal] = useState(0);
  return <button onClick={() => setTotal(total + 1)}>{`Curtir (${total})`}</button>;
}
```

```text conteudo/moqueca.mdx
import { Curtir } from "@/components/curtir";

export const info = { titulo: "Moqueca sem segredo", data: "2026-12-01" };

## Ingredientes

Use peixe **bem fresco**. Veja o [cardápio](https://exemplo.com/cardapio).

| Item | Quantidade |
| --- | --- |
| Peixe | 1 kg |

<Curtir />
```

O `export const info` guarda os dados do artigo. Muitos blogs usam um cabeçalho entre linhas `---`, o *frontmatter*. O `@next/mdx` não o entende sozinho, e o `export` resolve sem plugin nenhum.

## Um endereço por arquivo

```tsx app/blog/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";

const artigos = ["moqueca"];

export function generateStaticParams() {
  return artigos.map((slug) => ({ slug }));
}

async function abrir(slug: string) {
  if (!artigos.includes(slug)) notFound();
  return import(`@/conteudo/${slug}.mdx`);
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { info } = await abrir((await params).slug);
  return { title: info.titulo };
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { default: Artigo } = await abrir((await params).slug);
  return (
    <article>
      <Artigo />
    </article>
  );
}
```

```bash
curl -s http://localhost:3000/blog/moqueca | grep -oE '<title>[^<]+|<h2[^>]*>[^<]+|<strong>[^<]+|<td>[^<]+|<button>[^<]+'
```

```text
<title>Moqueca sem segredo
<h2 class="titulo">Ingredientes
<strong>bem fresco
<td>Peixe
<td>1 kg
<button>Curtir (0)
```

O arquivo virou HTML no build. O leitor só baixa JavaScript do botão.

A lista `artigos` é a sua porta de entrada: um endereço fora dela dá 404, em vez de tentar abrir um arquivo qualquer. Em um blog de verdade, monte a lista lendo a pasta com o `fs`, como no [projeto do blog](/conceitos/projeto-blog-com-nextjs).

## Markdown que vem do banco

O `@next/mdx` só lê arquivos do projeto. Se o texto vem de um banco ou de um painel de edição, use uma biblioteca como a `react-markdown` em um Server Component. Ela converte texto em elementos, e o peso fica no servidor.

> [!nao] MDX escrito por estranhos
>
> Um arquivo MDX pode conter código, e esse código **roda no seu servidor**. Comentário de visitante, nunca. Para texto de fora, use Markdown comum, com uma biblioteca que não aceite HTML solto.

> [!atencao] Só o que muda de verdade
>
> O MDX compilado é um componente como outro qualquer. Você pode passar componentes diferentes em cada lugar: `<Artigo components={{ h2: TituloGrande }} />` vale só ali e ganha do `mdx-components.tsx`.
