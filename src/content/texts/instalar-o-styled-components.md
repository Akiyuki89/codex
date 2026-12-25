> [!analogia] A lâmpada e o interruptor com luzinha
>
> A biblioteca funciona sozinha, como uma lâmpada. O plugin é o interruptor com luzinha: não ilumina mais, mas ajuda você a achar as coisas no escuro.

## O essencial

```bash
npm install styled-components
```

Só isso. Importe e use:

```tsx App.tsx
import styled from "styled-components";

const Titulo = styled.h1`
  color: #0b7a5b;
`;

export default function App() {
  return <Titulo>Funcionou!</Titulo>;
}
```

## O plugin, com Vite

Sem ele, a classe no DevTools é algo como `sc-a1b2`. Com ele, `App__Titulo-sc-a1b2`:

```bash
npm install --save-dev @vitejs/plugin-react-swc @swc/plugin-styled-components
```

```ts vite.config.ts
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react({
      plugins: [["@swc/plugin-styled-components", { displayName: true, ssr: true }]],
    }),
  ],
});
```

> [!atencao] Erro de WebAssembly ao iniciar?
>
> A versão do plugin precisa combinar com a do SWC. A tabela de compatibilidade fica na página do pacote no npm.

No Next.js, o plugin já vem junto: é uma linha de configuração. Veja [Styled Components no Next.js](/conceitos/styled-components-no-nextjs).

## No editor

Instale a extensão **vscode-styled-components**. Sem ela, o CSS dentro das crases aparece como um texto cinza, sem sugestões.

> [!nao] Duas cópias da biblioteca
>
> Se uma dependência trouxer outra versão, os temas param de funcionar em parte da tela. Confira com `npm ls styled-components`: deve aparecer uma versão só.
