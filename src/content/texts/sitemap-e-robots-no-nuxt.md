> [!definicao]
>
> O **`sitemap.xml`** é uma lista das páginas do site, feita para os buscadores. O **`robots.txt`** diz aos robôs por onde andar. Dois módulos do Nuxt geram esses arquivos.

> [!analogia] O mapa na entrada do parque
>
> O **mapa** mostra todas as trilhas, até a que fica escondida atrás do lago. A **placa** "não entre nesta área" vale para quem respeita placas. Para impedir de verdade, é preciso uma cerca com cadeado.

```animacao
mapa-do-parque-nuxtjs
```

## Instalar

```bash
npm install @nuxtjs/sitemap @nuxtjs/robots
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/sitemap', '@nuxtjs/robots'],
  site: { url: 'https://ventosul.example', name: 'Vento Sul' },
  sitemap: {
    sources: ['/api/paginas'],
    exclude: ['/painel/**'],
  },
  robots: {
    disallow: ['/painel'],
  },
})
```

O `site.url` é obrigatório: o sitemap exige endereços completos.

## Páginas que vêm do banco

O módulo enxerga os arquivos de `app/pages`, mas não sabe quais quartos existem. Uma rota sua conta:

```ts server/api/paginas.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  // em um projeto real, viria do banco
  return ['mar', 'serra'].map((id) => ({ loc: `/quartos/${id}`, lastmod: '2026-12-01' }))
})
```

```vue app/pages/index.vue
<template>
  <h1>Início</h1>
</template>
```

```vue app/pages/quartos/[id].vue
<template>
  <h1>{{ $route.params.id }}</h1>
</template>
```

```bash
curl -s http://localhost:3000/sitemap.xml | grep -o '<loc>[^<]*</loc>'
```

```text Resposta
<loc>https://ventosul.example/</loc>
<loc>https://ventosul.example/quartos/mar</loc>
<loc>https://ventosul.example/quartos/serra</loc>
```

## O robots.txt

```bash
curl -s http://localhost:3000/robots.txt | grep -iE 'disallow|sitemap:'
```

```text Resposta
Disallow: /painel
Sitemap: https://ventosul.example/sitemap.xml
```

Os dois módulos conversam: o endereço do sitemap entrou sozinho.

> [!nao] robots.txt não esconde
>
> O arquivo é público e, na prática, **anuncia** o que você não queria mostrar. Quem protege o painel é o [login](/conceitos/proteger-rotas-no-nuxt).

> [!nao] Disallow não tira do Google
>
> Uma página bloqueada ainda pode aparecer no resultado, sem descrição, se outro site apontar para ela. Para tirar, use [`noindex`](/conceitos/meta-tags-no-nuxt) e **deixe** o robô entrar para ler o aviso.

> [!atencao] Não bloqueie a API
>
> Se as páginas buscam dados em `/api` pelo navegador, o robô do Google precisa chegar lá para vê-las completas. O próprio módulo avisa disso no build.

## O site de teste

Uma cópia em `teste.ventosul.example` compete com o site verdadeiro. Feche tudo nela com uma variável:

```bash
NUXT_SITE_INDEXABLE=false node .output/server/index.mjs
```

## Sem módulo

Para um site pequeno, basta um arquivo `public/robots.txt` e uma rota:

```ts server/routes/mapa.xml.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  const urls = ['/', '/quartos/mar'].map((p) => `<url><loc>https://ventosul.example${p}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`
  return new Response(xml, { headers: { 'content-type': 'application/xml' } })
})
```

```bash
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://localhost:3000/mapa.xml
```

```text Resposta
200 application/xml
```

## Depois de publicar

Cadastre o site no [Google Search Console](https://search.google.com/search-console) e informe o endereço do sitemap. Ali você vê quais páginas foram lidas e quais deram erro.

> [!atencao] O pacote completo
>
> `@nuxtjs/seo` instala de uma vez sitemap, robots, imagem de prévia gerada, dados estruturados e verificação de links.
