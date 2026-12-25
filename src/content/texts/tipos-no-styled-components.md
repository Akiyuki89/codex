> [!analogia] A tomada com encaixe
>
> O tipo é o formato da tomada: o plugue errado nem entra. Você descobre na hora de ligar, e não depois do curto.

## Props

```tsx
const Botao = styled.button<{ $largo?: boolean }>`
  width: ${({ $largo }) => ($largo ? "100%" : "auto")};
`;

<Botao $largo disabled>Salvar</Botao>   // disabled já vem do <button>
```

Só declare o que é **seu**. `onClick`, `type` e os outros já são conhecidos.

## O tema

Por padrão, `theme` não tem forma nenhuma. Descreva uma vez, a partir do próprio objeto:

```ts tema.ts
export const tema = {
  cores: { marca: "#0b7a5b", perigo: "#b3261e" },
  espaco: { pequeno: "8px", medio: "16px" },
};

export type Tema = typeof tema;
```

```ts styled.d.ts
import "styled-components";
import type { Tema } from "./tema";

declare module "styled-components" {
  export interface DefaultTheme extends Tema {}
}
```

Agora `theme.cores.` abre a lista de cores no editor, e um nome errado é erro na compilação.

> [!atencao] O arquivo precisa ser visto
>
> O `styled.d.ts` deve estar dentro do que o `include` do `tsconfig.json` alcança. Se `theme.cores` continua dando erro, comece por aí.

## Exportar as props de um componente

```tsx
import type { ComponentProps } from "react";

type BotaoProps = ComponentProps<typeof Botao>;
```

> [!nao] Vindo da versão 5?
>
> Remova o pacote antigo, ou os dois conjuntos de tipos brigam: `npm uninstall @types/styled-components`.
