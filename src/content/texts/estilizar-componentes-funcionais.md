> [!analogia] Blocos já pintados
>
> Os componentes estilizados são blocos de montar que já vêm coloridos. O seu componente é a **construção**: decide quais blocos usar, em que ordem e com qual conteúdo.

## Em um componente funcional

```tsx-vivo
import styled from "styled-components";

const Cartao = styled.section`
  padding: 20px;
  border-radius: 8px;
  background: #f4f7f6;
  box-shadow: 0 2px 6px rgb(0 0 0 / 0.15);
`;

const Titulo = styled.h2`
  margin: 0 0 8px;
  font-size: 20px;
`;

interface PerfilProps {
  nome: string;
  cargo: string;
}

export function Perfil({ nome, cargo }: PerfilProps) {
  return (
    <Cartao>
      <Titulo>{nome}</Titulo>
      {cargo}
    </Cartao>
  );
}
```
```html-oculto
<section class="sc-bdnzsD oqqkR"><h2 class="sc-gtstiM gUNcdq">Ada Lovelace</h2>Programadora</section>
```

```css-oculto
.oqqkR{padding:20px;border-radius:8px;background:#f4f7f6;box-shadow:0 2px 6px rgb(0 0 0 / 0.15);}
.gUNcdq{margin:0 0 8px;font-size:20px;}
```

## Em um componente de classe

Muda só a casca. Os componentes estilizados são os mesmos:

```tsx
import { Component } from "react";

class Perfil extends Component<PerfilProps> {
  render() {
    return (
      <Cartao>
        <Titulo>{this.props.nome}</Titulo>
        {this.props.cargo}
      </Cartao>
    );
  }
}
```

> [!atencao] Onde você ainda encontra classes
>
> Em projetos antigos. O React continua aceitando, mas código novo usa [componentes funcionais](/conceitos/componentes-e-props), com hooks.

## Quem faz o quê

| | Estilizado (`Cartao`) | O seu (`Perfil`) |
| --- | --- | --- |
| Cor, espaço, borda | ✓ | |
| Buscar dados e guardar estado | | ✓ |
| Regra de negócio | | ✓ |
| Pode ser reaproveitado em qualquer tela | ✓ | Às vezes |

> [!nao] `StyledDiv`, `StyledDiv2`, `Wrapper3`
>
> O nome é a documentação. `Cartao`, `Rodape` e `ListaDePrecos` explicam o JSX sozinhos.
