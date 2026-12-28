> [!definicao]
>
> Ao trocar de página, a tela antiga some e a nova aparece de uma vez. Uma **transição** suaviza isso. O Nuxt usa o [Transition do Vue](/conceitos/transition-no-vue): você dá o nome, e escreve o CSS.

> [!analogia] A troca de cenário no teatro
>
> Entre dois atos, a luz baixa, o cenário muda no escuro, e a luz volta. O público entende que **mudou de lugar**. Se a troca levasse dez segundos, todos olhariam o relógio.

```animacao
troca-de-cenario-nuxtjs
```

## Um esmaecer entre páginas

```ts nuxt.config.ts
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'pagina', mode: 'out-in' },
  },
})
```

```vue app/app.vue
<template>
  <NuxtPage />
</template>

<style>
.pagina-enter-active,
.pagina-leave-active {
  transition: opacity 0.2s;
}
.pagina-enter-from,
.pagina-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .pagina-enter-active,
  .pagina-leave-active { transition: none; }
}
</style>
```

```vue app/pages/index.vue
<template>
  <main><h1>Início</h1><NuxtLink to="/quartos">Quartos</NuxtLink></main>
</template>
```

```vue app/pages/quartos.vue
<template>
  <main><h1>Quartos</h1><NuxtLink to="/">Início</NuxtLink></main>
</template>
```

O nome `pagina` vira o começo das classes. Com `out-in`, a página velha sai antes de a nova entrar.

| Classe | Momento |
|---|---|
| `pagina-enter-from` | Como a nova começa |
| `pagina-enter-active` | Durante a entrada |
| `pagina-leave-active` | Durante a saída |
| `pagina-leave-to` | Como a velha termina |

## Trocar em uma página só

```vue app/pages/galeria.vue
<script setup lang="ts">
definePageMeta({ pageTransition: false })
</script>

<template>
  <main>Fotos</main>
</template>
```

No lugar de `false`, um objeto com outro `name` usa outra animação.

## Quando o layout muda

Se as duas páginas têm [layouts](/conceitos/layouts-no-nuxt) diferentes, a transição de página **não roda**. Quem anima é o layout, com `app.layoutTransition`, do mesmo jeito.

## View Transitions, do próprio navegador

O navegador também sabe animar: ele tira uma foto antes, outra depois, e mistura as duas. No Nuxt ainda é experimental:

```ts nuxt.config.ts
export default defineNuxtConfig({
  experimental: { viewTransition: true },
})
```

A graça está em ligar dois elementos. A foto pequena da lista cresce até virar a foto grande do quarto, se as duas tiverem o mesmo nome:

```css
.foto-mar { view-transition-name: foto-mar; }
```

O nome precisa ser único na tela. Não misture com `pageTransition`: escolha um dos dois.

## Se não animar

> [!nao] Mais de um elemento raiz
>
> Um `<template>` com dois elementos soltos não pode ser animado. Envolva em um `<main>`.

> [!nao] Lento demais
>
> Passou de 300 milissegundos, a pessoa sente que está esperando. A transição não deve atrasar quem tem pressa.

> [!atencao] Primeira visita
>
> A transição vale para a navegação dentro do site. A primeira página aparece pronta, sem efeito.
