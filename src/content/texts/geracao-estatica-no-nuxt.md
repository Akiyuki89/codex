> [!definicao]
>
> **Gerar estático** é montar todas as páginas **na hora do build** e guardá-las como arquivos. Quem visita recebe um HTML que já existia. Não há servidor montando nada. O nome em inglês é **SSG** (*static site generation*), e o Nuxt chama cada página de *prerendered*.

> [!analogia] O cardápio impresso
>
> Um restaurante pode escrever o cardápio à mão para cada mesa, ou **imprimir cem cópias** de manhã. O impresso chega na hora e não cansa ninguém. Se o preço do peixe muda ao meio-dia, é preciso imprimir de novo. Para o que muda pouco, imprimir ganha sempre.

```animacao
cardapio-impresso-nuxtjs
```

## Gerar

```vue app/pages/index.vue
<template>
  <main>
    <h1>Pousada Vento Sul</h1>
    <NuxtLink to="/quartos/mar">Suíte Mar</NuxtLink>
  </main>
</template>
```

```vue app/pages/quartos/[slug].vue
<script setup lang="ts">
const route = useRoute()
const { data: quarto } = await useFetch(`/api/quartos/${route.params.slug}`)
</script>

<template>
  <main>
    <h1>{{ quarto?.nome }}</h1>
  </main>
</template>
```

```ts server/api/quartos/[slug].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

const quartos: Record<string, string> = { mar: 'Suíte Mar', serra: 'Chalé Serra' }

export default defineHandler((event) => {
  const nome = quartos[getRouterParam(event, 'slug') ?? '']
  if (!nome) throw createError({ status: 404, statusText: 'Quarto nao encontrado' })
  return { nome }
})
```

```bash
npx nuxt generate
```

Os arquivos ficam em `.output/public`:

```arvore
.output/public/
├── _nuxt/              # o JavaScript e o CSS
├── quartos/
│   └── mar/
│       ├── _payload.json
│       └── index.html  # a página pronta
├── 200.html
├── 404.html
├── _payload.json
└── index.html
```

A API foi usada **durante o build** e ficou para trás. Só o resultado foi salvo.

## Como ele acha as páginas

O Nuxt começa pela inicial e pelas páginas sem parâmetro. Em cada HTML, procura as tags `<a href>` e segue. É um robô andando pelo site.

Por isso existe `quartos/mar`, mas não `quartos/serra`: **ninguém aponta para o Chalé Serra**. Avise o robô:

```ts nuxt.config.ts
export default defineNuxtConfig({
  prerender: {
    routes: ['/quartos/serra', '/sitemap.xml'],
    ignore: ['/rascunhos'],
  },
})
```

```ts server/routes/sitemap.xml.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  event.res.headers.set('content-type', 'application/xml')
  return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
})
```

Quando a lista vem de um banco ou de um CMS, some as rotas num gancho do build:

```ts nuxt.config.ts
export default defineNuxtConfig({
  hooks: {
    async 'prerender:routes'({ routes }) {
      for (const slug of await buscarSlugs()) routes.add(`/quartos/${slug}`)
    },
  },
})
```

> [!atencao] Página com erro derruba o build
>
> Um link quebrado para uma página que responde 404 faz o `generate` falhar. Parece chato, mas é um presente: você descobre o link morto antes de quem visita.

## Publicar

Envie o conteúdo de `.output/public` para a hospedagem. Para conferir antes, na sua máquina:

```bash
npx serve .output/public
```

| Arquivo | Quando a hospedagem o usa |
| --- | --- |
| `404.html` | Endereço que não existe |
| `200.html` | Se você quer que o navegador resolva a rota, como numa [SPA](/conceitos/spa-com-nuxt) |

Se o site vai morar numa subpasta, como no GitHub Pages de um projeto, diga isso no build: `NUXT_APP_BASE_URL=/pousada/ npx nuxt generate`.

## Quando usar

> [!sim] Bom para
>
> Documentação, blog, portfólio, página de evento. Conteúdo igual para todos, que muda de vez em quando.

> [!nao] Ruim para
>
> Preço que muda a cada hora, área logada, busca. E sites com dezenas de milhares de páginas, em que o build fica longo.

Se a maior parte é estática e um pedaço não, não gere tudo: marque só algumas rotas com `prerender: true` e mantenha o servidor. É o modo [híbrido](/conceitos/route-rules).
