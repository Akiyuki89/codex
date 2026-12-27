> [!definicao]
>
> Uma **cola** do Next.js 16 com App Router: o que você procura no meio do trabalho, em tabelas e trechos prontos. Para entender cada item, siga o link do título ou do texto.

## Comandos

| Comando | Faz |
| --- | --- |
| `npx create-next-app@latest` | Cria o projeto |
| `npx next dev` | Desenvolvimento, em `localhost:3000` |
| `npx next build` | Versão de produção |
| `npx next start` | Serve o que o build fez |
| `npx next typegen` | Gera os tipos das rotas |
| `npx next analyze` | Mapa do peso do JavaScript |
| `npx next info` | Versões, para colar num relato de erro |
| `npx @next/codemod@latest upgrade` | Atualiza a versão |

## Arquivos especiais

| Arquivo | Papel | Artigo |
| --- | --- | --- |
| `page.tsx` | A tela da rota | [Páginas e layouts](/conceitos/paginas-e-layouts-no-nextjs) |
| `layout.tsx` | Moldura que não recarrega | [Páginas e layouts](/conceitos/paginas-e-layouts-no-nextjs) |
| `template.tsx` | Moldura que recomeça a cada navegação | [Template](/conceitos/template-no-nextjs) |
| `loading.tsx` | Aviso de carregando | [Loading](/conceitos/loading-no-nextjs) |
| `error.tsx` | Tela de erro da rota | [Erros](/conceitos/erros-no-nextjs) |
| `global-error.tsx` | Erro no layout raiz | [Erros](/conceitos/erros-no-nextjs) |
| `not-found.tsx` | Página de não encontrado | [Não encontrado](/conceitos/pagina-nao-encontrada-no-nextjs) |
| `default.tsx` | Reserva de uma vaga paralela | [Rotas paralelas](/conceitos/rotas-paralelas) |
| `route.ts` | Rota de API | [Route Handlers](/conceitos/route-handlers) |
| `proxy.ts` | Roda antes da rota (na raiz) | [Proxy](/conceitos/proxy-no-nextjs) |
| `instrumentation.ts` | Roda quando o servidor liga (na raiz) | [Instrumentation](/conceitos/instrumentation-no-nextjs) |

## Pastas e endereços

| Pasta | Endereço |
| --- | --- |
| `app/pratos/page.tsx` | `/pratos` |
| `app/pratos/[id]/page.tsx` | `/pratos/7` |
| `app/docs/[...partes]/page.tsx` | `/docs/a/b` |
| `app/loja/[[...filtro]]/page.tsx` | `/loja` e `/loja/a/b` |
| `app/(site)/sobre/page.tsx` | `/sobre` (o grupo some) |
| `app/_pecas/` | nenhum: pasta privada |
| `app/@modal/` | nenhum: vaga paralela |
| `app/(.)foto/` | intercepta `/foto` no mesmo nível |

## Uma página completa

```tsx app/pratos/[id]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { buscarPrato } from "@/lib/cardapio";

async function pratoGuardado(id: string) {
  "use cache";
  cacheTag("pratos");
  cacheLife("hours");
  return buscarPrato(id);
}

export async function generateStaticParams() {
  return [{ id: "1" }];
}

export async function generateMetadata({ params }: PageProps<"/pratos/[id]">): Promise<Metadata> {
  const prato = await pratoGuardado((await params).id);
  return { title: prato?.nome };
}

async function Mesa() {
  return <p>Mesa {(await cookies()).get("mesa")?.value ?? "livre"}</p>;
}

async function Prato({ params }: { params: Promise<{ id: string }> }) {
  const prato = await pratoGuardado((await params).id);
  if (!prato) notFound();
  return <h1>{prato.nome}</h1>;
}

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <Prato params={params} />
      <Mesa />
    </Suspense>
  );
}
```

## Servidor ou cliente?

| Preciso de… | Use |
| --- | --- |
| banco, segredo, arquivo | [Server Component](/conceitos/server-components) (o padrão) |
| clique, `useState`, `useEffect` | [`"use client"`](/conceitos/use-client) |
| gravar dados a partir da tela | [`"use server"`](/conceitos/use-server) |
| receber chamada de outro sistema | [`route.ts`](/conceitos/route-handlers) |
| impedir que um arquivo vá ao navegador | [`import "server-only"`](/conceitos/server-only) |

## Dados do pedido

| Quero | No servidor | No cliente |
| --- | --- | --- |
| `/pratos/[id]` | `(await params).id` | `useParams()` |
| `?tipo=doce` | `(await searchParams).tipo` | `useSearchParams()` |
| cookie | `(await cookies()).get("x")` | |
| cabeçalho | `(await headers()).get("x")` | |
| endereço atual | | `usePathname()` |

