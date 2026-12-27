> [!definicao]
>
> **Prefetch** (“buscar antes”) é carregar parte da próxima página **antes do clique**. Quando a pessoa clica, o navegador já tem o que mostrar.

> [!analogia] O padeiro que conhece você
>
> Você entra na padaria e entra na fila. O padeiro vê e já separa os seus dois pães franceses. Quando chega a sua vez, é só pagar. Se você desistir, ele devolve os pães ao cesto: perdeu **um pouco** de trabalho, e a fila inteira andou mais rápido.

```animacao
padeiro-conhecido-nextjs
```

## Já vem ligado

Todo [`<Link>`](/conceitos/componente-link) faz isso sozinho quando aparece na tela.

```tsx app/page.tsx
import Link from "next/link";

export default function Page() {
  return (
    <ul>
      <li><Link href="/cardapio">Cardápio</Link></li>
      <li><Link href="/reserva" prefetch={true}>Reservar mesa</Link></li>
      <li><Link href="/termos" prefetch={false}>Termos de uso</Link></li>
    </ul>
  );
}
```

| Valor | O que busca antes |
| --- | --- |
| nada, ou `"auto"` | A **casca** da rota, uma vez para todos os links dela |
| `{true}` | A casca **e** o conteúdo daquele endereço que está em cache |
| `{false}` | Nada |

A diferença entre casca e conteúdo tem um artigo próprio: [Partial Prefetching](/conceitos/partial-prefetching).

> [!atencao] Teste em produção
>
> Em `next dev` não há prefetch. Para sentir a velocidade real, rode `npm run build` e `npm start`.

## Quando usar true

Cada `prefetch={true}` faz o servidor trabalhar por um clique que talvez não venha. Em uma lista de 50 pratos, seriam 50 pedidos.

> [!sim] Bom lugar
>
> O próximo passo óbvio: “Finalizar compra” no carrinho, “Próxima aula” no curso.

> [!nao] Mau lugar
>
> Todos os itens de uma lista, o rodapé, o menu com vinte seções.

## O meio-termo: só quando a pessoa mira

Passar o mouse ou encostar o dedo já é um bom sinal. Este link começa no padrão e sobe para `true` nessa hora:

```tsx components/link-esperto.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

export function LinkEsperto({ href, children }: { href: string; children: React.ReactNode }) {
  const [mirou, setMirou] = useState(false);

  return (
    <Link
      href={href}
      prefetch={mirou ? true : "auto"}
      onMouseEnter={() => setMirou(true)}
      onTouchStart={() => setMirou(true)}
    >
      {children}
    </Link>
  );
}
```

## Sem link na tela

Às vezes quem leva a pessoa adiante é um botão ou uma ação. Nesse caso, chame o prefetch pelo [`useRouter`](/conceitos/hooks-de-navegacao-no-nextjs):

```tsx components/botao-pagar.tsx
"use client";

import { useRouter } from "next/navigation";

export function BotaoPagar() {
  const router = useRouter();
  return (
    <button
      onPointerEnter={() => router.prefetch("/pagamento", { kind: "full" })}
      onClick={() => router.push("/pagamento")}
    >
      Pagar
    </button>
  );
}
```

Sem o `kind: "full"`, vem só a casca.

## Se ainda houver espera, avise

O `useLinkStatus` diz se o link clicado está carregando. Ele só funciona **dentro** de um `<Link>`:

```tsx components/link-com-aviso.tsx
"use client";

import Link, { useLinkStatus } from "next/link";

function Aviso() {
  const { pending } = useLinkStatus();
  return <span style={{ opacity: pending ? 1 : 0 }}> carregando…</span>;
}

export function LinkComAviso() {
  return (
    <Link href="/relatorio" prefetch={false}>
      Relatório
      <Aviso />
    </Link>
  );
}
```

O texto existe sempre e só muda de opacidade. Se ele aparecesse do nada, empurraria o resto do menu.

## Erro comum: efeito colateral no prefetch

O prefetch desenha a página de verdade no servidor. Se a página **grava** algo ao ser desenhada, como “visitas + 1”, o contador sobe sem ninguém visitar. Conte visitas no navegador, com um [efeito](/conceitos/efeitos-no-react), ou no clique.

> [!atencao] A ordem da fila
>
> O Next.js não busca tudo ao mesmo tempo. Links visíveis vão primeiro, os que estão sob o mouse passam à frente, e os que saíram da tela são abandonados. Por isso rolar uma lista longa não dispara centenas de pedidos de uma vez.
