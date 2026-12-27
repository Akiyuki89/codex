> [!definicao]
>
> Antes do [Cache Components](/conceitos/cache-components), cada **página** era inteira pronta ou inteira feita na hora. Opções exportadas do arquivo e do `fetch` controlavam isso. Muitos projetos ainda funcionam assim.

> [!analogia] Carro manual e carro automático
>
> Os dois levam você ao mesmo lugar. No **manual**, você troca as marchas e precisa saber quando. Quem aprendeu no automático entra no manual e o carro morre na ladeira. Este artigo é para você **não deixar morrer** o projeto que encontrou.

```animacao
carro-manual-nextjs
```

## Como saber qual modelo o projeto usa

Abra o `next.config.ts`. Tem `cacheComponents: true`? É o modelo novo. Não tem? É este.

## A regra: um cookie muda tudo

Aqui, o Next.js olha a página inteira e escolhe:

| A página usa | Resultado |
| --- | --- |
| Nada do pedido | Pronta no build: `○` |
| `cookies()`, `headers()` ou `searchParams`, em qualquer ponto | Feita na hora, **toda ela**: `ƒ` |

Um “Olá, Ana” no cabeçalho deixava todas as páginas lentas. Foi esse incômodo que motivou o modelo novo.

## Guardar um fetch

```tsx app/page.tsx
export default async function Page() {
  const guardado = await fetch("http://localhost:4000/a", { cache: "force-cache" });
  const porHora = await fetch("http://localhost:4000/b", { next: { revalidate: 3600 } });
  const etiquetado = await fetch("http://localhost:4000/c", { next: { tags: ["pratos"], revalidate: 60 } });

  return <p>{[guardado, porHora, etiquetado].map((r) => r.status).join(" ")}</p>;
}
```

| Opção | Efeito |
| --- | --- |
| `cache: "force-cache"` | Guarda sem prazo |
| `cache: "no-store"` | Nunca guarda |
| `next: { revalidate: 60 }` | Guarda por sessenta segundos |
| `next: { tags: [...] }` | Permite trocar por [etiqueta](/conceitos/cache-tag) |
| Nenhuma | Não guarda, mas a página pronta congela o resultado |

A última linha confunde. O `fetch` sem opções não vai para o cache. Se a **página** é pronta, porém, ela foi desenhada **uma vez**, no build, e o dado ficou parado junto.

## Guardar uma consulta ao banco

```ts lib/pratos.ts
import { unstable_cache } from "next/cache";
import { buscarPrato } from "@/lib/cardapio";

export const pratoGuardado = unstable_cache(
  async (id: string) => buscarPrato(id),
  ["prato"], // começo da chave
  { tags: ["pratos"], revalidate: 3600 },
);
```

O nome assusta, com esse *unstable*, e a função é usada há anos. No modelo novo, `"use cache"` toma o lugar dela.

## As opções exportadas da página

```tsx app/noticias/page.tsx
export const revalidate = 60; // refaz a página a cada minuto

export default function Page() {
  return <p>{`feita às ${new Date().toISOString().slice(11, 19)}`}</p>;
}
```

```tsx app/painel/page.tsx
export const dynamic = "force-dynamic"; // sempre na hora

export default function Page() {
  return <p>{`agora são ${new Date().toISOString().slice(11, 19)}`}</p>;
}
```

| Opção | Valores mais usados |
| --- | --- |
| `revalidate` | Segundos, `0` (nunca guardar), `false` (sem prazo) |
| `dynamic` | `"auto"`, `"force-dynamic"`, `"force-static"`, `"error"` |
| `dynamicParams` | `false` dá 404 para endereços fora da lista |

O build mostra o que cada página virou:

```text
Route (app)      Revalidate  Expire
┌ ○ /                    1m      1y
├ ○ /_not-found
├ ○ /noticias            1m      1y
└ ƒ /painel
```

`ƒ` é uma página feita na hora, por inteiro.

## Erro comum: fazer conta no revalidate

`export const revalidate = 60 * 10` não é aceito. O Next.js lê esse valor **sem executar** o arquivo, então ele precisa estar escrito: `600`.

## Erro comum: misturar os modelos

Com `cacheComponents: true`, uma página que exporta `dynamic` não compila:

```text
./app/painel/page.tsx:1:14
Error: Route segment config "dynamic" is not compatible with
`nextConfig.cacheComponents`. Please remove it.
```

> [!atencao] Vale migrar?
>
> O modelo antigo continua funcionando na versão 16, sem prazo para acabar. Projeto parado pode ficar como está. Projeto em crescimento ganha com a mudança, e ela pode ser feita [página por página](/conceitos/migrar-para-cache-components).
