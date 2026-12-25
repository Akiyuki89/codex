> [!analogia] "Eu"
>
> O `&` é o componente falando dele mesmo. `&:hover` é "eu, com o mouse em cima". `& + &` é "eu, logo depois de outro igual a mim".

```tsx-vivo redimensionar
import styled from "styled-components";

const Cartao = styled.article`
  padding: 12px;
  border: 1px solid #c9d2da;
  border-radius: 8px;

  &:hover { border-color: #0b7a5b; }     /* eu, com o mouse em cima */
  & + & { margin-top: 8px; }             /* eu, depois de outro cartão */
  h3 { margin: 0; color: #0b7a5b; }      /* um filho meu */

  @media (width >= 500px) { padding: 24px; }
`;

export function Exemplo() {
  return (
    <>
      <Cartao><h3>Plano básico</h3>Para começar.</Cartao>
      <Cartao><h3>Plano completo</h3>Para o time todo.</Cartao>
    </>
  );
}
```
```html-oculto
<article class="sc-bdnzsD iwwhku"><h3>Plano básico</h3>Para começar.</article><article class="sc-bdnzsD iwwhku"><h3>Plano completo</h3>Para o time todo.</article>
```

```css-oculto
.iwwhku{padding:12px;border:1px solid #c9d2da;border-radius:8px;}
.iwwhku:hover{border-color:#0b7a5b;}
.sc-bdnzsD+.sc-bdnzsD{margin-top:8px;}
.iwwhku h3{margin:0;color:#0b7a5b;}
@media (width >= 500px){.iwwhku{padding:24px;}}
```

## Com e sem o &

| Você escreve | Quem recebe |
| --- | --- |
| `&:hover` | O componente |
| `:hover` | **Qualquer filho** com o mouse em cima |
| `&.ativo` | O componente, se também tiver a classe `ativo` |
| `.escuro &` | O componente, dentro de `.escuro` |
| `&&` | O componente, com o dobro de [especificidade](/conceitos/especificidade) |

> [!atencao] Mudou da versão 5 para a 6
>
> Na 5, `:hover` sem o `&` funcionava como `&:hover`. Na 6, não. É a causa mais comum de "o hover sumiu depois que atualizei".

> [!nao] Recriar o CSS inteiro ali dentro
>
> Um componente que estiliza `h3`, `p`, `ul li a` e `.icone` voltou a ser uma folha de estilos solta. Se o título tem estilo próprio, crie `const Titulo = styled.h3`.
