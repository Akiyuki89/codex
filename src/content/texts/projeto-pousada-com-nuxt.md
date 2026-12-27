> [!definicao]
>
> Aqui você monta a **pousada Vento Sul** do começo: uma lista de quartos com filtro e uma página para cada um. A parte 2 coloca reserva, banco de dados e painel.

> [!analogia] Abrir as portas
>
> Você já viu a recepção, a cozinha e os quartos em visitas separadas. Agora é o dia de inaugurar: tudo precisa funcionar **junto**, e o hóspede só percebe o conjunto.

## O que vamos montar

```arvore
pousada/
├── app/
│   ├── assets/css/base.css
│   ├── components/quarto/Cartao.vue
│   ├── layouts/default.vue
│   ├── pages/index.vue
│   ├── pages/quartos/[slug].vue
│   ├── utils/dinheiro.ts
│   ├── app.vue
│   └── error.vue
├── server/
│   ├── api/quartos/index.get.ts
│   ├── api/quartos/[slug].get.ts
│   └── utils/quartos.ts
├── shared/types/quarto.ts
└── nuxt.config.ts
```

## Passo 1: criar

```bash
npm create nuxt@latest pousada
cd pousada
npm install zod
npm run dev
```

Escolha o modelo mínimo e nenhum módulo. O terminal mostra o endereço, que costuma ser `http://localhost:3000`.

## Passo 2: os dados e a API

O tipo fica em `shared`, porque o servidor e as páginas usam o mesmo:

```ts shared/types/quarto.ts
export interface Quarto {
  slug: string
  nome: string
  descricao: string
  preco: number
  pessoas: number
}
```

```ts server/utils/quartos.ts
export const quartos: Quarto[] = [
  { slug: 'suite-mar', nome: 'Suíte Mar', descricao: 'Varanda de frente para a praia.', preco: 420, pessoas: 2 },
  { slug: 'chale-serra', nome: 'Chalé Serra', descricao: 'Lareira e vista para o vale.', preco: 560, pessoas: 4 },
  { slug: 'quarto-jardim', nome: 'Quarto Jardim', descricao: 'Silencioso, perto do pomar.', preco: 280, pessoas: 2 },
]

export function acharQuarto(slug: string) {
  return quartos.find(q => q.slug === slug)
}
```

As duas rotas são curtas. A primeira valida o filtro, a segunda responde 404 quando não acha:

```ts server/api/quartos/index.get.ts
import { z } from 'zod'
import { defineHandler, getValidatedQuery } from 'nuxt/server'

const Filtro = z.object({
  pessoas: z.coerce.number().int().min(1).max(10).default(1),
})

export default defineHandler(async (event) => {
  const { pessoas } = await getValidatedQuery(event, Filtro)
  return quartos.filter(q => q.pessoas >= pessoas)
})
```

```ts server/api/quartos/[slug].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => {
  const quarto = acharQuarto(getRouterParam(event, 'slug') ?? '')
  if (!quarto) throw createError({ status: 404, message: 'Quarto não encontrado' })
  return quarto
})
```

Confira antes de fazer qualquer tela:

```bash
curl -s 'http://localhost:3000/api/quartos?pessoas=4'
```

```text Resposta
[{"slug":"chale-serra","nome":"Chalé Serra","descricao":"Lareira e vista para o vale.","preco":560,"pessoas":4}]
```

> [!atencao] Primeiro a API
>
> Se o dado já sai certo no `curl`, um erro na tela só pode estar na tela. Isso corta o problema pela metade.

## Passo 3: a moldura

```ts nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['~/assets/css/base.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      titleTemplate: '%s | Vento Sul',
    },
  },
})
```

```css app/assets/css/base.css
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

main {
  max-width: 60rem;
  margin: auto;
  padding: 1rem;
}

.lista {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
  padding: 0;
  list-style: none;
}
```

```vue app/app.vue
<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

```vue app/layouts/default.vue
<template>
  <div>
    <header>
      <nav aria-label="Principal">
        <NuxtLink to="/">Vento Sul</NuxtLink>
      </nav>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
```

## Passo 4: a lista com filtro

```ts app/utils/dinheiro.ts
const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function dinheiro(valor: number) {
  return formato.format(valor)
}
```

```vue app/components/quarto/Cartao.vue
<script setup lang="ts">
defineProps<{ quarto: Quarto }>()
</script>

