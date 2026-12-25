## O problema

Quando um dado se repete dentro de outros, atualizar um lugar deixa os demais desatualizados.

```ts
[
  { id: "t1", titulo: "Fazer compras", autor: { id: "u1", nome: "João" } },
  { id: "t2", titulo: "Estudar Redux", autor: { id: "u1", nome: "João" } },
];
```

João mudou de nome? É preciso achar e trocar em todas as tarefas.

> [!definicao]
>
> **Normalizar** é guardar cada item uma vez só, em uma tabela por tipo, e ligar um ao outro pelo `id`.

É a mesma ideia de um banco de dados relacional.

## Como fica

```ts
{
  tarefas: {
    ids: ["t1", "t2"],
    entities: {
      t1: { id: "t1", titulo: "Fazer compras", autorId: "u1" },
      t2: { id: "t2", titulo: "Estudar Redux", autorId: "u1" },
    },
  },
  usuarios: {
    ids: ["u1"],
    entities: {
      u1: { id: "u1", nome: "João" },
    },
  },
}
```

- **`entities`** encontra um item direto pelo `id`, sem percorrer a lista.
- **`ids`** guarda a ordem.

## Com o Toolkit

O `createEntityAdapter` cria essa estrutura e as operações prontas:

```ts
import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";

const adaptador = createEntityAdapter<Tarefa>({
  sortComparer: (a, b) => a.titulo.localeCompare(b.titulo),
});

const tarefasSlice = createSlice({
  name: "tarefas",
  initialState: adaptador.getInitialState(),
  reducers: {
    adicionada: adaptador.addOne,
    alterada: adaptador.updateOne, // { id, changes: { titulo: "…" } }
    removida: adaptador.removeOne,
    recebidas: adaptador.setAll,
  },
});

export const { selectAll, selectById } = adaptador.getSelectors(
  (state: RootState) => state.tarefas,
);
```

Antigamente, usava-se a biblioteca `normalizr` para isso. O adaptador cobre a maioria dos casos. Se a API devolve dados muito aninhados, você ainda separa as tabelas antes de guardar.

> [!nao] Nem tudo precisa
>
> Uma lista que ninguém edita e não se repete pode ficar como veio. Normalizar tem custo: para mostrar a tarefa com o autor, é preciso juntar as duas tabelas de novo.
