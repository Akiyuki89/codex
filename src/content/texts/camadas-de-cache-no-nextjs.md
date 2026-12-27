> [!definicao]
>
> Entre o banco e os olhos da pessoa, um dado passa por **vários lugares que guardam cópias**. Cada um é uma **camada**. Quando algo aparece velho, uma delas está servindo uma cópia antiga.

> [!analogia] O caminho da água
>
> A água sai do rio, passa pela caixa-d'água do bairro, pela caixa da casa, pelo filtro e pela **garrafa na sua mão**. Se ela veio com gosto, você não culpa o rio de saída. Prova a do filtro, a da torneira, a da caixa, e vai subindo até achar. Cache se investiga do mesmo jeito.

```animacao
caminho-da-agua-nextjs
```

## As camadas, de perto para longe

| Camada | Onde fica | O que guarda | Dura |
| --- | --- | --- | --- |
| Memória do navegador | Aba aberta | Páginas visitadas e preparadas | O `stale`, até recarregar |
| [CDN](/conceitos/cdn-com-nextjs) | Perto da pessoa | Páginas e arquivos | O que o cabeçalho disser |
| Páginas prontas | Disco do servidor | A casca e páginas inteiras | O `revalidate` |
| `"use cache"` | Memória do servidor | Resultados de funções | O `cacheLife` |
| `"use cache: remote"` | Armazenamento comum | O mesmo, para todos os servidores | O `cacheLife` |
| [`cache` do React](/conceitos/react-cache) | O pedido atual | Consultas repetidas | Milésimos |

## Quem limpa o quê

| Ação | Servidor | Navegador de quem agiu | Outros navegadores |
| --- | --- | --- | --- |
| `updateTag` | Sim | Sim | Na próxima busca |
| `revalidateTag(tag, "max")` | Marca como velho | Não | Na próxima busca |
| `revalidatePath` | Sim | Sim | Na próxima busca |
| `refresh` | Não | Só a tela atual | Não |
| Recarregar com F5 | Não | Sim | Não |

## Pergunte à resposta

Esta página mistura uma parte guardada e nada mais:

```tsx app/page.tsx
import { cacheLife } from "next/cache";

export default async function Page() {
  "use cache";
  cacheLife("hours");
  return <p>Cardápio de hoje</p>;
}
```

```bash
curl -sI http://localhost:3000 | grep -iE "cache|prerender|stale"
```

```text
x-nextjs-cache: HIT
x-nextjs-prerender: 1
x-nextjs-stale-time: 300
Cache-Control: s-maxage=3600, stale-while-revalidate=82800
```

| Cabeçalho | Como ler |
| --- | --- |
| `x-nextjs-cache: HIT` | Veio pronta. `STALE`: veio velha e está sendo refeita. `MISS`: feita agora |
| `x-nextjs-prerender: 1` | A página, ou a casca dela, foi preparada antes |
| `x-nextjs-stale-time` | Quantos segundos o navegador usa sem perguntar |
| `Cache-Control: s-maxage` | O que a CDN pode guardar |

## Roteiro para o dado velho

**Do mais perto ao mais longe**

```fluxo
Recarregue com F5: se corrigiu, era a memória do navegador
Peça com curl direto ao servidor: se está certo, é a CDN
Olhe x-nextjs-cache: HIT quer dizer página pronta
Procure use cache em volta do dado, inclusive nos componentes de cima
Consulte o banco: talvez o dado não tenha sido gravado
```

O penúltimo passo pega o caso mais traiçoeiro: a função está certa, e **o componente de fora** também tem `"use cache"`, com prazo maior.

## No desenvolvimento

Para ver no terminal cada `fetch` com seu endereço completo e se ele veio do cache:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  logging: { fetches: { fullUrl: true } },
};

export default nextConfig;
```

> [!nao] Não tire conclusões no next dev
>
> Ali as páginas são refeitas a cada pedido, e as ferramentas do navegador com “Disable cache” desligam até o cache do servidor. Teste com `next build && next start`.

## Erro comum: dois servidores, duas verdades

Você recarrega e o preço vai e volta: 62, 58, 62. São **duas cópias** da aplicação, cada uma com a sua memória, e só uma recebeu o aviso. Precisa de um [armazenamento comum](/conceitos/varias-instancias-do-nextjs).

> [!atencao] Nomes que você vai encontrar
>
> Artigos antigos falam em *Request Memoization*, *Data Cache*, *Full Route Cache* e *Router Cache*. São, na ordem, o `cache` do React, o cache de `fetch`, as páginas prontas e a memória do navegador. O mapa mudou de nome, e os lugares são quase os mesmos.
