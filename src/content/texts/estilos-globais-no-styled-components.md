> [!analogia] A pintura das paredes
>
> Os componentes são os móveis, cada um com a sua cor. O estilo global é a parede e o piso: vale para a casa toda e você define **uma vez**, antes de mobiliar.

## Como usar

```tsx App.tsx
import { createGlobalStyle } from "styled-components";

const EstiloGlobal = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  body {
    margin: 0;
    font-family: system-ui, sans-serif;
    line-height: 1.5;
  }

  img { max-width: 100%; height: auto; }
  button, input, select, textarea { font: inherit; }
`;

export function App() {
  return (
    <>
      <EstiloGlobal />
      <Paginas />
    </>
  );
}
```

Ele aceita o tema, como qualquer outro: `${({ theme }) => theme.cores.fundo}`. Nesse caso, precisa estar **dentro** do `ThemeProvider`.

> [!dominio] E aquele reset com sessenta tags?
>
> A lista enorme, que zera margem e fonte de `html, body, div, span, applet...`, é de 2011 e apaga até o que era útil, como o negrito do `<strong>`. Um [reset pequeno](/conceitos/reset-css), como o de cima, basta hoje.

## O que vai aqui?

| Vai no global | Vai no componente |
| --- | --- |
| Reset e `box-sizing` | Cor do botão |
| Fonte do `body` | Tamanho do título do cartão |
| Variáveis CSS do tema | Espaço entre os itens |

> [!nao] `@import` de fonte aqui dentro
>
> Ele falha em silêncio em produção. Use `<link>` no HTML ou o [carregamento de fontes](/conceitos/fontes-web) do seu framework.