## Navegar

```tsx app/navegar.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function Navegar() {
  const router = useRouter();
  return (
    <>
      <Link href="/pratos">Pratos</Link>
      <Link href="/pratos" replace scroll={false}>
        Sem subir a página
      </Link>
      <button onClick={() => router.push("/pratos")}>Ir por código</button>
    </>
  );
}
```

No servidor, use `redirect("/pratos")`, sempre **fora** do `try`. Mais em [redirecionamentos](/conceitos/redirecionamentos-no-nextjs).

## Formulário com ação

```ts app/avaliar/actions.ts
"use server";

import { updateTag } from "next/cache";
import { z } from "zod";

const Dados = z.object({ nota: z.coerce.number().int().min(1).max(5) });

export async function avaliar(_: string, formData: FormData): Promise<string> {
  // 1. confira quem é a pessoa  2. confira os dados
  const dados = Dados.safeParse(Object.fromEntries(formData));
  if (!dados.success) return "Dê uma nota de 1 a 5";
  // 3. grave  4. renove o cache
  updateTag("pratos");
  return "Obrigado!";
}
```

```tsx app/avaliar/page.tsx
"use client";

import { useActionState } from "react";
import { avaliar } from "./actions";

export default function Page() {
  const [aviso, enviar, enviando] = useActionState(avaliar, "");
  return (
    <form action={enviar}>
      <input name="nota" type="number" aria-label="Nota" />
      <button disabled={enviando}>Enviar</button>
      <p role="status">{aviso}</p>
    </form>
  );
}
```

## Rota de API

```ts app/api/pratos/route.ts
import type { NextRequest } from "next/server";
import { buscarPratos } from "@/lib/cardapio";

export async function GET(request: NextRequest) {
  const busca = request.nextUrl.searchParams.get("busca") ?? "";
  const pratos = await buscarPratos();
  return Response.json(pratos.filter((prato) => prato.nome.includes(busca)));
}

export async function POST(request: Request) {
  const corpo = await request.json();
  return Response.json({ recebido: corpo }, { status: 201 });
}
```

## Imagem, fonte e metadados

```tsx app/sobre/page.tsx
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Quem somos",
  openGraph: { images: ["/capa.jpg"] },
};

export default function Page() {
  return <Image src="/capa.jpg" alt="Fachada" width={1200} height={630} preload />;
}
```

| Arquivo em `app/` | Vira |
| --- | --- |
| `favicon.ico`, `icon.png`, `apple-icon.png` | [ícones](/conceitos/icones-e-manifest-no-nextjs) |
| `opengraph-image.tsx` | [imagem de compartilhamento](/conceitos/image-response) |
| `sitemap.ts`, `robots.ts` | [`/sitemap.xml` e `/robots.txt`](/conceitos/sitemap-e-robots) |
| `manifest.ts` | [`/manifest.webmanifest`](/conceitos/icones-e-manifest-no-nextjs) |

## Variáveis de ambiente

| Nome | Quem lê |
| --- | --- |
| `SENHA_DO_BANCO` | Só o servidor |
| `NEXT_PUBLIC_LOJA` | Todo mundo; gravada no build |

## Símbolos do build

| Símbolo | Significa |
| --- | --- |
| `○` | Pronta: feita no build |
| `◐` | Casca pronta, e o resto a cada visita |
| `ƒ` | Feita a cada visita |
| `●` | Pronta com `getStaticProps` ou `generateStaticParams`, em projetos sem Cache Components |

## Erros que todo mundo encontra

| Mensagem ou sintoma | Causa provável |
| --- | --- |
| `params` vazio ou "is a Promise" | Faltou `await`: [Do 15 para o 16](/conceitos/nextjs-15-para-16) |
| Dados fora do `<Suspense>` | [Falta uma espera ou um cache](/conceitos/dados-fora-do-suspense) |
| "Hydration failed" | [Servidor e navegador desenharam coisas diferentes](/conceitos/erros-de-hidratacao) |
| "Functions cannot be passed directly to Client Components" | [Só passam dados](/conceitos/props-serializaveis) |
| "NextRouter was not mounted" | Importou de `next/router` em vez de `next/navigation` |
| Não encontrado com código 200 | [A resposta já tinha começado](/conceitos/status-durante-o-streaming) |

> [!atencao] Aprenda a perguntar à versão certa
>
> A documentação da **sua** versão vem junto com o pacote, em `node_modules/next/dist/docs/`. Quando um tutorial e o seu projeto discordarem, é lá que está a resposta.
