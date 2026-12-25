## Definindo uma action

> [!definicao]
>
> Uma **action** é um objeto que descreve algo que aconteceu. O `type` diz o quê, e o `payload` leva os dados.

```ts
{ type: "tarefas/adicionada", payload: { id: "1", texto: "Comprar leite" } }
```

Dê nomes de **acontecimento**, e não de ordem: `pedido/enviado` conta mais do que `setPedido`. O mesmo acontecimento pode interessar a vários reducers.

## Action creators

Um **action creator** é a função que monta o objeto, para você não repeti-lo.

```ts À mão
function adicionada(texto: string) {
  return { type: "tarefas/adicionada", payload: { texto } };
}
```

```ts Com o Toolkit
const tarefasSlice = createSlice({
  name: "tarefas",
  initialState: [] as Tarefa[],
  reducers: {
    removida: (state, action: PayloadAction<string>) =>
      state.filter((tarefa) => tarefa.id !== action.payload),
  },
});

export const { removida } = tarefasSlice.actions;
removida("1"); // { type: "tarefas/removida", payload: "1" }
```

O `createSlice` cria um action creator para cada reducer. O `type` sai do `name` mais o nome da função.

## Preparar o payload

Gerar um `id` ou pegar a hora não pode ficar no reducer. O lugar é o `prepare`:

```ts
adicionada: {
  reducer: (state, action: PayloadAction<Tarefa>) => {
    state.push(action.payload);
  },
  prepare: (texto: string) => ({
    payload: { id: nanoid(), texto, feita: false },
  }),
},
```

O `nanoid` vem do próprio Toolkit.

## Síncronas e assíncronas

Uma action é sempre um objeto simples, e o reducer sempre roda na hora. O que pode ser assíncrono é o código que **despacha** actions. Ele se chama **thunk**.

```ts
import { createAsyncThunk } from "@reduxjs/toolkit";

export const buscarTarefas = createAsyncThunk("tarefas/buscar", async () => {
  const resposta = await fetch("/api/tarefas");
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return (await resposta.json()) as Tarefa[];
});
```

Ele despacha até duas actions sozinho: `pending` ao começar e, no fim, `fulfilled` **ou** `rejected`. O slice reage a elas em `extraReducers`:

```ts
extraReducers: (builder) => {
  builder
    .addCase(buscarTarefas.pending, (state) => {
      state.situacao = "carregando";
    })
    .addCase(buscarTarefas.fulfilled, (state, action) => {
      state.situacao = "pronto";
      state.itens = action.payload;
    })
    .addCase(buscarTarefas.rejected, (state, action) => {
      state.situacao = "erro";
      state.mensagem = action.error.message ?? "Falha ao buscar";
    });
},
```

> [!sim] Só vai buscar e guardar?
>
> O Toolkit traz o **RTK Query**, um cache de servidor pronto. Com ele, você não escreve o thunk, nem os três casos, nem o estado de carregamento.
