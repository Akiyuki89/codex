## O que é?

> [!definicao]
>
> O **React Compiler** é uma ferramenta que roda no build e adiciona memorização sozinha. Ele faz o trabalho do `memo`, do `useMemo` e do `useCallback` por você.

A versão 1.0, estável, saiu em outubro de 2025.

## O que ele faz

```tsx Você escreve
function Lista({ itens, aoEscolher }: ListaProps) {
  const ativos = itens.filter((item) => item.ativo);

  return ativos.map((item) => (
    <Linha key={item.id} item={item} aoClicar={() => aoEscolher(item.id)} />
  ));
}
```

```tsx É como se fosse
function Lista({ itens, aoEscolher }: ListaProps) {
  const ativos = useMemo(() => itens.filter((i) => i.ativo), [itens]);
  // a função de cada linha e o JSX também são reaproveitados
}
```

Ele descobre as dependências lendo o código e consegue memorizar até depois de um `return` antecipado, onde um hook não poderia estar.

## Como ligar

```bash
npm install -D babel-plugin-react-compiler @rolldown/plugin-babel @babel/core
```

```ts vite.config.ts
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
};

export default nextConfig;
```

No Next.js, basta instalar o `babel-plugin-react-compiler`. No React DevTools, um componente compilado mostra o selo **Memo ✨**.

## A condição — seguir as regras

O compilador supõe que o componente é **puro** e que as regras dos hooks são respeitadas. Quando percebe que não, ele **pula** aquele componente e segue adiante.

> [!nao] Alterar o que veio de fora
>
> `props.itens.sort()` muda a lista de quem a passou. Com ou sem compilador, isso é um erro. Copie antes: `[...props.itens].sort()`.

O `eslint-plugin-react-hooks`, na configuração recomendada, mostra esses problemas. Dá para usá-lo **antes** de ligar o compilador.

## Preciso apagar os useMemo?

> [!sim] Em código novo
>
> Escreva sem memorização. Acrescente só quando precisar de um controle exato, como em uma dependência de efeito.

> [!atencao] Em código antigo
>
> Não saia removendo. Tirar um `useMemo` pode mudar o que o compilador gera. Remova aos poucos e teste.

## O que ele não resolve

- Uma lista com dez mil linhas na tela. Isso pede virtualização.
- Uma API lenta.
- Um contexto que muda toda hora.
- Um cálculo pesado que **precisa** ser refeito.

Para adotar aos poucos, o modo `compilationMode: "annotation"` compila só os componentes marcados com `"use memo"`. E `"use no memo"` deixa um de fora enquanto você investiga.
