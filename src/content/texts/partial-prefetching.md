> [!definicao]
>
> Com o **Partial Prefetching** (“busca antecipada parcial”), o Next.js baixa **uma casca por rota**, a *App Shell*, e a usa em todos os links dela. O que muda de um endereço para outro chega depois.

> [!analogia] O palco do festival
>
> Tocam dez bandas na mesma noite. Ninguém desmonta o palco entre elas: som, luz e telão **já estão lá**. Cada banda traz só os seus instrumentos. O palco é a casca. A banda é o conteúdo do endereço que você clicou.

```animacao
palco-do-festival-nextjs
```

Projetos novos já nascem com a opção ligada. Nos antigos, ligue junto com o [Cache Components](/conceitos/cache-components):

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
```

## As três etapas

**De um link até a página completa**

```fluxo
O link aparece na tela: chega a casca da rota
O link tem prefetch true: chega o que está em cache daquele endereço
A pessoa clica: chega o resto
```

Tudo o que lê `params` ou `searchParams` depende do endereço. Por isso fica **fora** da casca, dentro de um `<Suspense>`. Já `cookies()` pode entrar: a pessoa é a mesma em todos os links.

## Escolha a etapa de cada pedaço

Às vezes um pedaço caberia na casca, mas é caro de preparar para quem talvez nem clique. Duas funções seguram esse trabalho:

| Escreva no começo do componente | O trabalho começa |
| --- | --- |
| nada | Já na casca, se não depende do endereço |
| `await prefetch()` | No prefetch do link com `true`, ou no clique |
| `await navigation()` | Só no clique |

```tsx app/pratos/[id]/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { cacheLife, navigation, prefetch } from "next/cache";
import { buscarPrato } from "@/lib/cardapio";

async function pratoGuardado(id: string) {
  "use cache";
  cacheLife("hours");
  return buscarPrato(id);
}

async function Prato({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // depende do endereço
  const prato = await pratoGuardado(id);
  return <h1>{prato?.nome}</h1>;
}

async function Saudacao() {
  const nome = (await cookies()).get("nome")?.value ?? "visitante";
  return <p>{`Olá, ${nome}`}</p>; // igual em todos os links: casca
}

async function Sugestoes() {
  await cookies();
  await prefetch(); // caro: fora da casca
  return <p>Sugestões para você</p>;
}

async function Comentarios() {
  await cookies();
  await navigation(); // só depois do clique
  return <p>Comentários</p>;
}

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <main>
      <Suspense fallback={<p>Prato…</p>}><Prato params={params} /></Suspense>
      <Suspense fallback={<p>Oi…</p>}><Saudacao /></Suspense>
      <Suspense fallback={<p>Pensando…</p>}><Sugestoes /></Suspense>
      <Suspense fallback={<p>Conversa…</p>}><Comentarios /></Suspense>
    </main>
  );
}
```

## Veja cada etapa

O navegador avisa a etapa em um cabeçalho interno. Vamos imitá-lo, só para espiar o que vem em cada uma:

```bash
for etapa in 3 2 4; do
  echo "etapa $etapa:"
  curl -sL -b "nome=Ana" -H "RSC: 1" -H "Next-Router-Prefetch: $etapa" \
    http://localhost:3000/pratos/2 |
    grep -aoE 'Feijoada|Olá, Ana|Sugestões para você|Comentários' | sort -u
done
```

```text 3 = casca, 2 = prefetch do link, 4 = clique
etapa 3:
Olá, Ana
etapa 2:
Feijoada
Olá, Ana
Sugestões para você
etapa 4:
Comentários
Feijoada
Olá, Ana
Sugestões para você
```

A casca já traz a saudação da Ana. O prefetch do link acrescenta o prato e as sugestões. O clique acrescenta os comentários.

> [!atencao] Cabeçalho interno
>
> `Next-Router-Prefetch` não é uma API pública: os números podem mudar em outra versão. Use para aprender, e nunca no seu código.

## Ligar aos poucos

Em um projeto grande, comece por uma rota, sem mexer na configuração geral:

```tsx app/pratos/layout.tsx
export const prefetch = "partial";

export default function Layout({ children }: LayoutProps<"/pratos">) {
  return <section>{children}</section>;
}
```

## Erro comum: a casca vazia

Se a página faz `await params` logo na primeira linha, **tudo** depende do endereço. A casca fica só com o “carregando”. Desça a leitura para o componente que usa o valor, como o `Prato` do exemplo.

> [!atencao] A casca pode ser pessoal
>
> Se um pedaço lê `cookies()`, a casca é feita por pessoa, e não uma vez para o site. Ela ainda serve para todos os links daquela rota. Quer uma casca igual para todo mundo, servida como arquivo? Exija isso com `ensureStatic`, mostrado em [estratégias de renderização](/conceitos/estrategias-de-renderizacao).
