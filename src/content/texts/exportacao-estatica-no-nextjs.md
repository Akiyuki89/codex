> [!definicao]
>
> Na **exportação estática**, o build escreve o site inteiro em **arquivos comuns**: HTML, CSS e JavaScript. Não sobra nada para rodar no servidor. Qualquer hospedagem de arquivos serve.

> [!analogia] O cartão-postal
>
> A foto é linda, custa pouco e chega a qualquer lugar do mundo. Só não adianta **perguntar algo a ela**. Quer uma foto com o seu nome? Alguém precisa imprimir outra. Perfeito para mostrar, inútil para conversar.

```animacao
cartao-postal-nextjs
```

## Quando usar

> [!sim] Combina
>
> Documentação, portfólio, página de evento, blog atualizado uma vez por semana.

> [!nao] Não combina
>
> Login, carrinho, estoque ao vivo, milhares de páginas que mudam todo dia.

## Ligue

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
```

Repare que as opções `cacheComponents` e `partialPrefetching` **saíram**. Elas ainda não funcionam com a exportação.

```tsx app/pratos/[id]/page.tsx
import { buscarPrato, buscarPratos } from "@/lib/cardapio";

export async function generateStaticParams() {
  const pratos = await buscarPratos();
  return pratos.map((prato) => ({ id: prato.id }));
}

export default async function Page({ params }: PageProps<"/pratos/[id]">) {
  const prato = await buscarPrato((await params).id);
  return <h1>{prato?.nome}</h1>;
}
```

```ts app/cardapio.json/route.ts
import { buscarPratos } from "@/lib/cardapio";

export const dynamic = "force-static";

export async function GET() {
  return Response.json(await buscarPratos());
}
```

```bash
npm run build
find out -name "*.html" -o -name "*.json" | sort
```

```text
out/404.html
out/_not-found.html
out/cardapio.json
out/index.html
out/pratos/1.html
out/pratos/2.html
out/pratos/3.html
```

Cada página virou um arquivo. O `route.ts` virou um JSON pronto. Todo endereço dinâmico precisa estar no [`generateStaticParams`](/conceitos/generate-static-params), porque não haverá ninguém para desenhar os outros.

## O que você perde

| Recurso | O que usar no lugar |
| --- | --- |
| Server Actions e rotas que leem o pedido | Uma API em outro lugar |
| `cookies()`, `headers()`, proxy | Nada: não há servidor |
| Redirecionamentos do `next.config` | Os da hospedagem |
| `next/image` padrão | Um serviço de imagens, com `loader` próprio |
| ISR | Construir e publicar de novo |

## Dados que mudam

O HTML nasce no build e fica parado. O que muda, busque **no navegador**, com [SWR ou TanStack Query](/conceitos/swr-e-tanstack-query), direto de uma API que aceite pedidos do seu endereço.

É o mesmo jeito de uma **SPA**, a aplicação de uma página só feita com [React e Vite](/conceitos/migrar-de-cra-ou-vite-para-nextjs). A diferença: aqui, cada rota tem o próprio HTML. A primeira visita mostra conteúdo antes do JavaScript.

## Publique

Envie o conteúdo da pasta `out`. No Nginx, falta ensinar que `/pratos/1` é o arquivo `pratos/1.html`:

```nginx
location / {
  root /srv/site/out;
  try_files $uri $uri.html $uri/ =404;
}
error_page 404 /404.html;
```

No GitHub Pages, o site mora em uma subpasta, como `usuario.github.io/restaurante`. Acrescente `basePath: "/restaurante"` ao `next.config.ts`.

## Erro comum: descobrir tarde

A equipe começa com exportação estática e, três meses depois, precisa de login. A boa notícia: basta tirar o `output: "export"` e publicar em um servidor. O código das páginas continua valendo. Se você **já sabe** que vai precisar, comece com servidor.

> [!atencao] trailingSlash
>
> Algumas hospedagens só entendem pastas, e `/pratos/1` dá 404. Com `trailingSlash: true`, o build gera `pratos/1/index.html`, e o endereço passa a terminar em barra.
