> [!definicao]
>
> Migrar é ligar `cacheComponents: true` e trocar as opções **da página** por marcas **nos pedaços**. Dá para fazer aos poucos, com o site no ar.

> [!analogia] Mudar de casa cômodo por cômodo
>
> Ninguém precisa levar tudo no mesmo dia. Você muda a cozinha, cola um papel “**ainda não**” na porta dos outros quartos e continua morando. Cada fim de semana, um papel sai. A mudança só dá errado quando se esquece algum papel na porta para sempre.

```animacao
mudar-de-casa-nextjs
```

## Passo 1: ligue e olhe

```ts next.config.ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};
```

Rode `npx next build`. As páginas com opções antigas aparecem em erro. Não se assuste com a quantidade, porque os consertos se repetem.

## Passo 2: traduza as opções

| Antes | Depois |
| --- | --- |
| `export const dynamic = "force-dynamic"` | Apague. Já é o comportamento |
| `export const dynamic = "force-static"` | `"use cache"` com `cacheLife("max")` |
| `export const revalidate = 3600` | `"use cache"` com `cacheLife("hours")` |
| `export const revalidate = 0` | Apague |
| `export const fetchCache = ...` | Apague, e guarde no ponto da busca |
| `export const dynamicParams = false` | `notFound()` no componente |
| `unstable_noStore()` | Apague |
| `unstable_cache(...)` | Continua funcionando. Troque quando puder |
| `revalidateTag("x")` | `revalidateTag("x", "max")`, ou `updateTag("x")` |

Um exemplo completo. Antes:

```tsx app/antes/page.tsx
export const revalidate = 3600;

export default async function Page() {
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}
```

Depois:

```tsx app/page.tsx
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  "use cache";
  cacheLife("hours");
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}
```

## Passo 3: adie o que não cabe hoje

Uma página que lê cookies no topo pode ficar para depois:

```tsx app/painel/page.tsx
import { cookies } from "next/headers";

export const instant = false; // TODO: dividir com Suspense

export default async function Page() {
  const nome = (await cookies()).get("nome")?.value ?? "visitante";
  return <h1>{`Painel de ${nome}`}</h1>;
}
```

Num projeto grande, uma ferramenta escreve essa linha em todos os arquivos de uma vez:

```bash
npx @next/codemod@16.5.3 cache-components-instant-false ./app
```

```text
All done.
Results:
0 errors
0 unmodified
0 skipped
3 ok
```

Cada `page`, `layout` e `default` ganhou a linha, com um comentário lembrando de tirá-la. O site volta a compilar com o modelo novo ligado, e você ganhou tempo para tratar uma página por vez.

## Passo 4: conserte hora e sorteio

`instant = false` não perdoa `new Date()`, `Math.random()` e `crypto.randomUUID()` lidos no desenho da página. Decida entre guardar e [`await io()`](/conceitos/connection-e-io).

## Passo 5: tire um papel por vez

**Para cada página**

```fluxo
Apague instant = false
Rode o build e leia o erro
O dado serve a todos? Use cache
É da pessoa? Desça a leitura e embrulhe em Suspense
Confira a tela e passe à próxima
```

Comece pelas páginas **mais visitadas**, que é onde o ganho aparece.

> [!sim] Um commit por página
>
> Se algo ficar estranho no ar, você desfaz uma página, e não a migração.

## O que mais muda junto

- [`generateStaticParams`](/conceitos/generate-static-params) não pode devolver lista vazia.
- Páginas visitadas ficam [escondidas em vez de destruídas](/conceitos/activity-no-nextjs). Confira menus e janelas que contavam com a limpeza.
- `runtime = "edge"` não combina com o modelo. Remova.

## Erro comum: embrulhar o layout raiz

Um `<Suspense>` em volta de tudo cala o build de uma vez, e troca cada página por uma tela vazia durante a espera. Você ligou o modelo novo e ficou **pior** que antes. Prefira `instant = false`, que ao menos diz a verdade.

> [!atencao] Procure os esquecidos
>
> `grep -rn "instant = false" app` lista os papéis que ainda estão nas portas. Combine uma data com o time, ou eles viram mobília.
