## O que é?

> [!definicao]
>
> O **`useReducer`** guarda estado como o `useState`, mas junta todas as regras de mudança em **uma função**, o reducer.

```tsx
const [estado, dispatch] = useReducer(reducer, estadoInicial);
```

- **`estado`:** o valor atual.
- **`dispatch`:** envia uma ação que diz o que aconteceu.
- **`reducer`:** recebe o estado e a ação, e devolve o próximo estado.

## Exemplo — contador

```tsx
type Estado = { total: number };
type Acao =
  | { type: "somou" }
  | { type: "subtraiu" }
  | { type: "definiu"; valor: number };

function reducer(estado: Estado, acao: Acao): Estado {
  switch (acao.type) {
    case "somou":
      return { total: estado.total + 1 };
    case "subtraiu":
      return { total: estado.total - 1 };
    case "definiu":
      return { total: acao.valor };
  }
}

export function Contador() {
  const [estado, dispatch] = useReducer(reducer, { total: 0 });

  return (
    <>
      <p>Total: {estado.total}</p>
      <button onClick={() => dispatch({ type: "somou" })}>+1</button>
      <button onClick={() => dispatch({ type: "subtraiu" })}>-1</button>
      <button onClick={() => dispatch({ type: "definiu", valor: 0 })}>Zerar</button>
    </>
  );
}
```

Com o tipo `Acao`, o TypeScript recusa uma ação que não existe e avisa se faltar um `case`.

## Quando ele compensa

> [!sim] Prefira useReducer
>
> - Vários campos mudam juntos.
> - Muitos eventos alteram o mesmo estado.
> - O próximo valor depende de regras.
> - Você quer testar as regras sem montar a tela.

> [!nao] Fique com useState
>
> - O estado é um valor simples.
> - Só um ou dois lugares o mudam.

O contador acima é didático. Na prática, ele ficaria menor com `useState`. O ganho aparece em algo como um carrinho ou um formulário em etapas.

## O reducer é puro

- **Não altere** o estado recebido: devolva um objeto novo.
- **Não busque dados** nem grave nada ali dentro.
- **Não gere** valores aleatórios. Mande-os prontos na ação.

Com o Strict Mode, o React chama o reducer duas vezes em desenvolvimento, justamente para revelar quem quebra essas regras.

> [!atencao] Devolver o mesmo objeto não atualiza
>
> `estado.total++; return estado;` mantém a referência. Para o React, nada mudou, e a tela fica igual.

## Começar com um cálculo

O terceiro argumento monta o estado inicial uma vez só:

```tsx
useReducer(reducer, usuarioId, (id) => lerRascunho(id));
```
