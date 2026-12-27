> [!definicao]
>
> No **Partial Prerendering** (PPR, “pré-desenho parcial”), o build prepara a **casca** da página, com buracos marcados. No pedido, a casca sai na hora e o servidor preenche só os buracos.

> [!analogia] O painel de fotos com o buraco do rosto
>
> No parque, há um painel pintado: praia, coqueiro, corpo de sereia. No lugar do rosto, **um buraco**. A pintura foi feita uma vez e serve para todos. Você chega, põe o rosto, e a foto é sua. Ninguém pinta um painel novo a cada visitante.

```animacao
painel-com-buraco-nextjs
```

## Veja a casca com os próprios olhos

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Sacola() {
  const itens = (await cookies()).get("itens")?.value ?? "0";
  return <p>{`Sacola: ${itens} itens`}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Loja do restaurante</h1>
      <Suspense fallback={<p>Sacola: …</p>}>
        <Sacola />
      </Suspense>
    </main>
  );
}
```

Depois do `next build`, a casca está num arquivo, no disco:

```bash
grep -oE "<main>.*</main>" .next/server/app/index.html
```

```text
<main><h1>Loja do restaurante</h1><!--$?--><template id="B:0"></template><p>Sacola: …</p><!--/$--></main>
```

O título está lá. O número de itens, não: no lugar dele está o aviso, entre dois comentários que marcam o buraco. No pedido, o conteúdo chega depois da casca:

```bash
curl -s -b "itens=3" http://localhost:3000 | grep -oE '<p>Sacola: [0-9…]+'
```

```text
<p>Sacola: …
<p>Sacola: 3
```

Primeiro o aviso, depois o valor certo. Você não ligou nada: com `cacheComponents: true`, o PPR **já é** o jeito como as páginas funcionam.

## O que entra na casca

| Entra | Fica para o pedido |
| --- | --- |
| Texto fixo e layout | `cookies()`, `headers()` |
| Resultado de `"use cache"` com validade boa | Busca sem cache |
| O `fallback` de cada `<Suspense>` | `searchParams` e `params` fora da lista |

## Aumente a casca

Uma casca que só tem “Carregando…” cumpre a regra e não ajuda ninguém. Três movimentos a deixam útil.

**1. Tire do Suspense o que não espera.** Aqui o título some à toa durante a espera:

```tsx
<Suspense fallback={<p>Carregando…</p>}>
  <h1>Pedidos</h1>
  <Lista />
</Suspense>
```

**2. Leia o dado onde ele é usado.** Um `await cookies()` no topo da página faz tudo esperar. Desça a leitura para o componente que mostra o valor.

**3. Guarde o que se repete.** O cardápio é igual para todos. Com [`"use cache"`](/conceitos/use-cache), ele deixa de ser buraco e passa a ser pintura.

```tsx app/pedidos/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { buscarPratos } from "@/lib/cardapio";

async function Sugestoes() {
  "use cache"; // igual para todos: vai para a casca
  const pratos = await buscarPratos();
  return <p>Sugestões: {pratos.map((p) => p.nome).join(", ")}</p>;
}

async function MeusPedidos() {
  const mesa = (await cookies()).get("mesa")?.value ?? "sem mesa";
  return <p>Pedidos da {mesa}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Pedidos</h1>
      <Suspense fallback={<p>Buscando seus pedidos…</p>}>
        <MeusPedidos />
      </Suspense>
      <Sugestoes />
    </main>
  );
}
```

> [!sim] Olhe a casca antes de publicar
>
> Abra o arquivo `.html` em `.next/server/app` ou use o Navigation Inspector das [DevTools](/conceitos/nextjs-devtools). Se a casca parece vazia para você, vai parecer vazia para quem visita.

## Erro comum: cache curto demais

Uma função com validade de poucos segundos **não entra** na casca, porque nasceria vencida. Ela volta a ser buraco e pede um `<Suspense>`. Os limites estão em [cacheLife](/conceitos/cache-life).

> [!atencao] Casca do HTML e casca do link
>
> A casca do HTML serve a primeira visita. Quando a pessoa navega por `<Link>`, o Next.js usa a **App Shell**: a parte da rota que serve para qualquer endereço dela. O artigo sobre [Partial Prefetching](/conceitos/partial-prefetching) continua daqui.
