> [!definicao]
>
> O **RTK Query** é a parte do Redux Toolkit que **busca e guarda dados do servidor**. Você descreve a API, e ele cria os hooks, o cache e a atualização.

> [!analogia] O porteiro e o jornal
>
> Dez moradores querem ler o jornal. Em vez de dez assinaturas, o porteiro recebe **um** e deixa na portaria. Quem chega depois lê o mesmo. Quando sai uma nova edição, ele **troca o exemplar**, e todos passam a ler a nova.

```animacao
porteiro-e-o-jornal-react
```

## Descreva a API uma vez

```ts tarefasApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Tarefa = { id: string; texto: string };

export const tarefasApi = createApi({
  reducerPath: "tarefasApi",
  baseQuery: fetchBaseQuery({ baseUrl: `${location.origin}/api/` }),
  tagTypes: ["Tarefa"],
  endpoints: (criar) => ({
    listarTarefas: criar.query<Tarefa[], void>({
      query: () => "tarefas",
      providesTags: ["Tarefa"], // esta lista carrega a etiqueta
    }),
    criarTarefa: criar.mutation<Tarefa, string>({
      query: (texto) => ({ url: "tarefas", method: "POST", body: { texto } }),
      invalidatesTags: ["Tarefa"], // a etiqueta venceu
    }),
  }),
});

export const { useListarTarefasQuery, useCriarTarefaMutation } = tarefasApi;
```

Os dois hooks do final **não foram escritos por você**. O nome sai do endpoint: `listarTarefas` vira `useListarTarefasQuery`. O TypeScript já sabe o que cada um devolve.

Repare no caminho: importe de `query/react`. A versão sem `/react` não cria os hooks.

## Ligue à store

```ts store.ts
import { configureStore } from "@reduxjs/toolkit";
import { tarefasApi } from "./tarefasApi";

export const criarStore = () =>
  configureStore({
    reducer: { [tarefasApi.reducerPath]: tarefasApi.reducer },
    middleware: (padroes) => padroes().concat(tarefasApi.middleware),
  });
```

O **reducer** guarda o cache. O **middleware** cuida do tempo de vida e das buscas novas. Faltou o middleware, e o cache não se atualiza.

## Use na tela

```tsx Tarefas.tsx
import { useCriarTarefaMutation, useListarTarefasQuery } from "./tarefasApi";

export function Tarefas() {
  const { data: tarefas = [], isLoading, isError } = useListarTarefasQuery();
  const [criarTarefa, { isLoading: salvando }] = useCriarTarefaMutation();

  if (isLoading) return <p>Carregando…</p>;
  if (isError) return <p role="alert">Não foi possível carregar.</p>;

  return (
    <>
      <ul>{tarefas.map((t) => <li key={t.id}>{t.texto}</li>)}</ul>
      <button disabled={salvando} onClick={() => criarTarefa("Regar as plantas")}>
        Adicionar
      </button>
    </>
  );
}
```

```fluxo
Clique: envia a tarefa
Servidor: gravou
Etiqueta Tarefa: venceu
Lista: buscada de novo
Tela: mostra a tarefa nova
```

Coloque `<Tarefas />` duas vezes na página: a rede mostra **uma** requisição.

## Detalhes do dia a dia

- **`isLoading`** é a primeira carga. **`isFetching`** é qualquer busca, inclusive a de atualização.
- **Um item só:** `useVerTarefaQuery(id)`. Cada `id` tem o próprio espaço no cache.
- **Esperar um dado:** `useVerTarefaQuery(id ?? skipToken)` não busca enquanto o `id` não existe.
- **Etiqueta por item:** `{ type: "Tarefa", id }` renova só o que mudou.
- **Sem uso por 60 segundos**, o dado sai do cache. O `keepUnusedDataFor` muda esse tempo.

## RTK Query ou TanStack Query?

| | RTK Query | TanStack Query |
| --- | --- | --- |
| Precisa de Redux | Sim, na prática | Não |
| Organização | Todos os endereços em um arquivo | Uma chave e uma função em cada uso |
| Invalidação | Por etiquetas | Por chaves |
| DevTools | O do Redux | Próprio |

> [!sim] Já usa Redux?
>
> Fique com o RTK Query. Uma ferramenta a menos para aprender, e tudo aparece no mesmo DevTools.

> [!nao] Copiar o resultado para um slice
>
> `dispatch(salvarTarefas(data))` em um efeito cria duas listas. O cache **já é** o estado. Leia dele.

> [!atencao] Uma createApi por servidor
>
> Várias `createApi` para a mesma base não enxergam as etiquetas umas das outras, e a invalidação falha. Mantenha uma só e divida os arquivos com `injectEndpoints`.
