> [!definicao]
>
> O **TypeScript** confere se os dados têm o formato certo. O **ESLint** aponta hábitos ruins. O **atalho de importação** (*import alias*) encurta o caminho entre os arquivos. Os três já vêm no projeto novo.

> [!analogia] O corretor do celular
>
> Enquanto você digita, ele sublinha a palavra errada **antes** de a mensagem sair. O TypeScript é o corretor ortográfico: a palavra existe ou não existe. O ESLint é o de estilo: “essa frase está estranha”. Ambos falam com você, e não com quem recebe.

```animacao
corretor-antes-do-envio-nextjs
```

## O atalho com arroba

Sem atalho, o caminho é contado em degraus, e quebra quando você muda o arquivo de pasta:

```text
import { buscarPratos } from "../../../lib/cardapio";
```

Com `@/`, ele sempre parte da raiz:

```tsx app/page.tsx
import { formatarPreco } from "@/lib/formatar-preco";

export default function Page() {
  return <p>Moqueca: {formatarPreco(62)}</p>;
}
```

```ts lib/formatar-preco.ts
export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
```

Quem ensina o atalho é a linha `"paths": { "@/*": ["./*"] }` do `tsconfig.json`.

## Tipos que conhecem as suas rotas

O Next.js lê a pasta `app/` e gera tipos prontos. Não precisa importar:

```tsx app/pratos/[id]/page.tsx
import { Suspense } from "react";

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Procurando o prato…</p>}>
      {params.then(({ id }) => (
        <h1>Prato número {id}</h1>
      ))}
    </Suspense>
  );
}
```

| Tipo | Use em |
| --- | --- |
| `PageProps<"/rota">` | `page.tsx` |
| `LayoutProps<"/rota">` | `layout.tsx` |
| `RouteContext<"/rota">` | `route.ts` |

Escreva `/prato/[id]` por engano, e o editor reclama: essa rota não existe. O que é o `[id]` está em [Rotas dinâmicas](/conceitos/rotas-dinamicas-no-nextjs).

Os tipos nascem com `next dev` e `next build`. Para gerá-los sem ligar nada, use:

```bash
npx next typegen
```

## Links conferidos

Ligue `typedRoutes`, e um link para uma página que não existe vira erro no editor:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
};

export default nextConfig;
```

Com um `<Link href="/pratoss/1">` no código, o resultado é este:

```text
app/page.tsx(4,16): error TS2322: Type '"/pratoss/1"' is not assignable
to type 'UrlObject | RouteImpl<"/pratoss/1">'.
```

## O ESLint mudou de lugar

O comando `next lint` foi removido na versão 16, e o `next build` parou de rodar o ESLint. Agora ele é um programa à parte:

```bash
npm run lint
```

As regras do Next.js estão em `eslint.config.mjs`. Elas pegam, por exemplo, um `<a>` onde deveria haver um [`<Link>`](/conceitos/componente-link).

> [!sim] Os três na esteira
>
> No robô que confere cada envio, como o [GitHub Actions](/conceitos/o-que-e-github-actions), rode `npm run lint`, `npx next typegen` e `npx tsc --noEmit` antes do `build`. O erro aparece em segundos.

> [!nao] ignoreBuildErrors
>
> Existe uma opção que faz o build passar mesmo com erros de tipo. Ela desliga o corretor e envia a mensagem com os erros dentro.

> [!atencao] O plugin do editor
>
> No VS Code, abra a paleta de comandos e escolha “TypeScript: Select TypeScript Version” e depois “Use Workspace Version”. O editor passa a avisar também de erros próprios do Next.js, como usar `useState` sem `"use client"`.
