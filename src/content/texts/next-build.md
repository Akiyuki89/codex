> [!definicao]
>
> O **`next build`** transforma o seu código na **versão de produção**: compila, confere os tipos e já desenha as páginas que puder. O **`next start`** liga o servidor com o resultado.

> [!analogia] A linha de montagem
>
> O carro não é feito quando o cliente chega à loja. Ele passa antes pela fábrica: corta, solda, pinta, testa. Um defeito **para a linha**, e ninguém recebe um carro sem freio. O `next build` é a fábrica, e a pasta `.next` é o pátio com os carros prontos.

```animacao
linha-de-montagem-nextjs
```

## O que acontece lá dentro

**Dentro do next build**

```fluxo
Lê as variáveis de ambiente e o next.config
Encontra as rotas na pasta app
Compila e junta o JavaScript e o CSS
Confere os tipos do TypeScript
Desenha as páginas e as cascas
Grava tudo na pasta .next
```

## Uma aplicação com um pouco de tudo

```tsx app/page.tsx
export default function Page() {
  return <h1>Restaurante</h1>;
}
```

```tsx app/pratos/[id]/page.tsx
import { Suspense } from "react";
import { buscarPrato, buscarPratos } from "@/lib/cardapio";

export async function generateStaticParams() {
  const pratos = await buscarPratos();
  return pratos.map((prato) => ({ id: prato.id }));
}

async function pratoGuardado(id: string) {
  "use cache";
  return buscarPrato(id);
}

async function Prato({ params }: { params: Promise<{ id: string }> }) {
  const prato = await pratoGuardado((await params).id);
  return <h1>{prato?.nome ?? "Não temos esse prato"}</h1>;
}

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Abrindo…</p>}>
      <Prato params={params} />
    </Suspense>
  );
}
```

```tsx app/sacola/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Itens() {
  return <p>{(await cookies()).get("itens")?.value ?? "0"} itens</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>…</p>}>
      <Itens />
    </Suspense>
  );
}
```

```ts app/api/saude/route.ts
import { connection } from "next/server";

export async function GET() {
  await connection();
  return Response.json({ ok: true });
}
```

```bash
npm run build
```

```text O fim da saída
Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/saude
├   /pratos/[id]
│ ├ ◐ /pratos/[id]
│ ├ ○ /pratos/1
│ ├ ○ /pratos/2
│ └ ○ /pratos/3
└ ◐ /sacola
```

## Leia a tabela

| Símbolo | Nome | O que o visitante recebe |
| --- | --- | --- |
| `○` | *Static* | A página inteira, pronta desde o build |
| `◐` | *Partial Prerender* | A [casca](/conceitos/partial-prerendering) pronta, e o resto no pedido |
| `ƒ` | *Dynamic* | Tudo feito no pedido |

Os pratos 1, 2 e 3 já nasceram prontos, porque estão no [`generateStaticParams`](/conceitos/generate-static-params). A linha `◐ /pratos/[id]` cuida dos que não estavam na lista.

> [!sim] Leia a tabela a cada mudança
>
> Uma página que era `○` e virou `ƒ` ficou mais lenta e mais cara. Quase sempre, alguém leu um cookie no lugar errado.

## A pasta .next

```arvore
.next/
├── server/  # páginas prontas e código do servidor
├── static/  # JavaScript, CSS e fontes do navegador
└── cache/   # guardado para o próximo build ser mais rápido
```

Ela é gerada: não edite e não envie ao Git. O `next dev` usa `.next/dev`, então os dois podem conviver.

## Quando o build falha

O erro mais comum é uma página que espera um dado **fora de um Suspense**. A mensagem dá as três saídas: mostrar um aviso, guardar em cache ou aceitar a espera. O artigo sobre [dados fora do Suspense](/conceitos/dados-fora-do-suspense) explica cada uma.

Se ela não disser a linha exata, peça mais detalhes, só para as rotas que interessam:

```bash
npx next build --debug-prerender --debug-build-paths="app/pratos/**"
```

> [!nao] Publicar esse build
>
> O `--debug-prerender` deixa o código do servidor sem compressão e com informações de depuração. Serve para investigar no seu computador.

## Erro comum: o banco desligado durante o build

O build **executa** as suas páginas. Se o cardápio vem do banco, o banco precisa responder naquele momento. Em um servidor de build sem acesso a ele, a página falha. As saídas: dar acesso, ou deixar aquele pedaço para o pedido, com `<Suspense>` e [`connection()`](/conceitos/connection-e-io).

> [!atencao] Variáveis congeladas
>
> Tudo que começa com `NEXT_PUBLIC_` é **copiado para dentro** do JavaScript no build. Trocar a variável no servidor depois não muda nada: é preciso construir de novo. As outras são lidas quando o código do servidor roda.
