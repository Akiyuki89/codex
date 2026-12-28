> [!definicao]
>
> O **Nuxt Content** transforma arquivos **Markdown** em páginas do site. Você escreve o texto em `content/`, define os campos, e consulta tudo com filtro e ordem, como em um banco de dados.

> [!analogia] O mural de receitas
>
> Cada receita é uma ficha de papel: título, data e modo de fazer. O cozinheiro escreve a ficha e **põe na caixa**. Alguém pede "as três mais novas com peixe", e a caixa entrega. Ninguém precisou de um sistema para escrever uma receita.

```animacao
caixa-de-receitas-nuxtjs
```

## Instalar

```bash
npm install @nuxt/content
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/content'],
  content: {
    experimental: { sqliteConnector: 'native' },
  },
})
```

O módulo guarda os textos em um SQLite. A opção `native` usa o que já vem no Node, sem pacote extra.

## Definir a coleção

```ts content.config.ts
import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

export default defineContentConfig({
  collections: {
    dicas: defineCollection({
      type: 'page',
      source: 'dicas/*.md',
      schema: z.object({
        data: z.string(),
        assunto: z.enum(['praia', 'comida']),
      }),
    }),
  },
})
```

`type: 'page'` diz que cada arquivo tem um endereço. Título e descrição já vêm incluídos.

## Escrever

O bloco entre os traços guarda os campos. O resto é o texto:

```text content/dicas/praias.md
---
title: Três praias tranquilas
description: Onde ir longe da multidão
data: "2026-11-02"
assunto: praia
---

Comece pela **Praia do Sono**, no meio da semana.

::destaque
Leve água: não há quiosque.
::
```

```text content/dicas/peixe.md
---
title: Onde comer peixe
description: Três lugares perto da pousada
data: "2026-12-10"
assunto: comida
---

O melhor horário é antes do meio-dia.
```

## Um componente dentro do texto

O trecho `::destaque` chama um componente seu, da pasta `components/content`:

```vue app/components/content/Destaque.vue
<template>
  <aside class="destaque"><slot /></aside>
</template>
```

Quem escreve não precisa saber Vue. Só o nome.

## Listar

```vue app/pages/index.vue
<script setup lang="ts">
const { data: dicas } = await useAsyncData('dicas', () =>
  queryCollection('dicas')
    .select('title', 'path', 'data')
    .order('data', 'DESC')
    .all())
</script>

<template>
  <ul>
    <li v-for="d in dicas" :key="d.path">
      <NuxtLink :to="d.path">{{ d.title }}</NuxtLink>
    </li>
  </ul>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -oE '<a [^>]*>[^<]*</a>'
```

```text Resposta
<a href="/dicas/peixe">Onde comer peixe</a>
<a href="/dicas/praias">Três praias tranquilas</a>
```

`.where('assunto', '=', 'praia')` filtra, e `.limit(3)` corta a lista.

## Mostrar um texto

```vue app/pages/dicas/[slug].vue
<script setup lang="ts">
const route = useRoute()
const { data: dica } = await useAsyncData(route.path, () =>
  queryCollection('dicas').path(route.path).first())

if (!dica.value) {
  throw createError({ status: 404, message: 'Dica não encontrada', fatal: true })
}

useSeoMeta({ title: dica.value.title, description: dica.value.description })
</script>

<template>
  <article>
    <h1>{{ dica?.title }}</h1>
    <ContentRenderer v-if="dica" :value="dica" />
  </article>
</template>
```

```bash
curl -s http://localhost:3000/dicas/praias | grep -oE 'Praia do Sono|<aside.*</aside>'
```

```text Resposta (trecho)
Praia do Sono
Leve água: não há quiosque.
```

## Quando usar

> [!sim] Bom para
>
> Blog, documentação, central de ajuda. O texto fica no Git, com histórico e revisão.

> [!nao] Não é para
>
> Conteúdo que uma pessoa sem Git precisa editar todo dia. Aí um CMS, com tela própria, serve melhor. Ele também entra no Nuxt, por [useAsyncData](/conceitos/useasyncdata).

> [!atencao] Combina com site estático
>
> Os textos só mudam quando alguém publica. Gerar as páginas [de antemão](/conceitos/geracao-estatica-no-nuxt) é o par natural.
