## Criando a store

```ts
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    tarefas: tarefasReducer,
    preferencias: preferenciasReducer,
  },
});
```

O `configureStore` já vem com o que antes era montado à mão:

- **Reducers:** combinados em um só.
- **Thunk:** já instalado, para o código assíncrono.
- **DevTools:** já ligado.
- **Verificações:** em desenvolvimento, avisa se você alterou o estado ou guardou algo que não vira JSON.

Uma aplicação tem **uma** store. Para separar assuntos, crie slices, e não stores.

## Começando com um estado salvo

```ts
const salvo = localStorage.getItem("preferencias");

export const store = configureStore({
  reducer: { preferencias: preferenciasReducer },
  preloadedState: salvo ? { preferencias: JSON.parse(salvo) } : undefined,
});
```

O `preloadedState` vale mais que o `initialState` do slice. Valide o que vem do armazenamento: a versão antiga do seu app pode ter salvo outro formato.

## Vários reducers

Um arquivo por assunto deixa a store legível:

```arvore
src/
├── app/
│   ├── store.ts
│   └── hooks.ts
└── features/
    ├── tarefas/
    │   ├── tarefasSlice.ts
    │   └── ListaDeTarefas.tsx
    └── preferencias/
        ├── preferenciasSlice.ts
        └── Preferencias.tsx
```

Cada componente lê a fatia que precisa:

```tsx
const tarefas = useAppSelector((state) => state.tarefas);
const tema = useAppSelector((state) => state.preferencias.tema);
```

> [!nao] Selecionar a store inteira
>
> `useAppSelector((state) => state)` renderiza o componente a cada mudança de qualquer slice.

## Adicionando middleware

O `middleware` recebe uma função com os padrões. **Some** o seu a eles:

```ts
configureStore({
  reducer,
  middleware: (padroes) => padroes().concat(registrar),
});
```

Devolver só `[registrar]` desligaria o thunk e as verificações. O que é um middleware vem mais adiante.

> [!atencao] Em servidor, uma store por requisição
>
> Uma store exportada como constante é a mesma para todos os visitantes. No Next.js, crie-a dentro de uma função. Senão, os dados de uma pessoa podem aparecer para outra.
