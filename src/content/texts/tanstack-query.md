## O que é?

> [!definicao]
>
> O **TanStack Query**, antes chamado React Query, é um cache para dados do servidor. Você diz **como buscar** e **que nome tem** o dado. Ele cuida do resto.

O “resto” é bastante coisa:

- guarda a resposta e a reaproveita em outras telas;
- junta pedidos iguais feitos ao mesmo tempo;
- busca de novo em segundo plano quando o dado envelhece;
- tenta outra vez se falhar;
- descarta o que ninguém mais usa.

```bash
npm install @tanstack/react-query
```

## Configuração

```tsx main.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const cliente = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={cliente}>
    <App />
  </QueryClientProvider>,
);
```

## Buscando

```tsx
import { useQuery } from "@tanstack/react-query";

function Produtos({ categoria }: { categoria: string }) {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["produtos", categoria],
    queryFn: ({ signal }) => buscarProdutos(categoria, signal),
  });

  if (isPending) return <p>Carregando…</p>;
  if (isError) {
    return (
      <p role="alert">
        {error.message} <button onClick={() => refetch()}>Tentar de novo</button>
      </p>
    );
  }

  return (
    <ul>
      {data.map((produto) => <li key={produto.id}>{produto.nome}</li>)}
    </ul>
  );
}
```

Sem `useEffect`, sem três estados e sem limpeza manual.

> [!atencao] Ele não faz a requisição
>
> A `queryFn` é sua: pode usar `fetch`, Axios ou qualquer função que devolva uma Promise. Só garanta que ela **lance um erro** quando falhar. Com `fetch`, confira o `resposta.ok`.

## A chave é tudo

A `queryKey` é o nome do dado no cache. Mudou a chave, é outro dado, e ele busca sozinho.

> [!nao] Faltou a categoria
>
> `queryKey: ["produtos"]` guardaria todas as categorias no mesmo lugar, e uma apareceria no lugar da outra.

> [!sim] Tudo que a busca usa entra na chave
>
> `queryKey: ["produtos", { categoria, pagina }]`

```animacao
query-mostra-o-antigo-e-busca
```

## Fresco e velho

- **`staleTime`:** por quanto tempo o dado é considerado novo. O padrão é **zero**: ele já nasce velho.
- **`gcTime`:** por quanto tempo um dado sem uso fica guardado. O padrão é 5 minutos.

Um dado velho **ainda aparece na hora**. Só que, em paralelo, ele é buscado de novo, por exemplo quando a tela abre ou a aba volta a ter foco.

```ts
useQuery({ queryKey, queryFn, staleTime: 60_000 }); // novo por 1 minuto
```

Se você acha que ele “busca demais”, aumente o `staleTime`.

## Outros recursos

- **`enabled`:** segura a busca até ter o que precisa, como `enabled: Boolean(usuarioId)`.
- **`retry`:** por padrão, tenta mais três vezes antes de mostrar o erro.
- **`useSuspenseQuery`:** entrega o carregamento ao `<Suspense>`, e `data` nunca é `undefined`.
