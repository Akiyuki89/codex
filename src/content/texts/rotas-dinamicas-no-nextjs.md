> [!definicao]
>
> Uma **rota dinâmica** é uma pasta cujo nome, entre **colchetes**, marca um pedaço do endereço que **varia**. Com `app/pratos/[id]/page.tsx`, um só arquivo atende `/pratos/1`, `/pratos/2` e todos os outros.

> [!analogia] O formulário com um espaço em branco
>
> “Eu, ________, autorizo a visita.” O papel é um só. Cada pessoa preenche o espaço com o próprio nome. A pasta `[id]` é o espaço em branco, e o endereço digitado é o preenchimento.

```animacao
formulario-em-branco-nextjs
```

## Ler o valor

```tsx app/pratos/[id]/page.tsx
import { Suspense } from "react";
import { buscarPrato } from "@/lib/cardapio";

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Buscando o prato…</p>}>
      <Prato params={params} />
    </Suspense>
  );
}

async function Prato({ params }: Pick<PageProps<"/pratos/[id]">, "params">) {
  const { id } = await params;
  const prato = await buscarPrato(id);

  return <h1>{prato ? prato.nome : "Prato não encontrado"}</h1>;
}
```

```ts lib/cardapio.ts
const pratos = [
  { id: "1", nome: "Moqueca", preco: 62 },
  { id: "2", nome: "Feijoada", preco: 48 },
];

export async function buscarPrato(id: string) {
  await new Promise((pronto) => setTimeout(pronto, 1000)); // finge ser um banco
  return pratos.find((prato) => prato.id === id);
}
```

```bash
curl -s http://localhost:3000/pratos/2 | grep -o "<h1>[^<]*</h1>"
```

```text
<h1>Feijoada</h1>
```

O nome dentro dos colchetes é o nome da propriedade: `[id]` vira `params.id`, `[slug]` vira `params.slug`.

## Por que params é uma promessa

O Next.js começa a montar a página **antes** de saber qual prato foi pedido: o menu, o rodapé e o “Buscando o prato…” não dependem disso. O `await params` marca o ponto em que é preciso saber. Quanto mais fundo ele estiver, mais página fica pronta de antemão.

Por isso o `<Suspense>` no exemplo: ele diz o que mostrar enquanto o valor não chega. O assunto continua em [casca estática](/conceitos/partial-prerendering).

> [!nao] Ler direto, sem await
>
> `params.id` funcionava até a versão 14 e foi avisado como antigo na 15. Na 16, o valor é `undefined`. O TypeScript acusa o erro quando você usa o tipo `PageProps`. Com um tipo antigo escrito à mão, [ele passa calado](/conceitos/nextjs-15-para-16).

## No componente de cliente

Quem não pode ser `async` usa o hook `useParams`:

```tsx app/pratos/[id]/botao-pedir.tsx
"use client";

import { useParams } from "next/navigation";

export function BotaoPedir() {
  const { id } = useParams<{ id: string }>();

  return <button>Pedir o prato {id}</button>;
}
```

## Vários níveis de uma vez

| Pasta | Endereço | `params` |
| --- | --- | --- |
| `[id]` | `/pratos/7` | `{ id: "7" }` |
| `[...caminho]` | `/ajuda/conta/senha` | `{ caminho: ["conta", "senha"] }` |
| `[[...caminho]]` | `/ajuda` | `{}` |
| `[[...caminho]]` | `/ajuda/conta` | `{ caminho: ["conta"] }` |

- **Três pontos** pegam um nível **ou mais**. É a forma *catch-all*, “pega tudo”.
- **Colchetes duplos** aceitam também **nenhum**.

## Quem ganha quando dois servem

Com `app/pratos/novo/page.tsx` e `app/pratos/[id]/page.tsx`, o endereço `/pratos/novo` abre o primeiro. O nome **exato** sempre vence o espaço em branco.

## O valor chega sempre como texto

Mesmo em `/pratos/2`, o `id` é a string `"2"`. E o visitante escreve o que quiser: `/pratos/abc`, `/pratos/-1`. Converta, confira e, se não existir, chame [`notFound()`](/conceitos/pagina-nao-encontrada-no-nextjs):

```ts
const numero = Number(id);
if (!Number.isInteger(numero)) notFound();
```

> [!atencao] Páginas prontas de antemão
>
> Se você conhece os pratos mais pedidos, o Next.js pode deixar essas páginas prontas no build. É o papel do [`generateStaticParams`](/conceitos/generate-static-params).
