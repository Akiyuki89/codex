> [!analogia] Provar a comida, e não a receita
>
> O teste bom prova o prato: o botão existe, clica, fica desativado. Conferir cada linha do CSS é ler a receita de novo: ela pode estar igual, e o prato, queimado.

## Preparar

```bash
npm install --save-dev vitest jsdom @testing-library/react jest-styled-components
```

```ts vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["jest-styled-components"],
  },
});
```

## Com o tema

```tsx teste-utils.tsx
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { ThemeProvider } from "styled-components";
import { tema } from "./tema";

export const renderComTema = (tela: ReactElement) =>
  render(<ThemeProvider theme={tema}>{tela}</ThemeProvider>);
```

## Escrever o teste

```tsx Botao.test.tsx
import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Botao } from "./Botao";
import { renderComTema } from "./teste-utils";

it("a variante de perigo usa a cor de perigo", () => {
  renderComTema(<Botao $cor="perigo">Excluir</Botao>);
  expect(screen.getByRole("button", { name: "Excluir" })).toHaveStyleRule("background", "#b3261e");
});
```

> [!atencao] Snapshot de tudo
>
> Um arquivo enorme com todo o CSS quebra a cada ajuste de espaço, e o time aprende a aprovar sem ler. Use em poucos componentes, e pequenos.
