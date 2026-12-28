> [!definicao]
>
> O `<head>` é a parte do HTML que ninguém vê na página, mas que o Google, o WhatsApp e a aba do navegador leem. No Nuxt, você a preenche com **`useSeoMeta`** e **`useHead`**, de dentro de qualquer página.

> [!analogia] A capa do livro
>
> Quem passa pela livraria não lê o miolo. Lê **título, resumo e figura** da capa, e decide se abre. Uma página sem essas informações é um livro de capa branca: pode ser ótimo, mas ninguém pega.

```animacao
capa-do-livro-nuxtjs
```

## O padrão do site

O que vale para todas as páginas vai no `app.vue`:

```vue app/app.vue
<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'pt-BR' },
  titleTemplate: (titulo) => (titulo ? `${titulo} | Vento Sul` : 'Vento Sul'),
  link: [{ rel: 'icon', href: '/favicon.ico' }],
})
</script>

<template>
  <NuxtPage />
</template>
```

## Uma página com dados da API

```ts server/api/quartos/mar.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({
  nome: 'Suíte Mar',
  resumo: 'Varanda de frente para a praia, para duas pessoas.',
}))
```

```vue app/pages/quartos/mar.vue
<script setup lang="ts">
const { data: quarto } = await useFetch('/api/quartos/mar')

useSeoMeta({
  title: () => quarto.value?.nome,
  description: () => quarto.value?.resumo,
  ogTitle: () => quarto.value?.nome,
  ogDescription: () => quarto.value?.resumo,
  ogImage: 'https://ventosul.example/fotos/mar.jpg',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <h1>{{ quarto?.nome }}</h1>
</template>
```

```bash
curl -s http://localhost:3000/quartos/mar | grep -oE '<title>[^<]*</title>|<meta (name="description"|property="og:title")[^>]*>'
```

```text Resposta
<title>Suíte Mar | Vento Sul</title>
<meta name="description" content="Varanda de frente para a praia, para duas pessoas.">
<meta property="og:title" content="Suíte Mar">
```

Cada valor é uma **função**. Assim, se o quarto mudar, a etiqueta muda junto. E tudo já sai no HTML do servidor, que é o que o WhatsApp lê: ele não roda JavaScript.

## O que preencher

| Campo | Onde aparece | Cuidado |
|---|---|---|
| `title` | Aba e resultado do Google | Único por página, até uns 60 caracteres |
| `description` | Abaixo do título, no Google | Uma ou duas frases que ajudem a decidir |
| `ogTitle`, `ogDescription` | Prévia do link | Podem ser iguais aos de cima |
| `ogImage` | Foto da prévia | 1200 por 630 pixels, endereço completo |

## Endereço oficial

A mesma página pode abrir com `?utm_source=…` ou com filtros. O *canonical* diz ao Google qual é a versão principal:

```ts Em uma página
useHead({
  link: [{ rel: 'canonical', href: 'https://ventosul.example/quartos/mar' }],
})
```

## Páginas que não devem aparecer no Google

```vue app/pages/painel.vue
<script setup lang="ts">
useSeoMeta({ title: 'Painel', robots: 'noindex, nofollow' })
</script>

<template>
  <h1>Painel</h1>
</template>
```

## Dados estruturados

É um texto em JSON que explica o conteúdo para o buscador: "isto é uma pousada, com este telefone". Ele pode render estrelas e preço no resultado:

```ts Em uma página
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LodgingBusiness',
      name: 'Pousada Vento Sul',
      telephone: '+55 24 0000-0000',
    }).replace(/</g, '\\u003c'),
  }],
})
```

> [!nao] O replace no fim
>
> Se um dos valores vier de um formulário e contiver `</script>`, ele fecharia a etiqueta e abriria espaço para um ataque. Trocar o sinal de menor evita isso.

> [!nao] SEO não é só etiqueta
>
> Conteúdo útil, página rápida e links entre as páginas pesam mais. As etiquetas ajudam a apresentar o que já é bom.

> [!atencao] Conferir a prévia
>
> WhatsApp e redes sociais guardam a prévia antiga por um tempo. Elas têm ferramentas de "depurar link", que pedem uma leitura nova.
