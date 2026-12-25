## O problema

Um componente devolve vários elementos em um `<>…</>`. Como dar foco neles ou observá-los? Antes, era preciso criar uma `<div>` só para ter onde pôr a ref, e ela podia quebrar o layout.

> [!definicao]
>
> No **React 19.3**, o **`<Fragment>`** aceita uma `ref`. Ela traz um objeto com métodos que agem sobre os elementos de dentro, sem criar nada no HTML.

## Dar foco

```tsx
import { Fragment, useRef, type FragmentInstance } from "react";

export function Endereco() {
  const grupo = useRef<FragmentInstance>(null);

  return (
    <>
      <button onClick={() => grupo.current?.focus()}>Editar endereço</button>

      <Fragment ref={grupo}>
        <p>Preencha o endereço de entrega:</p>
        <input name="rua" aria-label="Rua" />
        <input name="numero" aria-label="Número" />
      </Fragment>
    </>
  );
}
```

O `focus()` procura o **primeiro elemento que aceita foco**, mesmo que esteja aninhado. Aqui, é o campo da rua.

## Saber quando apareceu

```tsx
function Visto({ aoVer, children }: VistoProps) {
  const grupo = useRef<FragmentInstance>(null);

  useEffect(() => {
    const alvo = grupo.current;
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((entrada) => entrada.isIntersecting)) aoVer();
    });

    alvo?.observeUsing(observador);
    return () => alvo?.unobserveUsing(observador);
  }, [aoVer]);

  return <Fragment ref={grupo}>{children}</Fragment>;
}
```

O `Visto` observa qualquer conteúdo sem saber o que é e sem envolvê-lo em uma `<div>`.

## O que dá para fazer

- **Foco:** `focus`, `focusLast` e `blur`.
- **Eventos:** `addEventListener` e `removeEventListener`, em todos os filhos diretos.
- **Observar:** `observeUsing` e `unobserveUsing`.
- **Medir:** `getClientRects`.
- **Rolar:** `scrollIntoView`.

> [!atencao] A forma curta não aceita ref
>
> `<>…</>` não recebe nenhuma prop. Escreva `<Fragment ref={…}>`, como já se faz com a `key`.

> [!sim] Para quem é
>
> Principalmente para quem cria **componentes genéricos**. Se você pode pôr a ref direto no elemento, faça isso: é mais simples.
