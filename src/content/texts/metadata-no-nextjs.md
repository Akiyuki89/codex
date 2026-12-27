> [!definicao]
>
> **Metadados** são informações **sobre** a página que não aparecem nela: o título da aba, a descrição no buscador, a prévia quando alguém manda o link. No Next.js, você exporta um objeto chamado `metadata`.

> [!analogia] O rótulo da lata
>
> Na prateleira, todas as latas parecem iguais: metal fechado. Você escolhe pelo **rótulo**: nome, foto, resumo. Quem escreve “conteúdo” em todas as latas não vende nenhuma. O buscador e o WhatsApp só veem o rótulo da sua página.

```animacao
rotulo-da-lata-nextjs
```

## O básico no layout raiz

```tsx app/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://restaurante.exemplo.com"),
  title: { default: "Restaurante da Praia", template: "%s | Restaurante da Praia" },
  description: "Frutos do mar feitos na hora, na beira da praia.",
  openGraph: { siteName: "Restaurante da Praia", locale: "pt_BR", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

- `template` é uma forma: o `%s` recebe o título de cada página.
- `metadataBase` é o endereço oficial. Com ele, você escreve `/pratos` e sai o endereço completo.
- `openGraph` é o formato que as redes sociais e o WhatsApp leem.

## Quando o texto vem do banco

Exporte a **função** `generateMetadata`. Ela recebe o mesmo `params` da página:

```tsx app/pratos/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPrato } from "@/lib/pratos";

export async function generateStaticParams() {
  return [{ id: "1" }];
}

export async function generateMetadata({ params }: PageProps<"/pratos/[id]">): Promise<Metadata> {
  const { id } = await params;
  const prato = await buscarPrato(id);
  if (!prato) return { title: "Prato não encontrado" };

  return {
    title: prato.nome,
    description: prato.resumo,
    alternates: { canonical: `/pratos/${id}` },
    openGraph: { title: prato.nome, description: prato.resumo },
  };
}

export default async function Page({ params }: PageProps<"/pratos/[id]">) {
  const prato = await buscarPrato((await params).id);
  if (!prato) notFound();
  return <h1>{prato.nome}</h1>;
}
```

```ts lib/pratos.ts
import { cacheLife } from "next/cache";

const pratos = new Map([["1", { nome: "Moqueca", resumo: "Peixe, dendê e leite de coco." }]]);

export async function buscarPrato(id: string) {
  "use cache";
  cacheLife("hours");
  return pratos.get(id) ?? null;
}
```

```bash
curl -s http://localhost:3000/pratos/1 | grep -oE '<title>[^<]*</title>|<meta (name="description"|property="og:[a-z_]*")[^>]*>|<link rel="canonical"[^>]*>'
```

```text
<title>Moqueca | Restaurante da Praia</title>
<meta name="description" content="Peixe, dendê e leite de coco."/>
<link rel="canonical" href="https://restaurante.exemplo.com/pratos/1"/>
<meta property="og:title" content="Moqueca"/>
<meta property="og:description" content="Peixe, dendê e leite de coco."/>
```

Os dois lugares chamam `buscarPrato`, e a busca é feita **uma vez**, porque a função está com `"use cache"`.

> [!atencao] O siteName sumiu?
>
> Olhe a saída: `og:site_name` não está lá. Layout e página se juntam campo por campo, mas o campo `openGraph` é trocado **inteiro**. Para manter o que é comum, guarde-o num objeto e espalhe nos dois: `openGraph: { ...comum, title }`.

## Título que chega depois

Se a função demora, o Next.js envia a página e manda os metadados **em seguida**. Buscadores que rodam JavaScript, como o do Google, entendem. Para robôs que só leem o HTML, como os das redes sociais, ele espera e entrega tudo no `<head>`.

Se a página inteira está pronta no build e só os metadados dependem da pessoa, o build reclama. Quase sempre a saída é guardar o dado com `"use cache"`, como acima.

## O que preencher

| Campo | Dica |
| --- | --- |
| `title` | O assunto da página, curto, no começo |
| `description` | Uma frase que faça alguém clicar |
| `alternates.canonical` | O endereço oficial, se a página abre em mais de um |
| `robots: { index: false }` | Para páginas que não devem aparecer na busca |

> [!nao] Exportar metadata num Client Component
>
> Não funciona: ele só é lido em `page` e `layout` do servidor. Se a sua página tem `"use client"` no topo, mova a parte interativa para outro arquivo.

> [!atencao] A prévia do WhatsApp não muda
>
> Os aplicativos guardam a prévia por bastante tempo. Teste com um endereço novo, como `?v=2`, antes de achar que o código está errado.
