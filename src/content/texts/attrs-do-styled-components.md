> [!analogia] O crachá que já vem preso no uniforme
>
> Todo uniforme de segurança já vem com o crachá costurado. Ninguém precisa lembrar de colocar. O `attrs` costura o crachá.

## Atributo fixo

```tsx-vivo
import styled from "styled-components";

const CampoDeSenha = styled.input.attrs({
  type: "password",
  autoComplete: "current-password",
})`
  padding: 10px;
  border: 1px solid #767676;
  border-radius: 6px;
`;

export function Exemplo() {
  return <CampoDeSenha aria-label="Senha" placeholder="Sua senha" />;
}
```
```html-oculto
<input aria-label="Senha" placeholder="Sua senha" type="password" autoComplete="current-password" class="sc-bdnzsD bLbscq"/>
```

```css-oculto
.bLbscq{padding:10px;border:1px solid #767676;border-radius:6px;}
```

## Um padrão que pode mudar

```tsx
const Botao = styled.button.attrs<{ type?: "button" | "submit" }>((props) => ({
  type: props.type ?? "button",
}))`
  padding: 10px 20px;
`;

<Botao>Abrir</Botao>                 // type="button"
<Botao type="submit">Enviar</Botao>   // type="submit"
```

> [!atencao] O `attrs` vence
>
> Com o objeto fixo, `<CampoDeSenha type="text">` continua sendo `password`. Se a pessoa deve poder trocar, use a função com `??`.

> [!dominio] Por que um botão precisa de `type`?
>
> Dentro de um `<form>`, um `<button>` sem `type` **envia o formulário**. Definir `button` como padrão evita um bug clássico.

## Um valor que muda o tempo todo

```tsx
const Cursor = styled.div.attrs<{ $x: number; $y: number }>((props) => ({
  style: { transform: `translate(${props.$x}px, ${props.$y}px)` },
}))`
  position: fixed;
  width: 20px;
  height: 20px;
`;
```

O `style` vai direto para o elemento, sem criar uma classe nova a cada movimento.
