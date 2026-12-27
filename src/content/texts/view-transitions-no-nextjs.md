> [!definicao]
>
> Uma **View Transition** é uma animação feita pelo navegador entre o “antes” e o “depois” da tela. No Next.js, ela funciona na **troca de página**, com o componente [`<ViewTransition>`](/conceitos/view-transition) do React.

> [!analogia] A câmera da novela
>
> A personagem sai da sala e entra na cozinha. Se a cena corta seco, você leva um instante para entender onde ela está. Quando a câmera **acompanha** a personagem pela porta, não há dúvida. O elemento que viaja entre as páginas faz esse papel.

```animacao
camera-da-novela-nextjs
```

## A foto que viaja

Dê o **mesmo `name`** à foto nas duas páginas. Na lista:

```tsx app/pratos/page.tsx
import Link from "next/link";
import { ViewTransition } from "react";
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  "use cache";
  cacheLife("hours");
  const pratos = await buscarPratos();

  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>
          <Link href={`/pratos/${prato.id}`} transitionTypes={["avancar"]}>
            <ViewTransition name={`foto-${prato.id}`}>
              <img src="/prato.svg" alt={prato.nome} width={80} height={60} />
            </ViewTransition>
          </Link>
        </li>
      ))}
    </ul>
  );
}
```

E na página do prato:

```tsx app/pratos/[id]/page.tsx
import Link from "next/link";
import { ViewTransition } from "react";
import { buscarPrato, buscarPratos } from "@/lib/cardapio";

export async function generateStaticParams() {
  const pratos = await buscarPratos();
  return pratos.map((prato) => ({ id: prato.id }));
}

export default async function Page({ params }: PageProps<"/pratos/[id]">) {
  "use cache";
  const { id } = await params;
  const prato = await buscarPrato(id);

  return (
    <main>
      <Link href="/pratos" transitionTypes={["voltar"]}>Voltar ao cardápio</Link>
      <ViewTransition name={`foto-${id}`}>
        <img src="/prato.svg" alt={prato?.nome ?? ""} width={640} height={480} />
      </ViewTransition>
      <ViewTransition
        enter={{ avancar: "entra", default: "none" }}
        exit={{ voltar: "sai", default: "none" }}
        default="none"
      >
        <h1>{prato?.nome}</h1>
      </ViewTransition>
    </main>
  );
}
```

Ao clicar, a foto pequena cresce e vai até o lugar da grande.

## O sentido do movimento

O `transitionTypes` do `<Link>` põe uma etiqueta na navegação. O `<ViewTransition>` escolhe a classe conforme a etiqueta, e o CSS define o movimento:

```css app/globals.css
::view-transition-new(.entra) {
  animation: 300ms ease-out both chegar;
}

::view-transition-old(.sai) {
  animation: 200ms ease-in both chegar reverse;
}

@keyframes chegar {
  from {
    opacity: 0;
    translate: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
```

O bloco final atende quem pediu **menos movimento** no sistema. Para algumas pessoas, animação grande causa enjoo.

## Quando a foto não viaja

| Sintoma | Causa |
| --- | --- |
| A foto só aparece | O destino ainda não tinha chegado. Adiante com [prefetch](/conceitos/prefetching-no-nextjs) |
| Erro de nome repetido | Dois elementos **na mesma tela** com o mesmo `name` |
| O botão Voltar não anima | É assim mesmo: o histórico pula a animação. Só links animam |
| Nada anima no layout | O layout não sai nem entra. Ponha o `<ViewTransition>` na página |

> [!sim] Curta e com motivo
>
> Entre 150 e 400 milissegundos basta. Anime o que ajuda a entender para onde a pessoa foi, e deixe o resto quieto.

> [!atencao] Cliques durante a animação
>
> Enquanto a animação roda, uma camada invisível cobre a tela e engole os cliques. A regra `::view-transition { pointer-events: none; }` devolve os cliques à página.
