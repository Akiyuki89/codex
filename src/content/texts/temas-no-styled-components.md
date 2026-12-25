> [!analogia] O manual da franquia
>
> Toda loja da rede usa a mesma cor e a mesma letra, porque todas consultam o **mesmo manual**. Trocou o manual, todas mudam, sem ninguém visitar loja por loja.

```animacao
styled-tema
```

## Na prática

```tsx-vivo
import styled, { ThemeProvider } from "styled-components";

const tema = {
  cores: { marca: "#0b7a5b", marcaEscura: "#08634a", sobreMarca: "white" },
  fontes: { titulo: "Georgia, serif" },
};

const Botao = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: ${({ theme }) => theme.cores.marca};
  color: ${({ theme }) => theme.cores.sobreMarca};
  font-family: ${({ theme }) => theme.fontes.titulo};

  &:hover { background: ${({ theme }) => theme.cores.marcaEscura}; }
`;

export function Exemplo() {
  return (
    <ThemeProvider theme={tema}>
      <Botao>Botão com o tema</Botao>
    </ThemeProvider>
  );
}
```
```html-oculto
<button class="sc-bdnzsD gfckdk">Botão com o tema</button>
```

```css-oculto
.gfckdk{padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;font-family:Georgia,serif;}
.gfckdk:hover{background:#08634a;}
```

Com TypeScript, declare o formato do tema uma vez, ou `theme.cores` acusa erro: veja [TypeScript](/conceitos/tipos-no-styled-components).

O `ThemeProvider` vai **uma vez**, em volta da aplicação. Por dentro, ele usa o [contexto do React](/conceitos/introducao-ao-contexto).

## Fora do CSS

```tsx
import { useTheme } from "styled-components";

function Grafico() {
  const tema = useTheme();
  return <Linha cor={tema.cores.marca} />;
}
```

## Um tema dentro do outro

Um segundo `ThemeProvider` troca só o que está dentro dele. Ele pode receber uma função, com o tema de fora:

```tsx
<ThemeProvider
  theme={(externo) => ({
    ...externo,
    cores: { ...externo.cores, marca: "#5b3fa0" },
  })}
>
  <Promocao />
</ThemeProvider>
```

> [!sim] Nomes pela função
>
> `theme.cores.perigo` sobrevive a uma troca de identidade visual. `theme.cores.vermelho` não.

> [!nao] Criar o objeto na hora
>
> `<ThemeProvider theme={{ cores }}>` cria um objeto novo a cada renderização, e todos os componentes recalculam o estilo. Declare fora ou use `useMemo`.

> [!atencao] Server Components
>
> Eles não têm contexto, então `props.theme` chega vazio. Para Next.js com App Router, use o tema com [variáveis CSS](/conceitos/tema-claro-e-escuro-no-styled-components).
