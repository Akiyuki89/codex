## O que são?

> [!definicao]
>
> Um **selector** é uma função que recebe o estado e devolve um pedaço dele, ou algo calculado a partir dele.

```ts selectors.ts
export const selectTarefas = (state: RootState) => state.tarefas.itens;
export const selectTema = (state: RootState) => state.preferencias.tema;
```

```tsx Lista.tsx
const tarefas = useAppSelector(selectTarefas);
```

Se o formato do estado mudar, você corrige o selector, e não vinte componentes.

## A armadilha do filter

```ts
export const selectDoUsuario = (state: RootState, usuarioId: string) =>
  state.tarefas.itens.filter((tarefa) => tarefa.usuarioId === usuarioId);
```

O `filter` cria uma **lista nova** a cada chamada. O `useSelector` compara referências, acha que mudou e renderiza depois de **toda** action, até as que não têm nada a ver. Em desenvolvimento, o console avisa.

## Memorizando com createSelector

```ts
import { createSelector } from "@reduxjs/toolkit";

export const selectDoUsuario = createSelector(
  [
    (state: RootState) => state.tarefas.itens,
    (_state: RootState, usuarioId: string) => usuarioId,
  ],
  (itens, usuarioId) => itens.filter((t) => t.usuarioId === usuarioId),
);
```

```tsx
const tarefas = useAppSelector((state) => selectDoUsuario(state, usuarioId));
```

- **Entradas:** as primeiras funções só pegam valores. Elas rodam sempre.
- **Cálculo:** a última só roda se alguma entrada mudou. Senão, devolve a mesma lista.

O `createSelector` vem da biblioteca Reselect e já está dentro do Toolkit.

> [!sim] Quando memorizar
>
> Quando o selector devolve um objeto ou uma lista **nova** (`filter`, `map`, `{ … }`), ou quando a conta é cara. Para devolver um número, um texto ou algo que já está no estado, uma função simples basta.

> [!nao] Guardar o resultado no estado
>
> `tarefasFiltradas` ao lado de `tarefas` são duas verdades para manter em dia. Guarde a lista e o filtro. O resto se calcula.
