> [!definicao]
>
> Quando a regra é **fixa**, você não precisa de código rodando a cada pedido. O `next.config.ts` aceita três listas: **redirects**, que desvia; **rewrites**, que troca por dentro; e **headers**, que acrescenta cabeçalhos.

> [!analogia] Placas da cidade
>
> Uma rua virou mão única. A prefeitura não coloca um guarda ali para sempre: ela instala uma **placa**. A placa vale para todos, o dia inteiro, e não faz perguntas. Só precisa do guarda (o proxy) a esquina em que a decisão depende de quem está passando.

```animacao
placa-ou-guarda-nextjs
```

## As três listas

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  async redirects() {
    return [
      { source: "/menu", destination: "/cardapio", permanent: true },
      { source: "/noticias/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },

  async rewrites() {
    return [{ source: "/clima", destination: "/api/tempo" }];
  },

  async headers() {
    return [
      {
        source: "/:caminho*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

```bash
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/menu
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "http://localhost:3000/noticias/caju?de=email"
curl -s -w "\n" http://localhost:3000/clima
curl -s -I http://localhost:3000/ | grep -iE "nosniff|referrer"
```

```text
308 http://localhost:3000/cardapio
308 http://localhost:3000/blog/caju?de=email
{"graus":31}
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

`permanent: true` responde **308**, que o navegador decora. `false` responde 307. Repare que o `?de=email` foi junto sem você pedir.

## Escrever o endereço

| `source` | Pega |
| --- | --- |
| `/blog/:slug` | `/blog/caju`, mas não `/blog/a/b` |
| `/blog/:slug*` | `/blog`, `/blog/a` e `/blog/a/b` |
| `/pedido/:id(\\d+)` | Só números: `/pedido/42` |

O que você nomeou com `:` pode ser usado no `destination`. Parênteses, dois-pontos e asteriscos que fazem parte do endereço precisam de `\\` antes.

## Regras com condição

`has` e `missing` olham um cabeçalho, um cookie, um parâmetro ou o domínio:

```ts exemplos/com-condicao.ts
export const regra = {
  source: "/",
  has: [{ type: "cookie", key: "sessao" }],
  destination: "/painel",
  permanent: false,
};
```

Quem tem o cookie `sessao` e abre a página inicial vai para o painel.

## Unir um sistema antigo

O `rewrites` também aceita um endereço de fora. A pessoa vê o seu domínio, e a resposta vem do outro sistema. Use `fallback` para que ele só atenda o que o Next.js **não** tem:

```ts exemplos/sistema-antigo.ts
export async function rewrites() {
  return {
    beforeFiles: [],
    afterFiles: [],
    fallback: [{ source: "/:caminho*", destination: "https://antigo.exemplo.com/:caminho*" }],
  };
}
```

É assim que se troca um site grande aos poucos, uma página por vez.

## A ordem de tudo

**Do pedido à página**

```fluxo
headers do next.config
redirects do next.config
proxy.ts
rewrites beforeFiles
Arquivos de public e páginas fixas
rewrites afterFiles
Rotas dinâmicas, como /blog/[slug]
rewrites fallback
Página não encontrada
```

Uma lista simples em `rewrites` equivale a `afterFiles`.

> [!nao] Trocar só maiúsculas por minúsculas aqui
>
> O `source` não diferencia as letras. Uma regra de `/Sobre` para `/sobre` também pega `/sobre`, e vira um laço sem fim. Faça essa no [proxy](/conceitos/redirecionar-e-reescrever-no-proxy).

> [!nao] Milhares de regras
>
> Uma lista enorme é percorrida a cada pedido. Para um site com muitos endereços antigos, guarde o mapa num arquivo e consulte-o no proxy.

> [!atencao] Permanente é para sempre mesmo
>
> O navegador de quem já visitou guarda o 308 e nem pergunta de novo. Publicou errado? Corrigir a regra não conserta esses navegadores. Teste com `permanent: false` e mude depois.
