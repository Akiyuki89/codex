## A estrutura

> [!definicao]
>
> Um **reducer** é uma função pura: recebe o estado atual e uma action, e devolve o próximo estado.

```ts Clássico
const inicial = { total: 0 };

function contador(state = inicial, action) {
  switch (action.type) {
    case "contador/somou":
      return { ...state, total: state.total + 1 };
    default:
      return state;
  }
}
```

```ts Com o Toolkit
const contadorSlice = createSlice({
  name: "contador",
  initialState: { total: 0 },
  reducers: {
    somou: (state) => {
      state.total += 1;
    },
  },
});
```

- **Estado inicial:** vale quando a store ainda não tem nada para aquele slice.
- **Caso conhecido:** devolve o estado novo.
- **Caso desconhecido:** devolve o **mesmo** estado. O `createSlice` faz isso por você.

## O que não pode

- Alterar o estado recebido, no reducer clássico.
- Buscar dados, gravar em disco ou abrir um timer.
- Usar `Date.now()` ou `Math.random()`: o resultado mudaria a cada vez.

## Imutabilidade

O Redux descobre o que mudou comparando **referências**. Se você altera o objeto por dentro, a referência é a mesma, e a tela não atualiza.

```ts Copiando à mão
return {
  ...state,
  itens: state.itens.map((item) =>
    item.id === action.payload ? { ...item, feito: true } : item,
  ),
};
```

```ts Com o Toolkit
const item = state.itens.find((item) => item.id === action.payload);
if (item) item.feito = true;
```

> [!atencao] Parece que altera, mas não altera
>
> No `createSlice`, o `state` é um rascunho da biblioteca **Immer**. Ela anota o que você mexeu e cria a cópia certa. Isso só vale **dentro** do `createSlice`. Em um reducer comum, alterar é erro.

> [!nao] Trocar o rascunho inteiro
>
> `state = novo` só muda a variável local, e nada acontece. Para substituir tudo, use `return novo`. E faça uma coisa ou outra: alterar **e** devolver um valor novo dá erro.

## Combinando reducers

Cada reducer cuida de uma fatia. Ao passar um objeto para o `configureStore`, ele os combina.

```ts Com o Toolkit
export const store = configureStore({
  reducer: {
    tarefas: tarefasReducer,
    usuarios: usuariosReducer,
    preferencias: preferenciasReducer,
  },
});
```

```ts Clássico
const raiz = combineReducers({
  tarefas: tarefasReducer,
  usuarios: usuariosReducer,
  preferencias: preferenciasReducer,
});
```

A chave do objeto vira o nome no estado: `state.tarefas`. Cada reducer só enxerga a própria fatia.

## Uma action, vários slices

Ao sair da conta, vários slices precisam se limpar. Cada um escuta a mesma action:

```ts
extraReducers: (builder) => {
  builder.addCase(saiu, () => estadoInicial);
},
```
