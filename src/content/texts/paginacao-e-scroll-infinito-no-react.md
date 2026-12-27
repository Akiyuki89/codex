> [!definicao]
>
> **Paginar** é buscar uma lista grande **aos pedaços**. Na **paginação numerada**, uma página substitui a outra. No **scroll infinito**, a próxima entra **embaixo** da anterior.

> [!analogia] O cardápio e a esteira
>
> No cardápio, você abre na página 3 e volta a ela quando quiser. Na esteira de sushi, os pratos vão chegando enquanto você olha. A esteira é ótima para quem está passeando e péssima para achar de novo aquele salmão que passou há dez minutos.

```animacao
cardapio-e-esteira-react
```

## Páginas numeradas

```tsx Produtos.tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { buscarPagina } from "./api";

export function Produtos() {
  const [pagina, setPagina] = useState(1);

  const { data, isPending, isPlaceholderData } = useQuery({
    queryKey: ["produtos", pagina],
    queryFn: () => buscarPagina(pagina),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p>Carregando…</p>;
  if (!data) return <p role="alert">Não foi possível carregar.</p>;

  return (
    <>
      <ul style={{ opacity: isPlaceholderData ? 0.5 : 1 }}>
        {data.itens.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
        Anterior
      </button>
      <span>Página {pagina} de {data.total}</span>
      <button
        disabled={isPlaceholderData || pagina === data.total}
        onClick={() => setPagina(pagina + 1)}
      >
        Próxima
      </button>
    </>
  );
}
```

```ts api.ts
export type Pagina = { itens: string[]; total: number };

export async function buscarPagina(pagina: number): Promise<Pagina> {
  const resposta = await fetch(`/api/produtos?pagina=${pagina}`);
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return resposta.json();
}
```

Dois detalhes fazem a diferença:

- **A página está na chave.** Voltar para a página 1 é instantâneo: ela está no cache.
- **`keepPreviousData`** mantém a lista atual, meio apagada, até a nova chegar. Sem ele, a tela volta para “Carregando…” a cada clique.

Em um produto, guarde a página [na URL](/conceitos/search-params) em vez do `useState`. O link compartilhado abre no lugar certo, e o botão Voltar funciona.

## A lista que cresce

```tsx Feed.tsx
import { useInfiniteQuery } from "@tanstack/react-query";
import { buscarPagina } from "./api";

export function Feed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["feed"],
    queryFn: ({ pageParam }) => buscarPagina(pageParam),
    initialPageParam: 1,
    getNextPageParam: (ultima, _todas, numero) =>
      numero < ultima.total ? numero + 1 : undefined, // undefined = acabou
  });

  return (
    <>
      <ul>
        {data?.pages.flatMap((pagina) => pagina.itens).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {hasNextPage && (
        <button disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
          {isFetchingNextPage ? "Carregando…" : "Carregar mais"}
        </button>
      )}
    </>
  );
}
```

O `data.pages` é uma lista **de páginas**. O `flatMap` as junta em uma lista só. O `getNextPageParam` responde “qual é a próxima?”, e o `undefined` faz o botão sumir.

## Buscar ao rolar

Coloque um elemento vazio no fim da lista e observe quando ele aparece:

```tsx Sentinela.tsx
import { useEffect, useRef } from "react";

export function Sentinela({ aoAparecer }: { aoAparecer: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => entrada.isIntersecting && aoAparecer(),
      { rootMargin: "300px" }, // começa 300 px antes do fim
    );
    observador.observe(ref.current!);
    return () => observador.disconnect();
  }, [aoAparecer]);

  return <div ref={ref} />;
}
```

Use `{hasNextPage && !isFetchingNextPage && <Sentinela aoAparecer={fetchNextPage} />}` **junto** com o botão.

## Qual escolher?

| | Numerada | Lista que cresce |
| --- | --- | --- |
| Bom para | Busca, tabela, painel | Fotos, notícias, conversas |
| Achar de novo | Fácil | Difícil |
| Chegar ao rodapé | Sempre | Quase nunca, se carregar sozinha |

> [!nao] Rolagem automática sem saída
>
> Quem navega pelo teclado nunca chega ao rodapé, e quem abre um item e volta perde o lugar. Um “Carregar mais” resolve boa parte disso.

> [!atencao] O item repetido na virada da página
>
> Se alguém publica algo enquanto você lê, tudo desce uma posição, e o último item da página 1 aparece **de novo** na 2. Para listas que mudam, peça ao servidor uma [paginação por cursor](/conceitos/paginacao-por-cursor): “os próximos **depois deste**”, em vez de “a página 2”.
