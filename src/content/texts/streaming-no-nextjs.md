> [!definicao]
>
> **Streaming** é mandar a resposta **em pedaços**. O navegador recebe o que já está pronto, mostra, e a mesma resposta continua aberta até o resto chegar.

> [!analogia] O balde e a torneira
>
> Com o **balde**, você espera encher até a borda e só então bebe. Com a **torneira**, coloca o copo e a água já vem. A quantidade é a mesma. Muda quando você toma o primeiro gole.

```animacao
balde-e-torneira-nextjs
```

## Duas partes, dois tempos

```tsx app/page.tsx
import { Suspense } from "react";

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function Avaliacoes() {
  await esperar(1000);
  return <p>Avaliações: 4,8 de 5</p>;
}

async function Recomendados() {
  await esperar(3000);
  return <p>Peça também: Tapioca</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Moqueca</h1>
      <Suspense fallback={<p>Lendo avaliações…</p>}>
        <Avaliacoes />
      </Suspense>
      <Suspense fallback={<p>Escolhendo sugestões…</p>}>
        <Recomendados />
      </Suspense>
    </main>
  );
}
```

Este programa pequeno lê a resposta e anota quando cada texto aparece:

```js medir.mjs
const resposta = await fetch("http://localhost:3000");
const inicio = performance.now();
const leitor = new TextDecoder();

for await (const pedaco of resposta.body) {
  const texto = leitor.decode(pedaco);
  const achados = texto.match(/<h1>[^<]+|<p>(Avaliações|Peça)[^<]+/g);
  if (achados) console.log(Math.round(performance.now() - inicio), "ms", achados);
}
```

```text
67 ms [ '<h1>Moqueca' ]
1018 ms [ '<p>Avaliações: 4,8 de 5' ]
3013 ms [ '<p>Peça também: Tapioca' ]
```

O título chegou de imediato, as avaliações em um segundo, e as sugestões em três. Uma **única** resposta, e nenhum JavaScript seu para costurar.

## Como o navegador monta

**O que acontece na tela**

```fluxo
Chega o HTML com os avisos de espera
A pessoa já lê o título
Chega o pedaço pronto, no fim do HTML
Um script minúsculo troca o aviso pelo conteúdo
```

## Onde pôr cada Suspense

| Situação | Faça |
| --- | --- |
| Duas partes lentas e independentes | Um `<Suspense>` para cada |
| Partes que só fazem sentido juntas | Um só, em volta das duas |
| A página inteira depende de um dado | [`loading.tsx`](/conceitos/loading-no-nextjs) |
| O título principal | Fora de qualquer `<Suspense>` |

> [!sim] Reserve o espaço
>
> Se as avaliações ocupam 80 pixels, o aviso também deve ocupar 80. Senão, a tela pula na hora da troca e a pessoa clica no botão errado.

> [!nao] Dez avisos girando
>
> Muitos pedaços pequenos fazem a página parecer uma árvore de Natal. Agrupe o que aparece junto.

## Parou de funcionar no servidor?

No seu computador os pedaços chegam aos poucos e, no ar, vem tudo de uma vez. Quase sempre há um **intermediário** que junta a resposta antes de repassar, como o Nginx. Peça para ele não fazer isso:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Accel-Buffering", value: "no" }] },
  ],
};

export default nextConfig;
```

## Erro comum: o await no lugar errado

```tsx
export default async function Page() {
  const notas = await buscarNotas(); // a página inteira para aqui
  return (
    <Suspense fallback={<p>…</p>}>
      <Avaliacoes notas={notas} />
    </Suspense>
  );
}
```

O `<Suspense>` está lá, mas quem espera é a **página**, do lado de fora. O `await` precisa acontecer **dentro** do componente embrulhado.

> [!atencao] Teste com o curl
>
> `curl -N` mostra a resposta conforme chega, sem segurar nada. Se pelo curl os pedaços vêm aos poucos e pelo navegador não, o problema está no caminho entre os dois.
