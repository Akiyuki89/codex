> [!definicao]
>
> **Internacionalização** é preparar o site para várias línguas. Em inglês, *internationalization* tem 18 letras entre o i e o n, daí o apelido **i18n**. No Next.js, isso significa: idioma no **endereço** e textos em **dicionários**.

> [!analogia] O filme dublado
>
> O filme é um só: mesmas cenas, mesma ordem, mesmos atores. O que muda é a **trilha de voz**. Ninguém filma tudo de novo para cada país. Suas páginas são as cenas, e os dicionários são as trilhas.

```animacao
filme-dublado-nextjs
```

## A estrutura

Tudo passa para dentro de uma [rota dinâmica](/conceitos/rotas-dinamicas-no-nextjs) `[lang]`, até o layout raiz:

```arvore
app/
└── [lang]/
    ├── layout.tsx
    └── page.tsx
lib/
└── dicionarios.ts
textos/
├── pt.json
└── en.json
proxy.ts  # escolhe o idioma de quem chega sem um
```

## Os dicionários

```json textos/pt.json
{ "titulo": "Cardápio", "reservar": "Reservar mesa" }
```

```json textos/en.json
{ "titulo": "Menu", "reservar": "Book a table" }
```

```ts lib/dicionarios.ts
import { notFound } from "next/navigation";
import { lang } from "next/root-params";

const dicionarios = {
  pt: () => import("@/textos/pt.json").then((m) => m.default),
  en: () => import("@/textos/en.json").then((m) => m.default),
};

export async function textos() {
  const idioma = await lang();
  if (idioma !== "pt" && idioma !== "en") notFound();
  return dicionarios[idioma]();
}
```

O `next/root-params` entrega as partes dinâmicas do endereço que ficam **acima do layout raiz**. O nome da função é o nome da pasta: `[lang]` vira `lang()`. Assim, nenhum componente precisa receber o idioma por props.

## O layout e a página

```tsx app/[lang]/layout.tsx
import { lang } from "next/root-params";

export function generateStaticParams() {
  return [{ lang: "pt" }, { lang: "en" }];
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <html lang={await lang()}>
      <body>{children}</body>
    </html>
  );
}
```

```tsx app/[lang]/page.tsx
import type { Metadata } from "next";
import { textos } from "@/lib/dicionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await textos();
  return {
    title: t.titulo,
    alternates: { languages: { pt: "/pt", en: "/en" } },
  };
}

export default async function Page() {
  const t = await textos();
  return (
    <main>
      <h1>{t.titulo}</h1>
      <button>{t.reservar}</button>
    </main>
  );
}
```

O `html lang` ajuda o leitor de tela a usar o sotaque certo. O `alternates` conta ao Google que as duas páginas são a mesma, em línguas diferentes.

## Quem chega sem idioma

O navegador manda o cabeçalho `Accept-Language` com as línguas preferidas. O [proxy](/conceitos/proxy-no-nextjs) lê e redireciona:

```ts proxy.ts
import { NextResponse, type NextRequest } from "next/server";

const idiomas = ["pt", "en"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (idiomas.some((i) => pathname === `/${i}` || pathname.startsWith(`/${i}/`))) return;

  const pedido = request.headers.get("accept-language") ?? "";
  const idioma = pedido.startsWith("en") ? "en" : "pt";
  const url = request.nextUrl.clone();
  url.pathname = `/${idioma}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"], // pula arquivos e a API
};
```

```bash
curl -s -o /dev/null -w "%{redirect_url}\n" -H "Accept-Language: en-US" http://localhost:3000/
curl -s http://localhost:3000/pt | grep -oE '<html lang="..">|<h1>[^<]+|<button>[^<]+'
curl -s http://localhost:3000/en | grep -oE '<html lang="..">|<h1>[^<]+|<button>[^<]+'
```

```text
http://localhost:3000/en
<html lang="pt">
<h1>Cardápio
<button>Reservar mesa
<html lang="en">
<h1>Menu
<button>Book a table
```

Em um site real, use uma biblioteca para comparar as preferências: `pt-PT, en;q=0.8` tem ordem e pesos, e este exemplo só olha o começo.

## Datas, números e plurais

Dicionário troca palavra por palavra. Para o resto, o JavaScript já traz o `Intl`:

```ts
new Intl.NumberFormat("pt", { style: "currency", currency: "BRL" }).format(62); // R$ 62,00
new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(2026, 11, 27)); // December 27, 2026
```

Quando aparecerem plurais (“1 prato”, “2 pratos”) e textos com variáveis, vale usar uma biblioteca. A **next-intl** é a mais conhecida no App Router e segue o mesmo desenho deste artigo.

## Erro comum: idioma só em cookie

Guardar o idioma num cookie e manter o endereço igual parece mais limpo. Só que o Google vê uma língua só, o link enviado a um amigo abre em outra, e a página [deixa de ser estática](/conceitos/estrategias-de-renderizacao). Use o cookie apenas para **lembrar** a escolha na hora de redirecionar.

> [!atencao] Onde lang() não funciona
>
> O `next/root-params` serve para Server Components e para funções chamadas por eles. Em Client Components, Server Actions e Route Handlers, passe o idioma como prop ou argumento.
