> [!analogia] A porta com amortecedor
>
> Sem ele, a porta bate. Com ele, fecha devagar. A porta é a mesma, e o destino também: só o **caminho** ficou suave.

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
  cursor: pointer;
  transition: background-color 250ms ease, transform 250ms ease;

  &:hover {
    background-color: #5b3fa0;
    transform: translateY(-3px);
  }
`;

export function Exemplo() {
  return <Botao>Passe o mouse</Botao>;
}
```
```html-oculto
<button class="sc-bdnzsD kJefRu">Passe o mouse</button>
```

```css-oculto
.kJefRu{padding:12px 24px;border:none;border-radius:6px;background:#0b7a5b;color:white;cursor:pointer;transition:background-color 250ms ease,transform 250ms ease;}
.kJefRu:hover{background-color:#5b3fa0;transform:translateY(-3px);}
```

> [!nao] Um `useState` para saber do mouse
>
> ```tsx
> const [emCima, setEmCima] = useState(false);
>
> <Botao
>   onMouseEnter={() => setEmCima(true)}
>   onMouseLeave={() => setEmCima(false)}
>   style={{ backgroundColor: emCima ? "purple" : "green" }}
> />
> ```
>
> O `&:hover` já faz isso sozinho. Aqui, o React renderiza à toa, o `style` **vence** o CSS do componente, e quem usa teclado fica sem retorno.

## Quando o estado é do React

Um menu aberto ou fechado, sim, é estado da aplicação. Aí a prop entra, e o CSS suaviza:

```tsx
const Menu = styled.nav<{ $aberto: boolean }>`
  transform: translateX(${({ $aberto }) => ($aberto ? "0" : "-100%")});
  visibility: ${({ $aberto }) => ($aberto ? "visible" : "hidden")};
  transition: transform 250ms ease, visibility 250ms;
`;
```

> [!sim] O `visibility` não é enfeite
>
> Um menu só deslocado para fora da tela continua recebendo foco com Tab. Com `visibility: hidden`, ele sai do caminho.
