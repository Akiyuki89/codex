> [!definicao]
>
> **`"use cache"`** é uma linha que você põe no começo de uma função. A primeira chamada faz o trabalho e **guarda** o resultado. As próximas recebem o que está guardado.

> [!analogia] A conta no canto do caderno
>
> Alguém pergunta quanto é 37 vezes 48. Você faz a conta, chega a 1.776 e **anota no canto do caderno**. Na próxima vez que perguntarem, você lê. Se perguntarem 37 vezes 49, a anotação não serve: é outra conta.

```animacao
conta-no-caderno-nextjs
```

## Numa função

```ts lib/dados.ts
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

export async function totalDoCardapio() {
  "use cache";
  cacheLife("hours");

  const pratos = await buscarPratos(); // um segundo
  return {
    soma: pratos.reduce((total, prato) => total + prato.preco, 0),
    calculadoEm: new Date().toISOString(),
  };
}
```

```tsx app/page.tsx
import { totalDoCardapio } from "@/lib/dados";

export default async function Page() {
  const { soma, calculadoEm } = await totalDoCardapio();
  return <p>{`Tudo por R$ ${soma}, calculado em ${calculadoEm}`}</p>;
}
```

```text
Tudo por R$ 128, calculado em 2026-12-27T17:15:05.256Z
Tudo por R$ 128, calculado em 2026-12-27T17:15:05.256Z
```

Duas visitas, o mesmo horário: a conta foi feita **no build**. Não há `<Suspense>`, porque não há espera.

## Num componente

O que se guarda é a **tela** já desenhada:

```tsx app/promocoes/page.tsx
import { cacheLife } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

async function Promocoes({ limite }: { limite: number }) {
  "use cache";
  cacheLife("minutes");
  const pratos = await buscarPratos();
  return (
    <ul>
      {pratos
        .filter((prato) => prato.preco <= limite)
        .map((prato) => (
          <li key={prato.id}>{prato.nome}</li>
        ))}
    </ul>
  );
}

export default function Page() {
  return <Promocoes limite={50} />;
}
```

## Num arquivo inteiro

Com a linha no topo, **todas** as funções exportadas passam a guardar, e precisam ser `async`:

```ts lib/consultas.ts
"use cache";

import { buscarPrato, buscarPratos } from "@/lib/cardapio";

export async function todos() {
  return buscarPratos();
}

export async function um(id: string) {
  return buscarPrato(id);
}
```

## O que entra e o que sai

| | Pode | Não pode |
| --- | --- | --- |
| Argumentos | Texto, número, lista, objeto simples, data | Objeto de classe, `URL` |
| Resultado | O mesmo, e também JSX | Função, conexão aberta |
| Lá dentro | Banco, `fetch`, `new Date()` | `cookies()`, `headers()`, `searchParams` |

Tentar ler um cookie lá dentro dá este erro:

```text
Error: Route "/ck": `cookies()` can't be read inside `"use cache"`. Read it outside
the cached function and pass what you need as an argument.
```

O motivo é segurança: o resultado da Ana ficaria guardado e seria entregue ao Rui. Leia [fora e passe como argumento](/conceitos/dados-da-requisicao-no-nextjs).

## Um buraco dentro do guardado

Um componente guardado pode receber `children` que **não** são guardados. Ele repassa sem olhar:

```tsx app/moldura/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Moldura({ children }: { children: React.ReactNode }) {
  "use cache";
  return (
    <section>
      <h2>Sua conta</h2>
      {children}
    </section>
  );
}

async function Nome() {
  return <p>{(await cookies()).get("nome")?.value ?? "visitante"}</p>;
}

export default function Page() {
  return (
    <Moldura>
      <Suspense fallback={<p>…</p>}>
        <Nome />
      </Suspense>
    </Moldura>
  );
}
```

## Erro comum: contar com a classe do erro

Um erro lançado dentro de `"use cache"` é copiado para fora, e perde a classe e os campos. `erro instanceof SemEstoque` dá sempre falso. Para falha **esperada**, devolva um objeto:

```ts lib/estoque.ts
export async function estoque(id: string) {
  "use cache";
  if (id === "9") return { ok: false as const, motivo: "sem-estoque" };
  return { ok: true as const, quantidade: 4 };
}
```

> [!nao] Usar fora de lugar
>
> `"use cache"` não vai em Client Component, e não pode ficar direto no corpo de um [Route Handler](/conceitos/route-handlers). Nesse caso, separe a busca numa função e chame-a.

> [!atencao] Quem chama primeiro, preenche
>
> Se duas páginas usam a mesma função guardada, a segunda aproveita o trabalho da primeira. Por isso é melhor guardar **a consulta**, num arquivo comum, do que guardar cada página.
