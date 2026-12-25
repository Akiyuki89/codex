> [!analogia] Ligar a torneira no cano
>
> O Tailwind é a água. O **plugin** é o cano que a leva até o seu projeto. O **`@import`** é abrir a torneira. Faltando um dos dois, não sai nada.

## Com Vite

```bash
npm install tailwindcss @tailwindcss/vite
```

```ts vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

```css src/style.css
@import "tailwindcss";
```

Importe esse CSS na página ou no `main` e pronto.

## Com PostCSS

Para ferramentas que já usam PostCSS:

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

```js postcss.config.mjs
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

## Só com a linha de comando

Para HTML puro, PHP, Python ou qualquer outra coisa:

```bash
npm install tailwindcss @tailwindcss/cli
npx @tailwindcss/cli -i src/entrada.css -o public/saida.css --watch
```

```html
<link rel="stylesheet" href="/saida.css">
```

O `--watch` refaz o arquivo a cada mudança.

## Só para experimentar

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

> [!nao] Esse `<script>` em produção
>
> Ele monta o CSS no navegador de cada visitante. É para testar uma ideia, e não para publicar.

## Não funcionou?

| Sintoma | Confira |
| --- | --- |
| Nada mudou | O CSS com o `@import` está sendo carregado na página? |
| "It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin" | Troque `tailwindcss` por `@tailwindcss/postcss` |
| `npx tailwindcss init` falha | O comando acabou na versão 4. Não é preciso |
| Algumas classes não funcionam | [Como as classes são detectadas](/conceitos/deteccao-de-classes-no-tailwind) |

> [!atencao] Navegadores
>
> A versão 4 pede Safari 16.4, Chrome 111 ou Firefox 128, ou mais novos. Se precisa atender mais antigos, fique na 3.4.
