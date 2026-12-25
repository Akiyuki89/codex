> [!analogia] Repintar ou trocar a lâmpada
>
> Trocar o objeto do tema é **repintar** cada móvel. Trocar variáveis CSS é **trocar a lâmpada**: os móveis são os mesmos, e tudo muda de cor de uma vez.

## 1. Trocar o objeto

```tsx
const claro = { fundo: "white", texto: "#1b2430" };
const escuro = { fundo: "#10151d", texto: "#f5f7fa" };

function App() {
  const [noite, setNoite] = useState(false);

  return (
    <ThemeProvider theme={noite ? escuro : claro}>
      <button onClick={() => setNoite(!noite)}>Trocar tema</button>
      <Paginas />
    </ThemeProvider>
  );
}
```

Bom para aplicações pequenas, só no navegador.

## 2. Variáveis CSS com `createTheme`

```tsx-vivo
import styled, { createGlobalStyle, createTheme } from "styled-components";

const tema = createTheme({
  cores: { fundo: "#ffffff", texto: "#1b2430", marca: "#0b7a5b" },
});
const { cores } = tema.vars;       // os nomes: --sc-cores-fundo...

const TemaEscuro = createGlobalStyle`
  [data-tema="escuro"] {
    ${cores.fundo}: #10151d;
    ${cores.texto}: #f5f7fa;
    ${cores.marca}: #67f5c5;
  }
`;

const Cartao = styled.div`
  padding: 16px;
  margin-bottom: 8px;
  border: 2px solid ${tema.cores.marca};
  border-radius: 8px;
  background: ${tema.cores.fundo};
  color: ${tema.cores.texto};
`;

export function Exemplo() {
  return (
    <>
      <TemaEscuro />
      <Cartao>Tema claro</Cartao>
      <div data-tema="escuro">
        <Cartao>Tema escuro, com o mesmo componente</Cartao>
      </div>
    </>
  );
}
```
```html-oculto
<div class="sc-bdnzsD hlYNhp">Tema claro</div><div data-tema="escuro"><div class="sc-bdnzsD hlYNhp">Tema escuro, com o mesmo componente</div></div>
```

```css-oculto
[data-tema="escuro"]{--sc-cores-fundo:#10151d;--sc-cores-texto:#f5f7fa;--sc-cores-marca:#67f5c5;}
.hlYNhp{padding:16px;margin-bottom:8px;border:2px solid var(--sc-cores-marca, #0b7a5b);border-radius:8px;background:var(--sc-cores-fundo, #ffffff);color:var(--sc-cores-texto, #1b2430);}
```

`tema.cores.marca` vira `var(--sc-cores-marca, #0b7a5b)`. O valor claro é a **reserva**: vale enquanto ninguém definir a variável. No projeto, o `data-tema` vai no `<html>`.

> [!atencao] É texto, e não número
>
> Não faça conta com esses valores no JavaScript. `tema.espaco.medio + 4` junta textos e quebra. Use `calc()` no CSS.

## Qual escolher?

| | Trocar o objeto | Variáveis CSS |
| --- | --- | --- |
| Quem troca | O React, componente por componente | O navegador |
| Server Components | Não funciona | Funciona |
| Segue o sistema sem JavaScript | Não | Sim, com `prefers-color-scheme` |
| Usar o valor em contas no JavaScript | Sim | Não |

> [!nao] A piscada branca
>
> Se a escolha da pessoa só é lida depois que o React inicia, a página abre clara e escurece. O passo a passo para evitar está em [Tokens e tema escuro](/conceitos/tokens-e-tema-escuro).
