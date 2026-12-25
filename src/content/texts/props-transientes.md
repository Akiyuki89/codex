> [!analogia] O bilhete para a cozinha
>
> "Mesa 4, sem cebola" é um recado para o cozinheiro. Ele não deve ir **escrito no prato** do cliente. O `$` marca o recado interno.

```animacao
styled-prop-transiente
```

## A diferença

```tsx
<Botao largo>Salvar</Botao>     // React avisa: atributo "largo" não existe em <button>
<Botao $largo>Salvar</Botao>    // certo: só o estilo recebe
```

Dentro do CSS, use o nome completo: `props.$largo`.

## Quando usar

| Prop | Com `$`? | Por quê |
| --- | --- | --- |
| `$principal`, `$tamanho`, `$cor` | Sim | Só mudam o visual |
| `type`, `href`, `disabled`, `aria-label` | Não | O HTML precisa delas |
| `onClick` | Não | É um evento |

> [!atencao] Uma prop útil para os dois
>
> `disabled` deve ir para o HTML **e** pode mudar o estilo. Nesse caso, nem use a prop no CSS: o seletor `&:disabled` já resolve.

## O filtro geral

Migrando um projeto antigo, com centenas de props sem `$`? O `shouldForwardProp` decide o que passa, para a aplicação inteira:

```tsx
import isPropValid from "@emotion/is-prop-valid";
import { StyleSheetManager } from "styled-components";

<StyleSheetManager
  shouldForwardProp={(prop, alvo) => (typeof alvo === "string" ? isPropValid(prop) : true)}
>
  <App />
</StyleSheetManager>
```

Era o comportamento padrão da versão 5. Na 6, quem filtra é você.
