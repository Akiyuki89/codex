> [!analogia] Carimbo ou caneta
>
> Para três opções fixas, faça **três carimbos**. Para escrever uma data diferente em cada folha, ninguém manda fazer 365 carimbos: deixa **um espaço em branco** e escreve com caneta. A variável CSS é o espaço em branco.

```animacao
styled-classe-ou-variavel
```

## Muitos valores: variável CSS

```tsx
// Uma classe para cada porcentagem
const Barra = styled.div<{ $valor: number }>`
  width: ${({ $valor }) => $valor}%;
`;
```

```tsx-vivo
import type { CSSProperties } from "react";
import styled from "styled-components";

// Uma classe só, para qualquer valor
const Barra = styled.div`
  width: var(--valor);
  height: 14px;
  margin: 8px 0;
  border-radius: 99px;
  background: #0b7a5b;
  transition: width 200ms;
`;

export function Progresso({ valor }: { valor: number }) {
  return <Barra style={{ "--valor": `${valor}%` } as CSSProperties} />;
}
```
```html-oculto
<div style="--valor:25%" class="sc-bdnzsD lorZJy"></div><div style="--valor:60%" class="sc-bdnzsD lorZJy"></div><div style="--valor:90%" class="sc-bdnzsD lorZJy"></div>
```

```css-oculto
.lorZJy{width:var(--valor);height:14px;margin:8px 0;border-radius:99px;background:#0b7a5b;transition:width 200ms;}
```

## O que mais pesa

| Problema | Correção |
| --- | --- |
| Componente declarado dentro de outro | Declare no topo do arquivo |
| `theme={{ ... }}` criado na hora | Objeto fora, ou `useMemo` |
| Posição do mouse em interpolação | [`attrs` com `style`](/conceitos/attrs-do-styled-components) |
| Variações fixas com função | [Atributos `data-`](/conceitos/variantes-no-styled-components) |
| Mil itens na tela | [Renderize só os visíveis](/conceitos/desempenho-de-renderizacao) |

> [!dominio] Vale trocar de biblioteca por isso?
>
> Quase nunca só por isso. A versão 6.4 passou a pular o cálculo quando o estilo não muda. Abra o Profiler do React e veja se o tempo está mesmo ali.
