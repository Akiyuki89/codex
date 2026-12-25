## O que são?

> [!definicao]
>
> Um **evento sintético** é o objeto que o React entrega ao seu manipulador. Ele envolve o evento do navegador e oferece a mesma interface em todos eles.

```fluxo
A pessoa clica
O navegador cria o evento nativo
O React o embrulha em um evento sintético
O seu manipulador recebe o embrulho
```

O uso é igual ao de um evento comum. Os métodos `preventDefault()` e `stopPropagation()` e as propriedades `target`, `currentTarget` e `key` estão todos lá. O original fica em `nativeEvent`:

```tsx
<button
  onClick={(evento) => {
    console.log(evento.nativeEvent instanceof MouseEvent); // true
  }}
>
  Clique
</button>
```

## Sintéticos e nativos — lado a lado

| | Sintético | Nativo |
| --- | --- | --- |
| Quem cria | O React | O navegador |
| Como registrar | `onClick={fn}` no JSX | `addEventListener("click", fn)` |
| Remoção | Automática | Você remove |
| Onde usar | Elementos do seu componente | `window`, `document` e bibliotecas de fora |

O React não põe um ouvinte em cada botão. Ele registra os eventos **na raiz** da aplicação e descobre qual componente deve ser avisado.

## Diferenças de comportamento

Alguns eventos do React não são iguais aos de mesmo nome no navegador:

- **`onChange`:** dispara a cada tecla. No navegador, o `change` de um campo de texto só dispara quando ele perde o foco. O do React se parece com o `input`.
- **`onFocus` e `onBlur`:** no React, eles sobem para os elementos de fora. Os nativos `focus` e `blur` não sobem.
- **`onScroll`:** não sobe, como no navegador.

## Quando usar o evento nativo

Quando o alvo não é um elemento seu, como a janela. Registre em um efeito e **remova na limpeza**:

```tsx
import { useEffect } from "react";

function useTeclaEscape(aoFechar: () => void) {
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") aoFechar();
    }

    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);
}
```

> [!atencao] Informação antiga
>
> Você pode ler que é preciso chamar `evento.persist()` para usar o evento depois. Isso valia até o React 16. Desde o 17, o objeto não é reaproveitado, e o método não faz nada na web.
