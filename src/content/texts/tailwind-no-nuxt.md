> [!definicao]
>
> O [Tailwind](/conceitos/o-que-e-tailwind) dá classes prontas, como `p-4` e `text-center`, para montar o visual no próprio HTML. No Nuxt, ele entra como um **plugin do Vite**, a ferramenta que gera os arquivos do site.

> [!analogia] A caixa de etiquetas
>
> Em vez de mandar bordar "toalha de banho, azul, grande" em cada peça, a lavanderia tem **etiquetas prontas**: azul, grande, banho. Você cola as que precisa. No fim do dia, só são impressas as que alguém usou.

```animacao
caixa-de-etiquetas-nuxtjs
```

## Instalar

```bash
npm install tailwindcss @tailwindcss/vite
```

```css app/assets/css/main.css
@import "tailwindcss";

@theme {
  --color-marca: #0f766e;
}
```

```ts nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
})
```

```vue app/pages/index.vue
<template>
  <main class="mx-auto max-w-md p-6">
    <h1 class="text-2xl font-bold text-marca">Vento Sul</h1>
  </main>
</template>
```

`--color-marca` criou `text-marca`, `bg-marca` e as outras. O resto do Tailwind está na [trilha dele](/tecnologias/tailwindcss).

```bash
curl -s http://localhost:3000/ | grep -c 'text-marca'
```

```text Resposta
1
```

> [!atencao] E o módulo do Nuxt?
>
> Existe o `@nuxtjs/tailwindcss`, feito na época da versão 3 do Tailwind. Para a versão 4, o plugin do Vite acima é o caminho da documentação do próprio Tailwind.

## Tema escuro sem piscar

O problema: o servidor não sabe que a pessoa prefere escuro. Ele manda a página clara, e o navegador troca depois. A tela pisca. A saída é guardar a escolha em um [cookie](/conceitos/usecookie), que o servidor lê:

```css No main.css, logo depois do import
@custom-variant dark (&:where(.dark, .dark *));
```

```vue app/pages/tema.vue
<script setup lang="ts">
const tema = useCookie<'claro' | 'escuro'>('tema', {
  default: () => 'claro',
  maxAge: 60 * 60 * 24 * 365,
})

useHead({
  htmlAttrs: { class: () => (tema.value === 'escuro' ? 'dark' : '') },
})
</script>

<template>
  <main class="bg-white p-6 text-slate-900 dark:bg-slate-900 dark:text-white">
    <button @click="tema = tema === 'claro' ? 'escuro' : 'claro'">
      Tema {{ tema }}
    </button>
  </main>
</template>
```

```bash
curl -s --cookie 'tema=escuro' http://localhost:3000/tema | grep -o '<html[^>]*>'
```

```text Resposta
<html  class="dark">
```

A classe já veio no HTML. A linha `@custom-variant` diz ao Tailwind para seguir essa classe, e não a preferência do sistema.

> [!atencao] Seguir o sistema
>
> Se quiser também a opção "automático", o módulo `@nuxtjs/color-mode` resolve com um pequeno script no começo da página. Ele serve também para páginas geradas de antemão, em que não há cookie a ler.

## Nomes de classe

> [!nao] Não monte pedaços
>
> `` `text-${cor}` `` não funciona: o Tailwind procura nomes inteiros nos arquivos. Escreva os nomes completos em um objeto e escolha entre eles.

## Componentes prontos

O **Nuxt UI** é a biblioteca da equipe do Nuxt: botões, formulários, tabelas e janelas acessíveis, com Tailwind por baixo. Vale a pena em painéis. Outras bibliotecas do Vue também funcionam; prefira as que têm módulo para Nuxt, porque já cuidam da renderização no servidor.
