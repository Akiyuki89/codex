> [!definicao]
>
> **i18n** é a abreviação de *internationalization*: 18 letras entre o i e o n. É preparar o site para vários idiomas. O módulo `@nuxtjs/i18n` cuida dos **textos**, dos **endereços** e dos **formatos**.

> [!analogia] O cardápio bilíngue
>
> O prato é o mesmo, e o código na cozinha também: número 12. O que muda é a **folha que o cliente lê**. O turista pede o 12 em inglês, e a cozinha recebe 12. No código, você escreve o número, e não o nome do prato.

```animacao
cardapio-bilingue-nuxtjs
```

## Instalar

```bash
npm install @nuxtjs/i18n
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/i18n'],
  i18n: {
    baseUrl: 'https://ventosul.example',
    defaultLocale: 'pt',
    locales: [
      { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },
})
```

## Os textos

```json i18n/locales/pt.json
{
  "quartos": {
    "titulo": "Nossos quartos",
    "livres": "Nenhum quarto livre | Um quarto livre | {count} quartos livres"
  }
}
```

```json i18n/locales/en.json
{
  "quartos": {
    "titulo": "Our rooms",
    "livres": "No rooms left | One room left | {count} rooms left"
  }
}
```

As barras separam as formas: nenhum, um, vários.

## A página

```vue app/pages/quartos.vue
<script setup lang="ts">
const { t, locales } = useI18n()
const localePath = useLocalePath()
const trocar = useSwitchLocalePath()

useHead({ title: () => t('quartos.titulo') })
</script>

<template>
  <main>
    <h1>{{ $t('quartos.titulo') }}</h1>
    <p>{{ $t('quartos.livres', 3) }}</p>
    <NuxtLink :to="localePath('/')">Vento Sul</NuxtLink>
    <nav>
      <NuxtLink v-for="l in locales" :key="l.code" :to="trocar(l.code)">{{ l.name }}</NuxtLink>
    </nav>
  </main>
</template>
```

```vue app/pages/index.vue
<template>
  <h1>Vento Sul</h1>
</template>
```

```bash
curl -s http://localhost:3000/quartos | grep -oE '<h1>[^<]*</h1>|<p>[^<]*</p>'
curl -s http://localhost:3000/en/quartos | grep -oE '<h1>[^<]*</h1>|<p>[^<]*</p>'
```

```text Resposta
<h1>Nossos quartos</h1>
<p>3 quartos livres</p>
<h1>Our rooms</h1>
<p>3 rooms left</p>
```

Um arquivo de página, dois endereços. O português é o padrão e fica sem prefixo.

> [!nao] Todo link passa por localePath
>
> Um `to="/"` comum leva quem está em inglês de volta ao português.

## Datas e preços

Traduzir a palavra não basta. `$1,234.50` e `R$ 1.234,50` são outros formatos. O próprio navegador sabe:

```vue app/pages/preco.vue
<script setup lang="ts">
const { localeProperties } = useI18n()
const preco = computed(() =>
  new Intl.NumberFormat(localeProperties.value.language, { style: 'currency', currency: 'BRL' }).format(1234.5))
</script>

<template>
  <p>{{ preco }}</p>
</template>
```

```bash
curl -s http://localhost:3000/preco | grep -o '<p>[^<]*</p>'
curl -s http://localhost:3000/en/preco | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>R$ 1.234,50</p>
<p>R$1,234.50</p>
```

## Dizer ao Google que são a mesma página

Cada versão deve apontar para as outras, com a etiqueta `hreflang`. O módulo monta:

```vue app/app.vue
<script setup lang="ts">
const cabeca = useLocaleHead()

useHead(() => ({
  htmlAttrs: { lang: cabeca.value.htmlAttrs?.lang },
  link: [...(cabeca.value.link ?? [])],
  meta: [...(cabeca.value.meta ?? [])],
}))
</script>

<template>
  <NuxtPage />
</template>
```

```bash
curl -s http://localhost:3000/en/quartos | grep -oE '<html[^>]*>|hreflang="[^"]*"'
```

```text Resposta (trecho)
lang="en-US"
hreflang="pt-BR"
hreflang="en-US"
```

## Decisões que economizam retrabalho

> [!sim] Idioma no endereço
>
> `/en/quartos` pode ser compartilhado e aparece no Google. Um idioma guardado só em cookie, não.

> [!sim] Frases inteiras
>
> Uma chave por frase. Montar pedaços (`$t('nos') + $t('quartos')`) quebra em outros idiomas, em que a ordem muda.

> [!nao] Não troque o idioma à força
>
> O módulo pode detectar o idioma do navegador na primeira visita. Sempre deixe um seletor à vista, e lembre a escolha.
