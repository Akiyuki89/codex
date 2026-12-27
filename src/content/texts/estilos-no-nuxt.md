> [!definicao]
>
> No Nuxt, o CSS mora em dois lugares. As **regras gerais** ficam em um arquivo que vale para o site inteiro. As **regras de uma peça** ficam dentro do componente dela.

> [!analogia] A pintura da casa
>
> A cor das paredes e o piso valem para todos os cômodos: decide-se uma vez. Já a cortina do quarto azul é **daquele quarto**. Quem escreve a cortina na planta geral acaba com cortina azul na cozinha.

```animacao
pintura-da-casa-nuxtjs
```

## Para o site inteiro

```css app/assets/css/base.css
:root {
  --cor-marca: #0f766e;
  --espaco: 1rem;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  css: ['~/assets/css/base.css'],
})
```

O til (`~`) é a pasta `app/`. A lista `css` também aceita um pacote do npm, pelo nome.

> [!atencao] Variáveis CSS primeiro
>
> Declare cores e espaços como [variáveis CSS](/conceitos/variaveis-css). Elas funcionam em todo componente, sem importar nada, e podem mudar com o tema.

## Para um componente

```vue app/components/CartaoQuarto.vue
<template>
  <article class="cartao"><slot /></article>
</template>

<style scoped>
.cartao {
  padding: var(--espaco);
  border: 1px solid var(--cor-marca);
}
</style>
```

```vue app/pages/index.vue
<template>
  <main>
    <CartaoQuarto>Suíte Mar</CartaoQuarto>
  </main>
</template>
```

Com `scoped`, a classe `.cartao` só vale ali. O funcionamento está em [estilos com escopo](/conceitos/estilos-com-escopo-no-vue).

## O CSS do componente já chega no HTML

```bash
curl -s http://localhost:3000/ | grep -c 'cor-marca'
```

```text Resposta
1
```

O Nuxt escreve dentro do HTML os estilos dos componentes que a página usou. O CSS global fica em um arquivo à parte, com cache longo, porque é o mesmo em todas as páginas.

## Sass e Less

```bash
npm install -D sass
```

Instalado o pacote, basta dizer a linguagem:

```vue app/components/Botao.vue
<style lang="scss" scoped>
.botao {
  background: var(--cor-marca);
  &:hover { filter: brightness(1.1); }
}
</style>
```

Para ter variáveis do Sass em todos os componentes, sem repetir o `@use`:

```ts nuxt.config.ts
export default defineNuxtConfig({
  vite: {
    css: {
      preprocessorOptions: {
        scss: { additionalData: '@use "~/assets/scss/_cores.scss" as *;' },
      },
    },
  },
})
```

> [!nao] Só variáveis ali
>
> Esse texto é colado no começo de **cada** arquivo. Se ele tiver regras de verdade, elas se repetem dezenas de vezes no resultado.

Antes de instalar, lembre que o CSS atual já tem [aninhamento](/conceitos/css-nesting) e variáveis.

## CSS de outro endereço

Um `<link>` para outro site atrasa a página: o navegador espera aquele servidor. Prefira o pacote do npm. Se não houver, declare com [useHead](/conceitos/meta-tags-no-nuxt).

## Estilo que muda com o estado

Use `:class` e `:style`, como em qualquer componente Vue. Dentro do `<style>`, `v-bind(cor)` liga uma variável do script ao CSS.
