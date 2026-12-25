> [!analogia] A mesma tinta, outra parede
>
> O Tailwind não sabe o que é React. Ele só lê os seus arquivos procurando nomes de classe. Por isso funciona igual em React, Vue, Svelte ou HTML.

## React com Vite

```bash
npm create vite@latest meu-app -- --template react-ts
cd meu-app
npm install
npm install tailwindcss @tailwindcss/vite
```

```ts vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

```css src/index.css
@import "tailwindcss";
```

```tsx src/App.tsx
export default function App() {
  return <h1 className="p-8 text-3xl font-bold text-emerald-700">Funcionou!</h1>;
}
```

> [!atencao] Create React App
>
> Tutoriais antigos começam com ele. Foi aposentado em 2025: use o Vite ou um framework.

## Next.js

Em um projeto novo, responda "sim" ao Tailwind:

```bash
npx create-next-app@latest
```

Em um que já existe:

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

```js postcss.config.mjs
const config = {
  plugins: { "@tailwindcss/postcss": {} },
};

export default config;
```

```css app/globals.css
@import "tailwindcss";
```

O `globals.css` deve estar importado no `app/layout.tsx`.

> [!sim] Funciona em Server Components
>
> É só CSS estático. Nada roda no navegador, e não é preciso `"use client"`.

## No Vue

```html
<template>
  <button class="rounded-md bg-blue-600 px-4 py-2 text-white">Salvar</button>
</template>
```
