> [!analogia] O bolo com cobertura à escolha
>
> A receita é uma só. Em um ponto está escrito "cobertura: **a que o cliente pedir**". Quem pede é a prop. A massa não muda.

```animacao
styled-interpolacao
```

## Na prática

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button<{ $principal?: boolean }>`
  padding: 10px 20px;
  border: 2px solid #0b7a5b;
  border-radius: 6px;
  cursor: pointer;
  background: ${(props) => (props.$principal ? "#0b7a5b" : "white")};
  color: ${(props) => (props.$principal ? "white" : "#0b7a5b")};

  &:hover {
    background: ${(props) => (props.$principal ? "#08634a" : "#e6f4ef")};
  }
`;

export function Exemplo() {
  return (
    <>
      <Botao $principal>Principal</Botao> <Botao>Secundário</Botao>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD fOasLX">Principal</button> <button class="sc-bdnzsD hzBiwx">Secundário</button>
```

```css-oculto
.fOasLX{padding:10px 20px;border:2px solid #0b7a5b;border-radius:6px;cursor:pointer;background:#0b7a5b;color:white;}
.fOasLX:hover{background:#08634a;}
.hzBiwx{padding:10px 20px;border:2px solid #0b7a5b;border-radius:6px;cursor:pointer;background:white;color:#0b7a5b;}
.hzBiwx:hover{background:#e6f4ef;}
```

> [!atencao] Você vai ver exemplos sem o `$`
>
> `<Botao primary>` era comum. Hoje, escreva `$principal`, para a prop não ir parar no HTML. O motivo está em [Props transientes](/conceitos/props-transientes).

## O que cabe em `${ }`

| Você coloca | O que sai |
| --- | --- |
| Uma variável: `${cor}` | O valor |
| Uma função: `${(p) => p.$cor}` | O que ela devolver, com as props atuais |
| Um trecho opcional: `${(p) => p.$largo && "width: 100%;"}` | O trecho, ou nada |
| Outro componente estilizado: `${Icone}` | O [seletor dele](/conceitos/componente-como-seletor) |

> [!nao] O zero aparece
>
> `${(p) => p.$itens && "color: red;"}` com `$itens={0}` escreve um `0` solto no CSS e pode estragar a linha seguinte. Compare de verdade: `p.$itens > 0 && ...`.

> [!sim] Repetiu a pergunta três vezes?
>
> Quatro linhas perguntando `$principal ?` pedem um bloco só, com o [helper css](/conceitos/helper-css), ou [variantes](/conceitos/variantes-no-styled-components).
