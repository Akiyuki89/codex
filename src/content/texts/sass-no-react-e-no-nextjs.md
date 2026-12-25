> [!analogia] Tomada pronta
>
> O Vite e o Next.js já vêm com a tomada do Sass instalada na parede. Falta só ligar o aparelho: o pacote `sass`.

## React com Vite

```bash
npm create vite@latest meu-app -- --template react-ts
cd meu-app
npm install
npm install --save-dev sass
```

Não precisa mexer no `vite.config.ts`. Crie o arquivo e importe:

```scss Cartao.module.scss
@use "../styles/tokens";

.cartao {
  padding: 16px;
  border: 1px solid tokens.$marca;

  &:hover {
    border-width: 2px;
  }
}
```

```tsx Cartao.tsx
import styles from "./Cartao.module.scss";

export function Cartao() {
  return <article className={styles.cartao}>Olá, Sass!</article>;
}
```

```scss _tokens.scss
$marca: #0b7a5b;
```

O `.module.scss` é um [CSS Module](/conceitos/css-modules-no-react): a classe `cartao` recebe um nome único e não briga com a de outro componente.

> [!nao] Injetar variáveis em todos os arquivos
>
> A opção `additionalData` do Vite cola um trecho no começo de cada `.scss`. Parece prático, mas ninguém mais sabe de onde vem `$marca`, e os arquivos carregados com `@use` **não** recebem o trecho. Escreva o `@use` onde precisa.
>
> Tutoriais antigos ainda usam `@import` ali dentro. Ele está obsoleto: veja [Partials e @use](/conceitos/partials-e-use).

## Next.js

```bash
npm install --save-dev sass
```

Funciona igual, com `.scss` global no layout e `.module.scss` nos componentes. As opções ficam no `next.config.ts`:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  sassOptions: {
    loadPaths: ["./src/styles"],   // onde o @use também procura
  },
};

export default nextConfig;
```

## Um valor para o JavaScript

A variável do Sass some na compilação, então o JavaScript não a enxerga. Se um gráfico precisa da cor da marca, publique-a como [variável CSS](/conceitos/variaveis-css):

```scss
$marca: #0b7a5b;

:root { --marca: #{$marca}; }
```

```tsx
<Linha cor="var(--marca)" />
```

> [!atencao] E o `:export`?
>
> Muitos tutoriais exportam valores com `:export { marca: $marca; }`. No Next.js 16 com Turbopack, o valor chega como `undefined`.

> [!dominio] Mais rápido em projetos grandes
>
> O pacote `sass-embedded` tem a mesma linguagem e roda em um programa nativo. O Vite o usa sozinho se estiver instalado. No Next.js, declare `implementation: "sass-embedded"` em `sassOptions`.
