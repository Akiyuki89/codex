> [!analogia] O rosto do botão
>
> Um botão que nunca reage parece quebrado. Os estados são as expressões dele: "estou te vendo", "fui apertado", "agora não posso".

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button`
  margin-right: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
  cursor: pointer;

  &:hover { background: #08634a; }

  &:focus-visible {
    outline: 3px solid #5b3fa0;
    outline-offset: 3px;
  }

  &:active { transform: scale(0.97); }

  &:disabled {
    background: #c9d2da;
    color: #4a5560;
    cursor: not-allowed;
  }
`;

export function Exemplo() {
  return (
    <>
      <Botao>Mouse, clique e Tab</Botao>
      <Botao disabled>Desativado</Botao>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD kauSoW">Mouse, clique e Tab</button><button disabled="" class="sc-bdnzsD kauSoW">Desativado</button>
```

```css-oculto
.kauSoW{margin-right:8px;padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;cursor:pointer;}
.kauSoW:hover{background:#08634a;}
.kauSoW:focus-visible{outline:3px solid #5b3fa0;outline-offset:3px;}
.kauSoW:active{transform:scale(0.97);}
.kauSoW:disabled{background:#c9d2da;color:#4a5560;cursor:not-allowed;}
```

## O foco

> [!nao] `outline: none`
>
> Quem navega pelo teclado deixa de saber onde está. E trocar só por `box-shadow` também falha: no modo de alto contraste do Windows, as sombras somem. Use `outline`.

| | Quando aparece |
| --- | --- |
| `:focus` | Sempre que o elemento recebe foco, até com clique |
| `:focus-visible` | Quando o navegador julga útil, como na navegação por teclado |
| `:focus-within` | Quando algo **dentro** dele tem foco |

> [!sim] Desativado é com o atributo
>
> Use `disabled` no HTML e estilize com `&:disabled`. Uma prop `$desativado` muda só a cor: o botão continua funcionando.

> [!atencao] `:first-child` no Next.js
>
> Na versão 6, um componente estilizado no servidor coloca uma tag `<style>` ao lado do elemento, e ela conta como filho. O `:first-child` erra a conta. Use `:first-of-type`.
