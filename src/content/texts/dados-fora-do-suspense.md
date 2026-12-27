> [!definicao]
>
> Esse erro aparece quando um componente **espera por um dado** e não há nenhum `<Suspense>` acima dele. Sem um aviso para mostrar, a página inteira teria de esperar junto.

> [!analogia] O trator na estrada de uma pista
>
> Um trator anda a 20 por hora. Se a estrada tem **uma pista só**, todos atrás dele andam a 20. O problema não é o trator, que faz o trabalho dele. Falta uma **faixa lateral** para ele, e os carros passam. `<Suspense>` abre essa faixa.

```animacao
trator-na-estrada-nextjs
```

## O erro

```tsx app/quebrada/page.tsx
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}
```

```text
Error: Route "/quebrada": Next.js encountered uncached or runtime data during prerendering.

`fetch(...)`, `cookies()`, `headers()`, `params`, `searchParams`, or `connection()` accessed
outside of `<Suspense>` prevents the route from being prerendered, blocking the page load and
leading to a slower user experience.

Ways to fix this:
  - [stream] Provide a placeholder with `<Suspense fallback={...}>` around the data access
  - [cache] For uncached data (`fetch`, database calls): cache the access with `"use cache"`
  - [block] Set `export const instant = false` to allow a blocking route
```

A mensagem já traz as três saídas, com nome: **stream**, **cache** e **block**.

## Saída 1: abrir uma faixa para ele

Use quando o dado precisa ser **fresco** ou depende **da pessoa**:

```tsx app/faixa/page.tsx
import { Suspense } from "react";
import { buscarPratos } from "@/lib/cardapio";

async function Contagem() {
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Cardápio</h1>
      <Suspense fallback={<p>Contando…</p>}>
        <Contagem />
      </Suspense>
    </main>
  );
}
```

Repare que o `await` **mudou de lugar**. Embrulhar o conteúdo e deixar o `await` na página não resolve.

## Saída 2: guardar o resultado

Use quando o resultado **serve para todos** por um tempo:

```tsx app/guardado/page.tsx
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  "use cache";
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}
```

Com `cookies()` isso não funciona, porque o valor é de cada um.

## Saída 3: aceitar a espera

```tsx app/espera/page.tsx
import { buscarPratos } from "@/lib/cardapio";

export const instant = false; // sei que esta página abre devagar

export default async function Page() {
  const pratos = await buscarPratos();
  return <p>{pratos.length} pratos</p>;
}
```

O erro some, e a lentidão **fica**. Serve para uma tela interna pouco usada ou para migrar aos poucos.

## Qual escolher?

| Pergunta | Saída |
| --- | --- |
| É de uma pessoa só, ou tem de ser de agora? | `<Suspense>` |
| Pode ser o mesmo para todos por uns minutos? | `"use cache"` |
| Ninguém se importa se demorar? | `instant = false` |

## Achar o culpado numa página grande

O build comum diz qual **rota** falhou, e não o arquivo. Peça detalhes:

```bash
npx next build --debug-prerender
```

```text
  1 | import { buscarPratos } from "@/lib/cardapio";
  2 |
> 3 | export default async function Page() {
    |                               ^
  4 |   const pratos = await buscarPratos();
```

Agora aparece o trecho do componente. Não publique o resultado desse build: ele é maior e mais lento.

## Erro comum: Suspense em volta de tudo

Pôr um `<Suspense>` em volta de `{children}` no layout raiz cala o erro no site todo. A pessoa passa a ver **uma tela vazia** no lugar de cada página. O aviso existe para você achar o ponto certo, então embrulhe perto do dado.

> [!atencao] Metadados também contam
>
> Uma `generateMetadata` que lê cookies numa página toda pronta gera um erro parecido, com “metadata” no texto. O caminho é o mesmo: guardar o dado com `"use cache"` quando ele não depende da pessoa.
