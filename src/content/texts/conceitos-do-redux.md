## As quatro peças

### State

O retrato dos dados neste momento. Um objeto comum, organizado em árvore.

### Action

O aviso do que aconteceu. Um objeto com `type` e, se precisar, `payload`.

### Reducer

A função que recebe o estado e a action e devolve o próximo estado.

### Store

O objeto que guarda o estado e liga as outras três.

---

## State

```ts
const state = {
  usuario: { id: 1, nome: "Ana" },
  tarefas: [
    { id: 1, texto: "Comprar leite", feita: false },
    { id: 2, texto: "Enviar e-mail", feita: true },
  ],
  preferencias: { tema: "escuro", idioma: "pt-BR" },
};
```

Guarde só o que dá para transformar em JSON. Funções, classes, `Map` e `Date` atrapalham o DevTools, e o Toolkit avisa no console.

## Action

```ts
const action = { type: "contador/somouValor", payload: 5 };
```

O `type` descreve **o que aconteceu**, no formato `assunto/evento`.

## Reducer

```ts
function contador(state = { total: 0 }, action) {
  switch (action.type) {
    case "contador/somouValor":
      return { ...state, total: state.total + action.payload };
    default:
      return state;
  }
}
```

Esse é um reducer escrito à mão. O `createSlice` gera algo equivalente.

## Store

```ts
store.getState();                     // lê o estado atual
store.dispatch(somouValor(5));        // envia uma action
const parar = store.subscribe(() => { // avisa a cada dispatch
  console.log(store.getState());
});
parar();                              // cancela o aviso
```

> [!atencao] O getState devolve o próprio estado, e não uma cópia
>
> Só leia. Alterar o objeto que ele entrega seria mudar a store por fora, sem action e sem aviso. Com o Toolkit, a tentativa dá erro, porque o estado vem congelado.

Em um componente React, você não usa nenhum desses métodos direto. O `useSelector` lê e escuta, e o `useDispatch` envia.
