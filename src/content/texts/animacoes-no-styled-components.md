> [!analogia] A coreografia com nome
>
> O `keyframes` escreve a coreografia: começa assim, termina assim. O componente diz **quem** dança, por quanto tempo e quantas vezes.

```tsx-vivo
import styled, { keyframes } from "styled-components";

const surgir = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

const girar = keyframes`
  to { transform: rotate(1turn); }
`;

const Aviso = styled.p`
  padding: 12px;
  border-radius: 8px;
  background: #e6f4ef;
  animation: ${surgir} 600ms ease-out;

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Carregando = styled.span`
  display: block;
  width: 28px;
  height: 28px;
  border: 4px solid #c9d2da;
  border-top-color: #0b7a5b;
  border-radius: 50%;
  animation: ${girar} 900ms linear infinite;

  @media (prefers-reduced-motion: reduce) { animation-duration: 4s; }
`;

export function Exemplo() {
  return (
    <>
      <Aviso>Pedido enviado!</Aviso>
      <Carregando role="status" aria-label="Carregando" />
    </>
  );
}
```
```html-oculto
<p class="sc-bdnzsD hYYWsg">Pedido enviado!</p><span role="status" aria-label="Carregando" class="sc-gtstiM jbtWmw"></span>
```

```css-oculto
@keyframes hqJmku{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:none;}}
@keyframes kANCFv{to{transform:rotate(1turn);}}
.hYYWsg{padding:12px;border-radius:8px;background:#e6f4ef;animation:hqJmku 600ms ease-out;}
@media (prefers-reduced-motion: reduce){.hYYWsg{animation:none;}}
.jbtWmw{display:block;width:28px;height:28px;border:4px solid #c9d2da;border-top-color:#0b7a5b;border-radius:50%;animation:kANCFv 900ms linear infinite;}
@media (prefers-reduced-motion: reduce){.jbtWmw{animation-duration:4s;}}
```

> [!nao] `keyframes` em um texto comum
>
> ```tsx
> const animacao = `${surgir} 600ms`;        // erro
> const animacao = css`${surgir} 600ms`;     // certo
> ```
>
> A biblioteca só cria a animação quando a encontra em um `styled` ou em um `css`.

## Quando usar outra ferramenta

| Você precisa de | Use |
| --- | --- |
| Entrar, girar, pulsar | `keyframes` |
| Suavizar uma mudança de estado | [Transição](/conceitos/transicoes-no-styled-components) |
| Animar a **saída** de um elemento que o React remove | Motion ou React Spring |
| Física, arrastar, sequência longa | Motion ou React Spring |

Veja [Animações em React](/conceitos/animacoes-em-react).