<template>
  <article>
    <h2>
      <NuxtLink :to="`/quartos/${quarto.slug}`">{{ quarto.nome }}</NuxtLink>
    </h2>
    <p>{{ dinheiro(quarto.preco) }} por noite, até {{ quarto.pessoas }} pessoas</p>
  </article>
</template>
```

```vue app/pages/index.vue
<script setup lang="ts">
const route = useRoute()

const pessoas = computed({
  get: () => Number(route.query.pessoas) || 1,
  set: n => navigateTo({ query: n > 1 ? { pessoas: n } : {} }, { replace: true }),
})

const { data: quartos, error } = await useFetch('/api/quartos', { query: { pessoas } })

useSeoMeta({
  title: 'Quartos',
  description: 'Quartos e chalés da pousada Vento Sul, entre a praia e a serra.',
})
</script>

<template>
  <div>
    <h1>Quartos</h1>
    <label>
      Pessoas
      <select v-model.number="pessoas">
        <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
      </select>
    </label>

    <p v-if="error" role="alert">Não conseguimos carregar os quartos. Tente de novo.</p>
    <p v-else-if="!quartos?.length">Nenhum quarto para {{ pessoas }} pessoas.</p>
    <ul v-else class="lista">
      <li v-for="q in quartos" :key="q.slug">
        <QuartoCartao :quarto="q" />
      </li>
    </ul>
  </div>
</template>
```

O caminho de um clique no filtro:

**Trocar o filtro**

```fluxo
A pessoa escolhe 4
O endereço vira /?pessoas=4
O useFetch percebe e pede de novo
A lista mostra só o que cabe
```

A página já sai pronta do servidor, com o filtro aplicado:

```bash
curl -s 'http://localhost:3000/?pessoas=4' | grep -o '<h2>.*</h2>' | grep -o '>[^<]*</a>'
curl -s 'http://localhost:3000/?pessoas=5' | grep -o 'Nenhum quarto para [0-9] pessoas'
```

```text Resposta
>Chalé Serra</a>
Nenhum quarto para 5 pessoas
```

## Passo 5: a página do quarto

```vue app/pages/quartos/[slug].vue
<script setup lang="ts">
const route = useRoute()
const { data: quarto, error } = await useFetch<Quarto>(() => `/api/quartos/${route.params.slug}`)

if (error.value) {
  throw createError({ status: error.value.status ?? 500, message: 'Quarto indisponível', fatal: true })
}

useSeoMeta({
  title: () => quarto.value?.nome,
  description: () => quarto.value?.descricao,
})
</script>

<template>
  <article v-if="quarto">
    <h1>{{ quarto.nome }}</h1>
    <p>{{ quarto.descricao }}</p>
    <p>{{ dinheiro(quarto.preco) }} por noite, até {{ quarto.pessoas }} pessoas</p>
    <NuxtLink to="/">Ver todos os quartos</NuxtLink>
  </article>
</template>
```

```vue app/error.vue
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const titulo = computed(() => props.error.status === 404 ? 'Não achamos esta página' : 'Algo deu errado')
useHead({ title: titulo })
</script>

<template>
  <main>
    <h1>{{ titulo }}</h1>
    <button @click="clearError({ redirect: '/' })">Ver os quartos</button>
  </main>
</template>
```

```bash
curl -s http://localhost:3000/quartos/suite-mar | grep -o '<title>[^<]*</title>'
curl -s -H 'accept: text/html' http://localhost:3000/quartos/porao | grep -o '<h1>[^<]*</h1>'
curl -s -o /dev/null -w '%{http_code}\n' -H 'accept: text/html' http://localhost:3000/quartos/porao
```

```text Resposta
<title>Suíte Mar | Vento Sul</title>
<h1>Não achamos esta página</h1>
404
```

## Passo 6: conferir o conjunto

```bash
npx nuxt typecheck
npx nuxt build
npx nuxt preview
```

- [ ] O filtro continua certo ao recarregar e ao usar o botão voltar.
- [ ] Cada página tem o seu título na aba.
- [ ] Um endereço errado mostra a sua tela, com caminho de volta.
- [ ] Dá para usar tudo só com o teclado.

## Para ir além

1. Coloque fotos com o [NuxtImg](/conceitos/nuxt-image).
2. Guarde o filtro de preço junto com o de pessoas.
3. Deixe as páginas de quarto mais rápidas com [cache de rota](/conceitos/swr-e-isr-no-nuxt).

Pronto? Siga para a [parte 2](/conceitos/projeto-pousada-reservas-e-painel).
