## O que é?

> [!definicao]
>
> Um **middleware** fica entre o `dispatch` e o reducer. Ele vê cada action passar e pode registrar, atrasar, trocar ou barrar.

```fluxo
dispatch: a action sai da tela
Middleware 1: registra
Middleware 2: confere
Reducer: calcula o estado
```

```animacao
middleware-no-caminho-da-action
```

## Escrevendo um

```ts registrar.ts
import { isAction, type Middleware } from "@reduxjs/toolkit";

export const registrar: Middleware = (store) => (next) => (action) => {
  if (isAction(action)) console.log("antes ", action.type, store.getState());

  const resultado = next(action); // segue para o próximo, até o reducer

  if (isAction(action)) console.log("depois", store.getState());
  return resultado;
};
```

```ts store.ts
export const store = configureStore({
  reducer,
  middleware: (padroes) => padroes().concat(registrar),
});
```

São três funções, uma dentro da outra:

- **`store`** dá acesso ao `getState` e ao `dispatch`.
- **`next`** passa a action adiante. Sem chamá-lo, ela **para aqui**.
- **`action`** é o que foi despachado. Com o thunk, pode ser uma função, por isso o `isAction`.

A ordem importa: eles rodam na sequência em que foram adicionados.

## Reagir a uma action

Para “quando isto acontecer, faça aquilo”, o Toolkit tem um middleware pronto:

```ts
import { createListenerMiddleware } from "@reduxjs/toolkit";

export const ouvinte = createListenerMiddleware();

ouvinte.startListening({
  actionCreator: temaAlterado,
  effect: (action) => {
    localStorage.setItem("tema", action.payload);
  },
});
```

```ts
middleware: (padroes) => padroes().prepend(ouvinte.middleware),
```

## Os mais conhecidos

- **Thunk:** permite despachar funções. Já vem no Toolkit.
- **Listener:** reage a actions. Vem no Toolkit e cobre a maior parte do que se fazia com Saga.
- **Redux Logger:** mostra tudo no console. Só em desenvolvimento.
- **Redux Saga:** fluxos assíncronos complexos com geradores. Hoje, mais comum em projetos antigos.

> [!atencao] Estes não são middleware
>
> O **redux-persist**, que salva o estado, e o **redux-undo**, que desfaz e refaz, costumam aparecer nessa lista. Os dois funcionam **envolvendo o reducer**.
