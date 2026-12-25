## Instalação

```bash
npm install @reduxjs/toolkit react-redux
```

- **`@reduxjs/toolkit`** traz o Redux e as ferramentas.
- **`react-redux`** liga a store aos componentes.

Não é preciso instalar o pacote `redux`: ele já vem dentro do Toolkit.

## 1. Criar um slice

Um **slice** é uma fatia do estado com tudo que lhe diz respeito: valor inicial, reducers e actions.

```ts contadorSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const contadorSlice = createSlice({
  name: "contador",
  initialState: { total: 0 },
  reducers: {
    somou: (state) => {
      state.total += 1;
    },
    somouValor: (state, action: PayloadAction<number>) => {
      state.total += action.payload;
    },
  },
});

export const { somou, somouValor } = contadorSlice.actions;
export default contadorSlice.reducer;
```

## 2. Criar a store

```ts store.ts
import { configureStore } from "@reduxjs/toolkit";
import contadorReducer from "./contadorSlice";

export const store = configureStore({
  reducer: {
    contador: contadorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

## 3. Entregar a store ao React

```tsx main.tsx
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./store";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
```

## 4. Criar os hooks com tipo

```ts hooks.ts
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

Use sempre esses dois nos componentes. Assim, o TypeScript conhece o seu estado.

## 5. Usar no componente

```tsx Contador.tsx
import { somou, somouValor } from "./contadorSlice";
import { useAppDispatch, useAppSelector } from "./hooks";

export function Contador() {
  const total = useAppSelector((state) => state.contador.total);
  const dispatch = useAppDispatch();

  return (
    <>
      <p>Total: {total}</p>
      <button onClick={() => dispatch(somou())}>+1</button>
      <button onClick={() => dispatch(somouValor(5))}>+5</button>
    </>
  );
}
```

## Em um aplicativo que já existe

Não migre tudo de uma vez. O Redux convive com `useState` e contexto.

```fluxo
Instale: e crie a store vazia
Envolva: a App com o Provider
Escolha um dado: o que mais atravessa telas
Crie o slice: e troque os usos
Repita: só onde valer a pena
```

> [!nao] Deixe os formulários de fora
>
> O que muda a cada tecla e só um componente usa continua no `useState`.
