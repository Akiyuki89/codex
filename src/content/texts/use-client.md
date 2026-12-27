> [!definicao]
>
> A linha **`"use client"`**, no topo de um arquivo, diz ao Next.js: “**a partir daqui**, este código também vai para o navegador”. É ela que libera clique, estado e efeitos.

> [!analogia] A placa no portão da obra
>
> No portão está escrito: “**a partir daqui, capacete obrigatório**”. Ninguém repete a placa em cada sala. Quem passou pelo portão já está dentro da regra. `"use client"` é essa placa: você a põe na entrada, e tudo que é importado dali para dentro usa capacete.

```animacao
placa-da-obra-nextjs
```

## Um botão que responde

```tsx app/ui/curtir.tsx
"use client";

import { useState } from "react";

export function Curtir({ inicial }: { inicial: number }) {
  const [curtidas, setCurtidas] = useState(inicial);

  return <button onClick={() => setCurtidas(curtidas + 1)}>Curtir ({curtidas})</button>;
}
```

A página continua no servidor e usa o botão como qualquer outro componente:

```tsx app/page.tsx
import { Curtir } from "./ui/curtir";

export default function Page() {
  return (
    <article>
      <h1>Moqueca</h1>
      <p>Peixe, dendê e leite de coco.</p>
      <Curtir inicial={12} />
    </article>
  );
}
```

O primeiro número já vem no HTML, antes de qualquer JavaScript:

```bash
curl -s http://localhost:3000 | grep -o "<button>.*</button>"
```

```text
<button>Curtir (<!-- -->12<!-- -->)</button>
```

Isso surpreende muita gente. **Client Component também roda no servidor**, uma vez, para montar esse HTML. No navegador ele roda de novo e ganha vida. É a [hidratação](/conceitos/rsc-payload-e-hidratacao).

## A fronteira vale para os imports

Se `curtir.tsx` importa `icone.tsx`, o ícone vira cliente também, **sem** precisar da linha. Por isso a posição da placa importa tanto:

| Onde está `"use client"` | O que vai para o navegador |
| --- | --- |
| Na página inteira | Tudo que a página importa |
| Só no botão | Só o botão |

> [!sim] Empurre para a ponta
>
> Precisa de um clique no cabeçalho? Separe o botão num arquivo próprio e ponha a linha **nele**. O resto do cabeçalho segue no servidor.

> [!nao] Pôr em tudo “para não dar erro”
>
> Funciona, e joga fora a vantagem do Server Component: a página volta a baixar o código de cada texto parado.

## Servidor dentro de cliente: use children

Um Client Component **não pode importar** um Server Component e mantê-lo no servidor. O que passa pelo portão põe capacete. Mas ele pode **receber pronto**:

```tsx app/ui/gaveta.tsx
"use client";

import { useState } from "react";

export function Gaveta({ children }: { children: React.ReactNode }) {
  const [aberta, setAberta] = useState(false);

  return (
    <section>
      <button onClick={() => setAberta(!aberta)}>Ver ingredientes</button>
      {aberta && children}
    </section>
  );
}
```

```tsx app/moqueca/page.tsx
import { Suspense } from "react";
import { buscarPrato } from "@/lib/cardapio";
import { Gaveta } from "../ui/gaveta";

async function Ingredientes() {
  const prato = await buscarPrato("1"); // roda no servidor
  return <p>Ingredientes de {prato?.nome}: peixe, dendê, coentro.</p>;
}

export default function Page() {
  return (
    <Gaveta>
      <Suspense fallback={<p>Buscando…</p>}>
        <Ingredientes />
      </Suspense>
    </Gaveta>
  );
}
```

Quem importa `Ingredientes` é a **página**, que é servidor. A gaveta só decide **quando** mostrar o que recebeu, sem saber o que há dentro.

## Biblioteca que não tem a linha

Alguns pacotes usam `useState` e esqueceram o `"use client"`. Usados direto num Server Component, quebram. Crie um arquivo seu com duas linhas e importe dele:

```tsx app/ui/carrossel.tsx
"use client";

export { Carrossel } from "algum-carrossel";
```

## Erro comum: a linha no lugar errado

`"use client"` precisa ser a **primeira** coisa do arquivo. Depois de um `import`, o build recusa:

```text
./app/ui/curtir.tsx:2:1
Error: The "use client" directive must be placed before other expressions.
Move it to the top of the file to resolve this issue.
```

> [!atencao] Cliente não quer dizer “sem servidor”
>
> Como o componente roda também no servidor, `localStorage` ou `window` no corpo dele dá erro ali. Leia essas coisas dentro de um clique, de um efeito, ou marque o componente como [só do navegador](/conceitos/erros-de-hidratacao).
