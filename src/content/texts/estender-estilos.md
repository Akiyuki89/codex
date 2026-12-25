> [!analogia] A capa por cima
>
> Você não refaz o casaco: veste uma capa por cima. O casaco continua ali, e a capa cobre o que precisa.

## A partir de outro estilizado

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
`;

const BotaoRedondo = styled(Botao)`
  border-radius: 99px;
  background: #5b3fa0;
`;

export function Exemplo() {
  return (
    <>
      <Botao>Comum</Botao> <BotaoRedondo>Redondo</BotaoRedondo>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD jAjoqA">Comum</button> <button class="sc-bdnzsD sc-gtstiM jAjoqA dkplvO">Redondo</button>
```

```css-oculto
.jAjoqA{padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;}
.dkplvO{border-radius:99px;background:#5b3fa0;}
```

O `padding` e a cor do texto vieram do primeiro.

## A partir de um componente seu

O `styled()` entrega a classe pela prop `className`. **Quem recebe precisa colocá-la na tag:**

```tsx
interface AvisoProps {
  className?: string;
  children: React.ReactNode;
}

function Aviso({ className, children }: AvisoProps) {
  return <p className={className}>{children}</p>;
}

const AvisoGrande = styled(Aviso)`
  font-size: 24px;
`;
```

> [!nao] Estilizei e nada mudou
>
> Quase sempre é isto: o componente não repassa o `className`. Vale também para os de bibliotecas: se eles não aceitam, `styled()` não tem onde se prender.

## A partir de uma biblioteca

```tsx
import Link from "next/link";
import styled from "styled-components";

const LinkDoMenu = styled(Link)`
  color: inherit;
  text-decoration: none;

  &:hover { text-decoration: underline; }
`;
```

> [!sim] Estender ou criar variante?
>
> **Estenda** quando o novo é outra coisa, com nome próprio. Use [variantes](/conceitos/variantes-no-styled-components) quando é o mesmo botão em outra cor.
