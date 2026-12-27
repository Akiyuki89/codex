> [!definicao]
>
> Neste projeto você faz um **blog completo** em que cada artigo é um arquivo de texto. Não há banco nem painel: a pasta é a fonte de tudo, e o Next.js transforma os arquivos em páginas no build.

## O que vamos montar

```arvore
blog/
├── conteudo/
│   ├── moqueca.mdx
│   └── tapioca.mdx
├── lib/
│   └── artigos.ts  # lê a pasta
├── app/
│   ├── layout.tsx
│   ├── page.tsx  # lista
│   ├── blog/
│   │   └── [slug]/
│   │       └── page.tsx  # um artigo
│   ├── etiquetas/
│   │   └── [etiqueta]/
│   │       └── page.tsx
│   ├── rss.xml/
│   │   └── route.ts
│   └── sitemap.ts
├── mdx-components.tsx
└── next.config.ts
```

Você precisa conhecer [rotas dinâmicas](/conceitos/rotas-dinamicas-no-nextjs), [use cache](/conceitos/use-cache) e [MDX](/conceitos/markdown-e-mdx).

## 1. Prepare o MDX

```bash
npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

```ts next.config.ts
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default createMDX()(nextConfig);
```

```tsx mdx-components.tsx
import type { MDXComponents } from "mdx/types";

export function useMDXComponents(): MDXComponents {
  return {};
}
```

## 2. Escreva dois artigos

```text conteudo/moqueca.mdx
export const info = {
  titulo: "Moqueca sem segredo",
  data: "2026-12-10",
  etiquetas: ["peixe", "almoço"],
};

Use peixe **bem fresco** e não mexa a panela.
```

```text conteudo/tapioca.mdx
export const info = {
  titulo: "Tapioca em cinco minutos",
  data: "2026-12-18",
  etiquetas: ["café"],
};

Peneire a goma antes de levar ao fogo.
```

## 3. A função que lê a pasta

Tudo o que o blog mostra sai daqui:

```ts lib/artigos.ts
import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";

export type Artigo = { slug: string; titulo: string; data: string; etiquetas: string[] };

export async function listarArtigos(): Promise<Artigo[]> {
  "use cache";
  cacheLife("max");

  const arquivos = await readdir(path.join(process.cwd(), "conteudo"));
  const artigos = await Promise.all(
    arquivos
      .filter((nome) => nome.endsWith(".mdx"))
      .map(async (nome) => {
        const slug = nome.replace(".mdx", "");
        const { info } = await import(`@/conteudo/${slug}.mdx`);
        return { slug, ...info } as Artigo;
      }),
  );
  return artigos.sort((a, b) => b.data.localeCompare(a.data));
}
```

A data está escrita como ano, mês e dia. Nesse formato, a ordem alfabética é a ordem do tempo, e a comparação de textos basta.

## 4. A lista

```tsx app/page.tsx
import Link from "next/link";
import { listarArtigos } from "@/lib/artigos";

export default async function Page() {
  const artigos = await listarArtigos();
  return (
    <main>
      <h1>Cozinha da Ana</h1>
      <ul>
        {artigos.map((artigo) => (
          <li key={artigo.slug}>
            <Link href={`/blog/${artigo.slug}`}>{artigo.titulo}</Link>{" "}
            <time dateTime={artigo.data}>{artigo.data.split("-").reverse().join("/")}</time>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

## 5. A página do artigo

```tsx app/blog/[slug]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarArtigos } from "@/lib/artigos";

export async function generateStaticParams() {
  return (await listarArtigos()).map(({ slug }) => ({ slug }));
}

async function achar(slug: string) {
  const artigo = (await listarArtigos()).find((item) => item.slug === slug);
  return artigo ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { titulo } = await achar((await params).slug);
  return { title: titulo };
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug, titulo, etiquetas } = await achar((await params).slug);
  const { default: Texto } = await import(`@/conteudo/${slug}.mdx`);
  return (
    <article>
      <h1>{titulo}</h1>
      <Texto />
      {etiquetas.map((etiqueta) => (
        <Link key={etiqueta} href={`/etiquetas/${encodeURIComponent(etiqueta)}`}>
          {`#${etiqueta}`}
        </Link>
      ))}
    </article>
  );
}
```

O `achar` vem **antes** do `import`. Assim, um endereço inventado cai na página de não encontrado e nunca escolhe qual arquivo abrir.

## 6. As etiquetas

```tsx app/etiquetas/[etiqueta]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarArtigos } from "@/lib/artigos";

export async function generateStaticParams() {
  const todas = (await listarArtigos()).flatMap((artigo) => artigo.etiquetas);
  return [...new Set(todas)].map((etiqueta) => ({ etiqueta }));
}

