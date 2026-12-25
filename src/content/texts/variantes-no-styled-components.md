> [!analogia] O cardápio
>
> Cliente não descreve o prato ingrediente por ingrediente: escolhe **"o número 3"**. A cozinha tem uma lista fechada, e o que não está nela não sai.

## Com um objeto

```tsx-vivo
import styled, { css } from "styled-components";

const cores = {
  principal: css`background: #0b7a5b; color: white;`,
  neutro: css`background: #e3e8ec; color: #1b2430;`,
  perigo: css`background: #b3261e; color: white;`,
};

const Botao = styled.button<{ $cor?: keyof typeof cores }>`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  ${({ $cor = "principal" }) => cores[$cor]}
`;

export function Exemplo() {
  return (
    <>
      <Botao>Salvar</Botao> <Botao $cor="neutro">Voltar</Botao>{" "}
      <Botao $cor="perigo">Excluir</Botao>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD dANsFK">Salvar</button> <button class="sc-bdnzsD cfKVCC">Voltar</button> <button class="sc-bdnzsD eAGues">Excluir</button>
```

```css-oculto
.dANsFK{padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;}
.cfKVCC{padding:10px 20px;border:none;border-radius:6px;background:#e3e8ec;color:#1b2430;}
.eAGues{padding:10px 20px;border:none;border-radius:6px;background:#b3261e;color:white;}
```

`keyof typeof cores` faz o editor sugerir só as três opções. Escrever `$cor="roxo"` é erro antes de rodar.

## Com atributos `data-`

```tsx
const Botao = styled.button`
  padding: 10px 20px;
  background: #0b7a5b;
  color: white;

  &[data-tamanho="grande"] { padding: 16px 32px; }
  &[data-cor="perigo"] { background: #b3261e; }
`;

<Botao data-cor="perigo" data-tamanho="grande">Excluir</Botao>
```

| | Objeto com `css` | Atributo `data-` |
| --- | --- | --- |
| Classes geradas | Uma por combinação usada | Uma só |
| Função rodando a cada renderização | Sim | Não |
| O TypeScript confere os valores | Sim | Só se você envolver em um componente |
| Bom em Server Components | Funciona | É o recomendado |

> [!sim] Nomes pela função
>
> `perigo` continua certo se o vermelho virar laranja. `vermelho` vira mentira no código.
