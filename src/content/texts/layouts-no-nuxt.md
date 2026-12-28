> [!definicao]
>
> Um **layout** é a **moldura que várias páginas dividem**: cabeçalho, menu, rodapé. Ele mora em `app/layouts` e tem um [`<slot />`](/conceitos/slots-no-vue), o vão onde a página entra.

> [!analogia] O porta-retratos
>
> Você tem um porta-retratos na estante e troca a foto a cada viagem. A **moldura fica**, a foto muda. Para a foto de formatura, você usa outra moldura, mais séria. O layout é a moldura, a página é a foto.

```animacao
troca-a-foto-nuxtjs
```

## Ligar os layouts

O `NuxtLayout` vai no `app.vue`, em volta da página:

```vue app/app.vue
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

O arquivo chamado **`default.vue`** é usado quando ninguém pede outro:

```vue app/layouts/default.vue
<template>
  <div class="site">
    <header>Vento Sul</header>
    <slot />
    <footer>Aberta o ano todo</footer>
  </div>
</template>
```

```vue app/pages/index.vue
<template>
  <main>Bem-vindo</main>
</template>
```

## Uma segunda moldura

O painel de quem trabalha na pousada não precisa do cabeçalho do site:

```vue app/layouts/painel.vue
<script setup lang="ts">
defineProps<{ titulo?: string }>()
</script>

<template>
  <div class="painel">
    <aside>Menu do painel</aside>
    <h1>{{ titulo }}</h1>
    <slot />
  </div>
</template>
```

A página escolhe com o [`definePageMeta`](/conceitos/definepagemeta), e pode mandar props:

```vue app/pages/painel.vue
<script setup lang="ts">
definePageMeta({
  layout: {
    name: 'painel',
    props: { titulo: 'Chegadas de hoje' },
  },
})
</script>

<template>
  <main>3 hóspedes</main>
</template>
```

Sem props, basta o nome: `layout: 'painel'`. Para nenhuma moldura, `layout: false`.

```bash
curl -s http://localhost:3000/ | grep -o '<div class="site">.*</footer>'
curl -s http://localhost:3000/painel | grep -o '<div class="painel">.*</main>'
```

```html Resposta
<div class="site"><header>Vento Sul</header><!--[--><main>Bem-vindo</main><!--]--><footer>Aberta o ano todo</footer>
<div class="painel"><aside>Menu do painel</aside><h1>Chegadas de hoje</h1><!--[--><main>3 hóspedes</main>
```

Os comentários `<!--[-->` e `<!--]-->` são marcas do Vue: mostram onde o vão do `<slot />` começa e termina.

## Escolher pelo endereço

Quando uma seção inteira usa a mesma moldura, decida num lugar só, com as [regras de rota](/conceitos/route-rules):

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/equipe/**': { appLayout: 'painel' },
  },
})
```

```vue app/pages/equipe/escala.vue
<template>
  <main>Escala da semana</main>
</template>
```

```bash
curl -s http://localhost:3000/equipe/escala | grep -o '<aside>.*</aside>'
```

```html Resposta
<aside>Menu do painel</aside>
```

## Trocar com a página aberta

A função `setPageLayout('painel')` muda a moldura na hora, por exemplo ao entrar num modo de tela cheia. A página continua a mesma.

## Cuidados

> [!nao] Raiz com dois elementos
>
> O layout precisa de **um elemento só** no topo, e ele não pode ser o próprio `<slot />`. Sem isso, a troca de moldura falha.

> [!nao] Esquecer o NuxtLayout
>
> O arquivo existe em `app/layouts`, mas nada acontece. Quase sempre falta o `<NuxtLayout>` no `app.vue`.

> [!sim] Comece sem layout
>
> Se o site inteiro tem a mesma moldura, escreva o cabeçalho e o rodapé no `app.vue`. Crie a pasta `layouts` quando surgir a segunda moldura.

> [!atencao] O layout sobrevive à troca
>
> Entre duas páginas com o mesmo layout, ele **não é recriado**. Um menu aberto continua aberto. Se você quer fechá-lo a cada página, observe `useRoute().path` com um [`watch`](/conceitos/watch-no-vue).
