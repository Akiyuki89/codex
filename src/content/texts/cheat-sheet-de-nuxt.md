> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Nuxt 4.7. A parte do servidor está na [segunda cola](/conceitos/cheat-sheet-do-servidor-nuxt), e a sintaxe do Vue, na [cola de Vue](/conceitos/cheat-sheet-de-vue).

## Comandos

```bash
npm create nuxt@latest loja   # criar
npx nuxt dev                  # desenvolver
npx nuxt add page contato     # criar um arquivo
npx nuxt module add image     # instalar um módulo
npx nuxt typecheck            # conferir os tipos
npx nuxt build                # montar com servidor
npx nuxt generate             # montar só arquivos
npx nuxt preview              # abrir o que foi montado
npx nuxt analyze              # ver o peso
npx nuxt cleanup              # apagar o que foi gerado
npx nuxt upgrade              # atualizar
```

Detalhes em [comandos do Nuxt](/conceitos/comandos-do-nuxt).

## Onde cada coisa mora

| Pasta ou arquivo | Guarda |
|---|---|
| `app/app.vue` | a casca do site |
| `app/pages/` | [páginas](/conceitos/paginas-no-nuxt) |
| `app/layouts/` | [molduras](/conceitos/layouts-no-nuxt) |
| `app/components/` | [componentes](/conceitos/componentes-no-nuxt), a pasta entra no nome |
| `app/composables/`, `app/utils/` | [funções](/conceitos/composables-no-nuxt), importadas sozinhas |
| `app/middleware/` | [porteiros](/conceitos/middleware-de-rota-no-nuxt) de rota |
| `app/plugins/` | [código que liga com o app](/conceitos/plugins-do-nuxt) |
| `app/assets/` e `public/` | [arquivos](/conceitos/assets-e-public-no-nuxt) tratados e intocados |
| `app/error.vue` | [tela de erro](/conceitos/pagina-de-erro-no-nuxt) |
| `server/` | API e servidor |
| `shared/` | [código dos dois lados](/conceitos/pasta-shared-no-nuxt) |

## Do arquivo ao endereço

| Arquivo em `app/pages` | Endereço |
|---|---|
| `index.vue` | `/` |
| `sobre.vue` | `/sobre` |
| `quartos/[slug].vue` | `/quartos/suite-mar` |
| `quartos/[[slug]].vue` | `/quartos` e `/quartos/suite-mar` |
| `[...resto].vue` | qualquer outro |
| `(site)/contato.vue` | `/contato` |

## Uma página inteira

```vue app/pages/quartos/[slug].vue
<script setup lang="ts">
definePageMeta({
  layout: 'site',
  middleware: 'aviso',
  validate: route => /^[a-z-]+$/.test(String(route.params.slug)),
})

const route = useRoute()
const noites = useState('noites', () => 1)

const { data: quarto, error, status, refresh } = await useFetch(
  () => `/api/quartos/${route.params.slug}`,
  { query: { noites } },
)

if (error.value) {
  throw createError({ status: 404, message: 'Quarto não encontrado', fatal: true })
}

useSeoMeta({ title: () => quarto.value?.nome })
</script>

<template>
  <div>
    <h1>{{ quarto?.nome }}: {{ quarto?.total }}</h1>
    <button @click="noites++">Mais uma noite</button>
    <button :disabled="status === 'pending'" @click="refresh()">Atualizar</button>
    <NuxtLink :to="{ path: '/', query: { de: 'quarto' } }">Voltar</NuxtLink>
    <ClientOnly>
      <NuxtTime :datetime="Date.now()" hour="2-digit" minute="2-digit" />
      <template #fallback>…</template>
    </ClientOnly>
  </div>
</template>
```

```ts app/middleware/aviso.ts
export default defineNuxtRouteMiddleware((to) => {
  if (to.path.endsWith('/porao')) return navigateTo('/')
})
```

```vue app/layouts/site.vue
<template>
  <main>
    <slot />
  </main>
</template>
```

```ts server/api/quartos/[slug].get.ts
import { defineHandler, getQuery, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => {
  const noites = Number(getQuery(event).noites ?? 1)
  return { nome: getRouterParam(event, 'slug'), total: 420 * noites }
})
```

```bash
curl -s http://localhost:3000/quartos/suite-mar | grep -o '<h1>[^<]*</h1>'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/quartos/porao
```

```text Resposta
<h1>suite-mar: 420</h1>
302
```

## Buscar dados

| Preciso de | Use |
|---|---|
| Dados da página, de uma URL | [`useFetch(url)`](/conceitos/usefetch) |
| Dados de outra fonte, ou várias juntas | [`useAsyncData(chave, fn)`](/conceitos/useasyncdata) |
| Enviar em um clique | [`$fetch(url, { method, body })`](/conceitos/buscar-dados-no-nuxt) |
| Não segurar a navegação | `lazy: true` |
| Só no navegador | `server: false` |
| Refazer quando algo muda | valor reativo em `query`, ou `watch: [x]` |
| Só alguns campos | [`pick` ou `transform`](/conceitos/transformar-dados-no-nuxt) |
| Recarregar de outro lugar | [`refreshNuxtData(chave)`](/conceitos/atualizar-dados-no-nuxt) |

`status` vale `idle`, `pending`, `success` ou `error`.

## Guardar estado

| Dado | Lugar |
|---|---|
| De um componente | `ref` |
| De várias telas, na mesma visita | [`useState`](/conceitos/usestate-no-nuxt) ou [Pinia](/conceitos/pinia-no-nuxt) |
| Que sobrevive ao recarregar | [`useCookie`](/conceitos/usecookie) |
| Que se compartilha pelo link | endereço, com `route.query` |

## Como a página é montada

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/sobre': { prerender: true },
    '/quartos/**': { swr: 600 },
    '/painel/**': { ssr: false },
    '/antigo': { redirect: '/sobre' },
  },
})
```

| Regra | Efeito |
|---|---|
| `prerender: true` | [gerada no build](/conceitos/geracao-estatica-no-nuxt) |
| `swr: 600` | [guardada](/conceitos/swr-e-isr-no-nuxt) por 10 minutos, renovada por trás |
| `isr: 600` | igual, no cache da hospedagem |
| `ssr: false` | [só no navegador](/conceitos/spa-com-nuxt) |
| `redirect`, `headers`, `cors` | desvio, cabeçalhos, outro domínio |

## Componentes prontos

| Componente | Faz |
|---|---|
| `<NuxtPage />` | mostra a página da rota |
| `<NuxtLayout>` | aplica a moldura |
| [`<NuxtLink>`](/conceitos/nuxtlink) | navega sem recarregar |
| [`<ClientOnly>`](/conceitos/clientonly) | monta só no navegador |
| `<NuxtErrorBoundary>` | segura o erro de um pedaço |
| `<NuxtLoadingIndicator />` | barra de carregamento |
| [`<NuxtRouteAnnouncer />`](/conceitos/acessibilidade-no-nuxt) | avisa o leitor de tela |
| `<LazyNome>` | baixa o componente quando ele é usado |
| `<LazyNome hydrate-on-visible />` | [acorda quando aparece](/conceitos/hidratacao-tardia-no-nuxt) |

## Onde o código está rodando

| Teste | Verdadeiro |
|---|---|
| `import.meta.server` | no servidor |
| `import.meta.client` | no navegador |
| `import.meta.dev` | durante o `nuxt dev` |
