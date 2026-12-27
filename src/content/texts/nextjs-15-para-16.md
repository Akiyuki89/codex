> [!definicao]
>
> O **Next.js 16** tirou de vez coisas que o 15 só avisava que iam sair. A maior parte da mudança é mecânica, e os [codemods](/conceitos/codemods-do-nextjs) fazem. Este artigo mostra o que sobra para você conferir.

> [!analogia] A tomada de três pinos
>
> Quando o Brasil trocou o padrão das tomadas, o adaptador salvou todo mundo por um tempo. O Next.js 15 era o **adaptador**: aceitava o plugue antigo e reclamava. No 16 o adaptador foi embora. Ou você troca o plugue, ou o aparelho não liga.

```animacao
tomada-de-tres-pinos-nextjs
```

## Antes de começar

- Node.js 20.9 ou mais novo.
- TypeScript 5.1 ou mais novo.
- Tudo guardado no git.

```bash
npx @next/codemod@latest upgrade latest
npx @next/codemod@latest next-async-request-api .
```

## O que para de funcionar

| No 15 | No 16 |
| --- | --- |
| `params.id` direto | `(await params).id`, e o mesmo para `searchParams` |
| `cookies().get("x")` | `(await cookies()).get("x")`, e o mesmo para `headers()` |
| `revalidateTag("pratos")` | `revalidateTag("pratos", "max")` |
| `next lint` | `eslint .`, num comando à parte |
| `serverRuntimeConfig` | [variáveis de ambiente](/conceitos/variaveis-de-ambiente-no-nextjs) |
| vaga paralela sem `default.tsx` | toda vaga precisa de um [default.tsx](/conceitos/rotas-paralelas) |
| páginas AMP | removidas |

O TypeScript acha boa parte sozinho. Rodamos a conferência de tipos num projeto escrito para o 14:

```text
app/acoes.ts(3,34): error TS2554: Expected 2 arguments, but got 1.
app/page.tsx(3,26): error TS2339: Property 'get' does not exist on type 'Promise<ReadonlyRequestCookies>'.
```

O primeiro é o `revalidateTag` sem o segundo argumento. O segundo é o `cookies()` sem `await`.

## O erro que passa pelo build

Este é o mais traiçoeiro. O tipo foi escrito à mão, do jeito antigo:

```tsx app/pratos/[id]/page.tsx
export default function Page({ params }: { params: { id: string } }) {
  return <p>Prato {params.id}.</p>;
}
```

O TypeScript confia no que você escreveu, e o `next build` termina sem reclamar. No ar, a página abre com o número **vazio**: "Prato ." A bronca só aparece no `next dev`:

```text
Error: Route "/pratos/[id]" used `params.id`. `params` is a Promise and must be unwrapped with `await` or `React.use()` before accessing its properties.
```

O conserto é usar o tipo pronto `PageProps`, que já sabe que `params` é uma promessa. Com ele, o erro volta a aparecer no build:

```tsx app/pratos/[id]/page.tsx
import { Suspense } from "react";

async function Numero({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <p>Prato {id}.</p>;
}

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Abrindo…</p>}>
      <Numero params={params} />
    </Suspense>
  );
}
```

> [!sim] Procure tipos escritos à mão
>
> Busque por `params: {` e `searchParams: {` no projeto. Cada resultado sem `Promise` em volta é um desses erros esperando.

## O que só avisa

O `middleware.ts` ainda roda, com um aviso no terminal:

```text
⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.
```

Renomeie o arquivo e a função para `proxy`. Uma diferença importa: o [proxy](/conceitos/proxy-no-nextjs) roda sempre em Node.js. Se o seu middleware depende do runtime *edge*, mantenha o nome antigo por enquanto.

## O que muda calado

Nada disso dá erro, então confira no navegador:

| Assunto | Antes | Agora |
| --- | --- | --- |
| Qualidade de imagem | qualquer número | só `75`, até você listar outras em `images.qualities` |
| Tempo da imagem no cache | 60 segundos | 4 horas |
| Imagem local com `?v=1` no endereço | aceita | exige `images.localPatterns` |
| `scroll-behavior: smooth` no CSS | desligado ao trocar de página | respeitado; volte ao antigo com `data-scroll-behavior="smooth"` no `<html>` |
| Lint | rodava junto no `next build` | só roda se você chamar |

A última linha pega muita equipe. Se o seu CI contava com o build para barrar erro de lint, acrescente um passo `npx eslint .`.

## A ordem que dá menos dor

**Do 15 ao 16**

```fluxo
Suba a versão e rode os codemods
Conserte o que o TypeScript apontar
Decida entre Turbopack e webpack
Abra as rotas no next dev e leia o terminal
Publique
Só depois ligue o Cache Components
```

> [!nao] Ligar o Cache Components no mesmo dia
>
> Ele muda o jeito de pensar o cache e aponta erros próprios. Misturado com a troca de versão, você não sabe qual das duas quebrou a página. Veja [como adotar aos poucos](/conceitos/cache-components).

> [!atencao] E o seu projeto antigo de verdade?
>
> Vindo do 13 ou do 14, suba um número grande por vez: 14, 15, 16. Cada degrau tem os próprios codemods, e o 15 mostra avisos que ajudam a achar o que vai quebrar no 16.
