## O que são refs?

> [!definicao]
>
> Uma **ref** é uma caixinha que o componente guarda entre as renderizações e que **não atualiza a tela** quando muda. O uso mais comum é alcançar um elemento do DOM.

O valor fica na propriedade `current`.

## Acessar um elemento

São três passos: criar, associar e usar.

```tsx
import { useRef } from "react";

export function Busca() {
  const campo = useRef<HTMLInputElement>(null); // 1. cria

  return (
    <>
      <input ref={campo} aria-label="Buscar" /> {/* 2. associa */}
      <button onClick={() => campo.current?.focus()}>Buscar</button> {/* 3. usa */}
    </>
  );
}
```

Na primeira renderização, `current` ainda é `null`, porque o elemento não existe. Ele é preenchido no commit. Por isso, leia a ref em **eventos e efeitos**, nunca durante a renderização.

> [!sim] Bons motivos
>
> - Dar foco a um campo.
> - Rolar até um elemento.
> - Medir tamanho e posição.
> - Tocar ou pausar um vídeo.
> - Entregar o elemento a uma biblioteca que não é React.

> [!nao] Motivos ruins
>
> - Mudar cor, texto ou classe. Isso é trabalho de estado e props.
> - Abrir e fechar algo mexendo no `style` pelo elemento.

Se você altera por fora algo que o React também controla, a próxima renderização pode desfazer a sua mudança.

## Limpeza em refs — novidade do React 19

A ref também pode ser uma função. Ela recebe o elemento quando ele entra na tela e pode devolver a limpeza:

```tsx
<div
  ref={(elemento) => {
    if (!elemento) return;
    const observador = new ResizeObserver(() => console.log("Mudou de tamanho"));
    observador.observe(elemento);

    return () => observador.disconnect();
  }}
/>
```

## Em componentes de classe

O equivalente é o `createRef`:

```tsx
import { Component, createRef } from "react";

export class Busca extends Component {
  campo = createRef<HTMLInputElement>();

  render() {
    return (
      <>
        <input ref={this.campo} aria-label="Buscar" />
        <button onClick={() => this.campo.current?.focus()}>Buscar</button>
      </>
    );
  }
}
```

> [!atencao] Refs em texto foram removidas
>
> Código muito antigo escreve `ref="campo"` e lê `this.refs.campo`. Isso deixou de existir no React 19.
