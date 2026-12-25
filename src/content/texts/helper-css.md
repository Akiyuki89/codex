> [!analogia] O molho pronto na geladeira
>
> Em vez de repetir a receita do molho em cada prato, você deixa um pote pronto. O `css` é o pote: sozinho não é um prato, mas entra em qualquer um.

```tsx-vivo
import styled, { css } from "styled-components";

const focoVisivel = css`
  &:focus-visible {
    outline: 3px solid #0b7a5b;
    outline-offset: 2px;
  }
`;

const Botao = styled.button<{ $perigo?: boolean }>`
  padding: 10px 20px;
  border: 2px solid #0b7a5b;
  border-radius: 6px;
  background: white;
  color: #0b7a5b;
  ${focoVisivel}

  ${(props) =>
    props.$perigo &&
    css`
      border-color: #b3261e;
      background: #b3261e;
      color: white;
    `}
`;

export function Exemplo() {
  return (
    <>
      <Botao>Cancelar</Botao> <Botao $perigo>Excluir conta</Botao>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD bWsJeE">Cancelar</button> <button class="sc-bdnzsD SqEYp">Excluir conta</button>
```

```css-oculto
.bWsJeE{padding:10px 20px;border:2px solid #0b7a5b;border-radius:6px;background:white;color:#0b7a5b;}
.bWsJeE:focus-visible{outline:3px solid #0b7a5b;outline-offset:2px;}
.SqEYp{padding:10px 20px;border:2px solid #0b7a5b;border-radius:6px;background:white;color:#0b7a5b;border-color:#b3261e;background:#b3261e;color:white;}
.SqEYp:focus-visible{outline:3px solid #0b7a5b;outline-offset:2px;}
```

Três linhas mudam com **uma** pergunta. Use Tab para ver o foco.

## Quando ele é obrigatório

```tsx
// Errado: a função interna vira texto no CSS
${(p) => p.$ativo && `color: ${(q) => q.theme.cor};`}

// Certo: o css sabe o que fazer com ela
${(p) => p.$ativo && css`color: ${(q) => q.theme.cor};`}
```

> [!sim] Na dúvida, use
>
> Para um texto simples, sem nada dinâmico, as crases comuns bastam. Com `css`, funciona sempre, e o editor ainda colore o trecho.
