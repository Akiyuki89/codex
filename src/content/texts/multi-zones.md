> [!definicao]
>
> **Multi-zones** (“várias zonas”) é dividir um site grande em **projetos Next.js separados** que respondem no mesmo domínio. Cada um cuida de alguns caminhos: um fica com `/blog`, outro com o resto.

> [!analogia] A estação com várias companhias
>
> Metrô e trem dividem a mesma estação, com um endereço só. Cada companhia tem seus trilhos, seus funcionários e seu horário de reforma. Dentro da linha, você troca de vagão sem descer. Para mudar de companhia, precisa **passar pela plataforma**.

```animacao
estacao-de-trem-nextjs
```

## Vale a pena?

> [!sim] Sim
>
> O blog é de uma equipe, a loja é de outra, e uma atrapalha o deploy da outra. O build já demora demais.

> [!nao] Não
>
> Um time só, projeto médio. Pastas bem separadas e [grupos de rotas](/conceitos/grupos-de-rotas-no-nextjs) resolvem sem o peso de dois projetos.

## A zona do blog

É um projeto normal, com uma linha a mais:

```ts zona-blog/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  assetPrefix: "/blog-static",
};

export default nextConfig;
```

O `assetPrefix` muda o endereço do JavaScript e do CSS dessa zona. Sem ele, os dois projetos pediriam arquivos em `/_next/…`, e a aplicação principal não acharia os do blog.

```tsx zona-blog/app/blog/page.tsx
export default function Page() {
  return (
    <main>
      <h1>Blog do restaurante</h1>
      <a href="/">Voltar ao site</a>
    </main>
  );
}
```

As páginas continuam na pasta `/blog`: o caminho precisa ser o mesmo nos dois lados.

## A zona principal

Ela recebe todos os pedidos e repassa os do blog, páginas e arquivos:

```ts next.config.ts
import type { NextConfig } from "next";

const blog = process.env.URL_DO_BLOG ?? "http://localhost:3002";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/blog", destination: `${blog}/blog` },
      { source: "/blog/:path+", destination: `${blog}/blog/:path+` },
      { source: "/blog-static/:path+", destination: `${blog}/blog-static/:path+` },
    ];
  },
};

export default nextConfig;
```

```bash
curl -s http://localhost:3000/ | grep -oE '<h1>[^<]+'
curl -s http://localhost:3000/blog | grep -oE '<h1>[^<]+'

arquivo=$(curl -s http://localhost:3000/blog | grep -oE '/blog-static/_next/static/chunks/[^"]+\.js' | head -1)
curl -s -o /dev/null -w "arquivo do blog: %{http_code}\n" "http://localhost:3000$arquivo"
```

```text
<h1>Restaurante
<h1>Blog do restaurante
arquivo do blog: 200
```

O visitante só vê `localhost:3000`. Por trás, dois servidores responderam.

## Links entre zonas

| De → para | Use | O que acontece |
| --- | --- | --- |
| Mesma zona | `<Link>` | Troca só o conteúdo |
| Outra zona | `<a>` | Recarrega a página inteira |

O `<Link>` tentaria adiantar uma rota que não existe neste projeto. E, como a troca de zona recarrega tudo, páginas visitadas **em sequência** devem ficar juntas. Separar o carrinho do pagamento seria um erro.

## Server Actions atrás da zona principal

O blog recebe pedidos que vieram de outro endereço. A proteção das [Server Actions](/conceitos/seguranca-em-server-actions) estranha isso e recusa. Na zona do blog, libere o domínio público:

```ts
experimental: {
  serverActions: { allowedOrigins: ["exemplo.com"] },
},
```

> [!atencao] O que as zonas não dividem
>
> Cabeçalho, botões e cores precisam existir nos dois projetos. Coloque-os em um pacote comum, em geral dentro de um [monorepo](/conceitos/monorepo-no-git). E lembre que uma zona pode ir ao ar antes da outra: por alguns minutos, o cabeçalho velho convive com o novo.
