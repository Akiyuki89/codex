> [!definicao]
>
> **`io()`** é um aviso que você escreve no código: “**daqui para baixo, só com um pedido de verdade**”. O que vem depois dele não entra na página pronta do build.

> [!analogia] A foto do relógio
>
> Você pendura na parede a **foto** de um relógio marcando 14:32. Ela está certa por um minuto, e errada o resto da vida. Uma página pronta com `new Date()` dentro é essa foto. `io()` diz: aqui eu quero **o relógio**, não a foto dele.

```animacao
foto-do-relogio-nextjs
```

## O build não deixa passar

```tsx app/quebrada/page.tsx
export default function Page() {
  return <p>Agora são {new Date().toLocaleTimeString("pt-BR")}</p>;
}
```

```text
Error: Route "/quebrada": Next.js encountered the unstable value `new Date()` while prerendering.

This value can change between renders, so it must be either prerendered or computed later.

Ways to fix this:
  - [dynamic] Render at request time by calling `await io()` before this read inside a
    parent `<Suspense>` boundary
  - [cache] Prerender and cache the value with `"use cache"`
  - [client] Move the read into a Client Component and wrap it in a parent `<Suspense>` boundary
```

Antes do Cache Components isso compilava, e a hora do deploy aparecia para todos por semanas. O erro obriga você a escolher.

## Opção 1: calcular a cada visita

```tsx app/page.tsx
import { Suspense } from "react";
import { io } from "next/cache";

async function Agora() {
  await io();
  return <p>{`Agora: ${new Date().toISOString()}`}</p>;
}

async function Conferido() {
  "use cache";
  return <p>{`Conferido: ${new Date().toISOString()}`}</p>;
}

export default function Page() {
  return (
    <main>
      <Suspense fallback={<p>Vendo a hora…</p>}>
        <Agora />
      </Suspense>
      <Conferido />
    </main>
  );
}
```

Duas visitas, com dois segundos de intervalo:

```text
Agora: 2026-12-27T16:40:46.641Z
Conferido: 2026-12-27T16:40:46.137Z

Agora: 2026-12-27T16:40:48.687Z
Conferido: 2026-12-27T16:40:46.137Z
```

“Agora” andou. “Conferido” ficou parado, porque está [em cache](/conceitos/use-cache). Os dois estão certos: cada um diz uma coisa.

## Opção 2: guardar de propósito

Para “preços conferidos em 27/12”, um valor compartilhado é o que você quer. Use `"use cache"`, como em `Conferido`.

## Opção 3: usar a hora da pessoa

O servidor não sabe o fuso de quem visita. Se a hora é **dela**, calcule [no navegador](/conceitos/erros-de-hidratacao). Num Client Component, a mesma função se usa com `use`:

```tsx app/ui/cronometro.tsx
"use client";

import { use } from "react";
import { io } from "next/cache";

export function Sorteio() {
  use(io());
  const numero = Math.floor(Math.random() * 100);
  return <p suppressHydrationWarning>Seu número: {numero}</p>;
}
```

## Quando o aviso é desnecessário

Se antes já houve um `fetch` ou uma consulta ao banco **sem cache**, o Next.js já parou ali. O que vem depois é da visita. `io()` só faz falta antes de leituras **instantâneas**:

| Leitura | Precisa de `io()`? |
| --- | --- |
| `new Date()`, `Date.now()` | Sim |
| `Math.random()`, `crypto.randomUUID()` | Sim |
| Banco síncrono, como `node:sqlite` | Sim |
| `await fetch(...)` sem cache | Não |
| Medir duração com `performance.now()` | Não |

## E a connection()?

`connection()`, de `next/server`, é a irmã mais velha e faz quase o mesmo. A diferença aparece dentro de funções com cache:

| | `io()` | `connection()` |
| --- | --- | --- |
| Dentro de `"use cache"` | Não faz nada, e segue | Dá erro |
| Uso | O padrão | Só para esperar um visitante real |

## Erro comum: depois do cookie

Você lê `cookies()` e, em seguida, `new Date()`. Parece seguro, já que cookie é do pedido. Só que, com a [preparação de links](/conceitos/partial-prefetching), o cookie pode ser lido **antes do clique**. Ponha `await io()` antes da hora também.

> [!atencao] Sorteio que não muda
>
> “Prato do dia” sorteado deve ser **igual** para todos hoje. Isso é cache, com validade de um dia, e não `io()`. Pergunte sempre: duas pessoas, ao mesmo tempo, devem ver o mesmo?
