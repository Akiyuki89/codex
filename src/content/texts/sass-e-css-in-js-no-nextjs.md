> [!definicao]
>
> **Sass** é um CSS com recursos a mais, traduzido no build. **CSS-in-JS** é escrever o CSS dentro do JavaScript, e em várias bibliotecas ele é criado **enquanto a página é desenhada**.

> [!analogia] A tinta da parede
>
> Você pode comprar a tinta **já misturada** na loja: chega em casa e é só passar. Ou pode misturar os pigmentos **na sala**, com a visita já sentada. A cor sai igual. Só que, no segundo jeito, a visita olha uma parede branca enquanto você mexe o balde.

```animacao
tinta-na-parede-nextjs
```

## Sass

Instale e use. Não há nada a configurar:

```bash
npm install -D sass
```

```css app/_tema.scss
$brasa: #b4430d;

@mixin caixa {
  border: 1px solid $brasa;
  padding: 16px;
}
```

```css app/cartao.module.scss
@use "tema";

.cartao {
  @include tema.caixa;

  &:hover {
    background: rgb(180 67 13 / 0.1);
  }
}
```

```tsx app/page.tsx
import estilos from "./cartao.module.scss";
import { Botao } from "./botao";

export default function Page() {
  return (
    <main className={estilos.cartao}>
      <Botao>Pedir</Botao>
    </main>
  );
}
```

O arquivo `.module.scss` segue a mesma regra do [CSS Module](/conceitos/css-modules-no-nextjs): nome único por componente. A trilha de Sass ensina [variáveis](/conceitos/variaveis-no-sass), [mixins](/conceitos/mixins-no-sass) e o resto.

> [!sim] Antes de instalar
>
> Variáveis e aninhamento já existem no CSS comum, em todos os navegadores atuais. Instale o Sass se você precisa de *mixins*, laços ou se o projeto já usa.

## CSS-in-JS: o caso do styled-components

A biblioteca cria as regras de CSS durante o desenho. O servidor precisa **recolher** essas regras e colocá-las no HTML. Isso é o trabalho do **registro**:

```tsx app/registro.tsx
"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useState } from "react";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";

export function RegistroDeEstilos({ children }: { children: React.ReactNode }) {
  const [folha] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const estilos = folha.getStyleElement();
    folha.instance.clearTag();
    return <>{estilos}</>;
  });

  if (typeof window !== "undefined") return <>{children}</>;
  return <StyleSheetManager sheet={folha.instance}>{children}</StyleSheetManager>;
}
```

```tsx app/layout.tsx
import { RegistroDeEstilos } from "./registro";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <RegistroDeEstilos>{children}</RegistroDeEstilos>
      </body>
    </html>
  );
}
```

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  compiler: { styledComponents: true },
};

export default nextConfig;
```

E o componente, que precisa de `"use client"`:

```tsx app/botao.tsx
"use client";

import styled from "styled-components";

export const Botao = styled.button`
  background: #b4430d;
  color: white;
  padding: 8px 16px;
`;
```

Para saber se funcionou, olhe o HTML do servidor. O estilo tem de estar lá:

```bash
curl -s http://localhost:3000 | grep -o '<style[^>]*styled[^<]*'
```

```text
<style data-styled="" data-styled-version="6.7.0">.iWsLhs{background:#b4430d;color:white;padding:8px 16px;}/*!sc*/
```

Se não estiver, a página aparece sem estilo por um instante e depois “pula”. Esse defeito se chama FOUC (*flash of unstyled content*).

## Qual escolher hoje

| Ferramenta | Quando o CSS é criado | Server Component |
| --- | --- | --- |
| CSS Modules, Tailwind, Sass | No build | Sim |
| vanilla-extract, Panda, StyleX | No build, escrito em TypeScript | Sim |
| styled-components | Durante o desenho | Não: precisa de `"use client"` |

> [!nao] Começar um projeto novo com CSS criado durante o desenho
>
> Cada componente com estilo vira Client Component e manda JavaScript a mais. Para projeto novo, prefira a que resolve no build. Para um projeto antigo, o registro acima deixa você migrar com calma.

> [!atencao] O registro não transforma o site em cliente
>
> O `RegistroDeEstilos` é um Client Component em volta de tudo, mas as páginas chegam como `children`. Elas [continuam sendo Server Components](/conceitos/provedores-de-contexto-no-nextjs). Só os componentes que chamam `styled` precisam da diretiva.