export default async function Page({ params }: PageProps<"/etiquetas/[etiqueta]">) {
  const etiqueta = decodeURIComponent((await params).etiqueta);
  const artigos = (await listarArtigos()).filter((item) => item.etiquetas.includes(etiqueta));
  if (artigos.length === 0) notFound();
  return (
    <main>
      <h1>{`#${etiqueta}`}</h1>
      {artigos.map((artigo) => (
        <p key={artigo.slug}>
          <Link href={`/blog/${artigo.slug}`}>{artigo.titulo}</Link>
        </p>
      ))}
    </main>
  );
}
```

O `decodeURIComponent` existe por causa do acento: "café" viaja no endereço como `caf%C3%A9`.

## 7. Sitemap e RSS

O **sitemap** ajuda o buscador a achar as páginas. O **RSS** é o endereço que leitores de notícias acompanham.

```ts app/sitemap.ts
import type { MetadataRoute } from "next";
import { listarArtigos } from "@/lib/artigos";

const site = "https://exemplo.com.br";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const artigos = await listarArtigos();
  return [
    { url: site },
    ...artigos.map(({ slug, data }) => ({ url: `${site}/blog/${slug}`, lastModified: data })),
  ];
}
```

```ts app/rss.xml/route.ts
import { listarArtigos } from "@/lib/artigos";

const site = "https://exemplo.com.br";
const limpar = (texto: string) => texto.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export async function GET() {
  const itens = (await listarArtigos()).map(
    ({ slug, titulo, data }) => `<item>
  <title>${limpar(titulo)}</title>
  <link>${site}/blog/${slug}</link>
  <guid>${site}/blog/${slug}</guid>
  <pubDate>${new Date(data).toUTCString()}</pubDate>
</item>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Cozinha da Ana</title><link>${site}</link><description>Receitas</description>
${itens.join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
```

## Confira

```bash
npm run build && npm start
```

```text next build
Route (app)                  Revalidate  Expire
┌ ○ /                               30d      1y
├ ○ /_not-found
├   /blog/[slug]
│ ├ ◐ /blog/[slug]
│ ├ ○ /blog/tapioca                 30d      1y
│ └ ○ /blog/moqueca                 30d      1y
├   /etiquetas/[etiqueta]
│ ├ ◐ /etiquetas/[etiqueta]
│ ├ ○ /etiquetas/café               30d      1y
│ ├ ○ /etiquetas/peixe              30d      1y
│ └ ○ /etiquetas/almoço             30d      1y
├ ○ /rss.xml                        30d      1y
└ ○ /sitemap.xml                    30d      1y
```

```bash
curl -s localhost:3000 | grep -oE '<a href="[^"]+">[^<]+</a> <time[^>]*>[^<]+'
curl -s localhost:3000/blog/moqueca | grep -oE '<title>[^<]+|<strong>[^<]+|#[a-zç]+<'
curl -s localhost:3000/blog/nao-existe | grep -oE 'content="noindex"' | head -1
curl -s localhost:3000/rss.xml | grep " <title>"
```

```text
<a href="/blog/tapioca">Tapioca em cinco minutos</a> <time dateTime="2026-12-18">18/12/2026
<a href="/blog/moqueca">Moqueca sem segredo</a> <time dateTime="2026-12-10">10/12/2026
<title>Moqueca sem segredo
<strong>bem fresco
#peixe<
#almoço<
content="noindex"
  <title>Tapioca em cinco minutos</title>
  <title>Moqueca sem segredo</title>
```

O artigo que não existe leva a marca `noindex`, para o Google não guardar. O código da resposta, porém, é 200, porque a casca da página já saiu. O motivo está em [códigos de status durante o streaming](/conceitos/status-durante-o-streaming).

## Para ir além

- [ ] Um tempo de leitura: conte as palavras do arquivo e divida por 200.
- [ ] Uma [imagem de compartilhamento](/conceitos/image-response) com o título de cada artigo.
- [ ] Rascunhos: um campo `rascunho: true` no `info`, filtrado na função `listarArtigos`.
- [ ] Um botão de curtir, como o do [artigo de MDX](/conceitos/markdown-e-mdx).

> [!atencao] Publicar é fazer o build de novo
>
> As páginas são feitas no build, então um arquivo novo só aparece depois do próximo. Com o projeto no GitHub, isso vira rotina: você envia o arquivo, e o [CI](/conceitos/cache-de-build-do-nextjs-no-ci) faz o build e publica. Se outras pessoas forem escrever sem usar git, aí sim vale um banco ou um painel de edição.
