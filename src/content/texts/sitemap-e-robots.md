> [!definicao]
>
> O **sitemap** é a lista de páginas do seu site, feita para robôs de busca. O **robots.txt** diz por onde eles podem passar. No Next.js, os dois saem de arquivos na pasta `app`.

> [!analogia] O mapa do shopping
>
> Na entrada do shopping há um **mapa** com todas as lojas. Sem ele você até acha a loja, andando corredor por corredor, mas demora. E há portas com a placa **“somente funcionários”**. A placa pede. Quem quiser empurra a porta. Se lá dentro há algo valioso, você precisa de uma fechadura.

```animacao
mapa-do-shopping-nextjs
```

## O mapa

```ts app/sitemap.ts
import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { listarPratos } from "@/lib/pratos";

const SITE = "https://restaurante.exemplo.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");

  const pratos = await listarPratos();
  return [
    { url: SITE },
    ...pratos.map((prato) => ({
      url: `${SITE}/pratos/${prato.id}`,
      lastModified: prato.alteradoEm,
    })),
  ];
}
```

```ts lib/pratos.ts
export async function listarPratos() {
  return [
    { id: 1, alteradoEm: "2026-11-02" },
    { id: 2, alteradoEm: "2026-12-10" },
  ];
}
```

```bash
curl -s http://localhost:3000/sitemap.xml
```

```text
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>https://restaurante.exemplo.com</loc>
</url>
<url>
<loc>https://restaurante.exemplo.com/pratos/1</loc>
<lastmod>2026-11-02</lastmod>
</url>
<url>
<loc>https://restaurante.exemplo.com/pratos/2</loc>
<lastmod>2026-12-10</lastmod>
</url>
</urlset>
```

O `"use cache"` importa. Sem ele, uma lista que vem do banco é montada de novo a **cada** visita de robô, e o build não avisa. Confira a tabela do `next build`: o `○` ao lado de `/sitemap.xml` diz que ele está pronto.

## As placas

```ts app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/conta/", "/api/"] },
    sitemap: "https://restaurante.exemplo.com/sitemap.xml",
  };
}
```

```bash
curl -s http://localhost:3000/robots.txt
```

```text
User-Agent: *
Allow: /
Disallow: /conta/
Disallow: /api/

Sitemap: https://restaurante.exemplo.com/sitemap.xml
```

## robots.txt não é cadeado

| Quero | Use |
| --- | --- |
| Que robôs não gastem visitas numa área | `disallow` no `robots.ts` |
| Que a página não apareça na busca | `robots: { index: false }` nos [metadados](/conceitos/metadata-no-nextjs) |
| Que ninguém de fora veja | Login |

> [!nao] Bloquear e pedir para não listar, juntos
>
> Se o `robots.txt` impede a visita, o robô nunca lê o aviso `index: false` que está **dentro** da página. O endereço ainda pode aparecer, por causa de links em outros sites. Deixe visitar e use `index: false`.

> [!nao] Listar endereço escondido no robots.txt
>
> O arquivo é público. Escrever `/painel-secreto` ali é contar a todos que ele existe.

## Site muito grande

O padrão aceita até 50 mil endereços por arquivo. Passou disso, divida com `generateSitemaps`:

```ts app/produtos/sitemap.ts
import type { MetadataRoute } from "next";

export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }];
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const parte = Number(await id);
  // busque do banco apenas os produtos desta parte
  return [{ url: `https://restaurante.exemplo.com/produtos/${parte * 50000 + 1}` }];
}
```

Os endereços ficam `/produtos/sitemap/0.xml`, `/produtos/sitemap/1.xml`. Repare que `id` é uma *promise* desde a versão 16.

> [!atencao] Data de hoje em tudo
>
> Colocar `new Date()` em `lastModified` diz que o site inteiro mudou hoje, todos os dias. O buscador percebe e passa a ignorar as suas datas. Use a data que está no banco ou deixe sem.
