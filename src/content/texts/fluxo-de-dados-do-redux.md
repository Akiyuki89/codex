## Em uma frase

A tela **despacha** uma action, o reducer **calcula** o estado novo, a store **guarda**, e quem está inscrito é **avisado**.

## 1. Despachar

```tsx
function Botoes() {
  const dispatch = useAppDispatch();

  return (
    <>
      <button onClick={() => dispatch(somou())}>Somar</button>
      <button onClick={() => dispatch(somouValor(5))}>Somar 5</button>
    </>
  );
}
```

> [!nao] Faltou o dispatch
>
> Chamar só `somou()` cria o objeto e o joga fora. Nada acontece, e nenhum erro aparece.

## 2. Reduzir

A store entrega a action ao reducer raiz, que a repassa a **todos** os slices. Cada um responde às que conhece e ignora as outras.

```ts
reducers: {
  somou: (state) => {
    state.total += 1;
  },
}
```

## 3. Avisar

Depois do reducer, a store avisa os inscritos. O `useSelector` é um deles: roda a sua função de novo e compara o resultado com o anterior.

```tsx
const total = useAppSelector((state) => state.contador.total);
```

- **Mudou:** o componente renderiza.
- **Continua igual:** nada acontece.

## Escutando fora do React

Para algo que não é tela, use `subscribe`. Ele chama a função depois de **cada** dispatch, mesmo que nada tenha mudado. Compare você mesmo:

```ts
let anterior = store.getState().preferencias;

const parar = store.subscribe(() => {
  const atual = store.getState().preferencias;
  if (atual === anterior) return;

  anterior = atual;
  localStorage.setItem("preferencias", JSON.stringify(atual));
});
```

> [!sim] O dispatch é síncrono
>
> Na linha seguinte ao `dispatch`, o `store.getState()` já traz o valor novo. A **variável** do componente é que só muda na próxima renderização.
