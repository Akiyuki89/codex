> [!definicao]
>
> **Cache** é guardar um resultado para não refazer o trabalho. **Cache Components** é o modelo do Next.js 16 em que **você** diz o que guardar. O que não foi marcado é feito na hora.

> [!analogia] Suco na hora e suco na jarra
>
> Numa casa de sucos, tudo é espremido **na hora**. É fresco, e você espera. O dono percebe que todo mundo pede laranja, espreme uma **jarra** pela manhã e põe um bilhete nela. Laranja sai na hora; o resto, espremido. Repare na regra: o que não tem jarra, faz-se fresco. Ninguém guarda suco escondido.

```animacao
suco-na-jarra-nextjs
```

## Ligar

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
```

Projeto criado agora já traz as duas linhas. Num projeto antigo, veja antes como [migrar](/conceitos/migrar-para-cache-components).

## Três destinos para cada pedaço

Com o modelo ligado, cada componente cai em **um** de três casos:

| Pedaço | O que você escreve | Quando é feito |
| --- | --- | --- |
| Texto e layout | Nada | No build |
| Dado que serve a todos | `"use cache"` | Uma vez, e refeito quando vence |
| Dado da pessoa ou de agora | `<Suspense>` em volta | A cada visita |

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

async function Cardapio() {
  "use cache"; // a jarra
  cacheLife("hours");
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos hoje</p>;
}

async function Mesa() {
  const mesa = (await cookies()).get("mesa")?.value; // na hora
  return <p>{mesa ? `Mesa ${mesa}` : "Escolha uma mesa"}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Restaurante</h1>
      <Cardapio />
      <Suspense fallback={<p>Vendo sua mesa…</p>}>
        <Mesa />
      </Suspense>
    </main>
  );
}
```

E se você esquecer? Um dado lento, sem cache e sem `<Suspense>`, gera [um erro no build](/conceitos/dados-fora-do-suspense). O Next.js não escolhe por você em silêncio.

## O que muda em relação aos tutoriais

| Você leu | Hoje |
| --- | --- |
| “O fetch é guardado automaticamente” | Não é, desde a versão 15 |
| `export const revalidate = 60` | [`cacheLife`](/conceitos/cache-life) dentro da função |
| `export const dynamic = "force-dynamic"` | Nada: já é na hora |
| `experimental.ppr` | É o comportamento padrão |
| `unstable_cache(...)` | `"use cache"` |

## O caminho deste módulo

**Leia nesta ordem**

```fluxo
use cache: guardar
Chaves: quando duas chamadas são a mesma
cacheLife: por quanto tempo
cacheTag e updateTag: trocar antes do prazo
Camadas: onde cada coisa fica guardada
```

## Uma diferença que se sente na navegação

Com o modelo ligado, a página de onde você saiu fica **escondida**, em vez de destruída. Ao voltar, o campo preenchido continua lá. O artigo sobre [Activity](/conceitos/activity-no-nextjs) explica o que isso muda.

## Erro comum: guardar tudo

Cache esconde consulta lenta e cria um problema novo: dado velho. Se a consulta leva 5 milésimos, não a guarde. Comece sem cache, meça, e ponha a jarra onde há fila.

> [!atencao] Desenvolvimento engana
>
> No `next dev`, com a opção “Disable cache” marcada nas ferramentas do navegador, o Next.js **também** ignora o cache do servidor. Se `"use cache"` parece não funcionar, desmarque-a antes de procurar defeito no código.
