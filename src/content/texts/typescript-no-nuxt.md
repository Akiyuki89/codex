> [!definicao]
>
> O Nuxt entende TypeScript **sem configuração**. Ele também **gera tipos** a partir do seu projeto: sabe quais componentes existem, quais rotas há e o que cada rota de API devolve.

> [!analogia] O corretor do celular
>
> O corretor sublinha a palavra errada **enquanto você digita**, e ele aprende os nomes da sua agenda. Mas ele não impede ninguém de apertar *enviar*. No Nuxt é igual: o editor sublinha, o build **envia assim mesmo**, e o `typecheck` é a releitura antes de mandar.

```animacao
corretor-do-celular-nuxtjs
```

## A tela sabe o que a API devolve

```ts server/api/quartos.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return [{ id: 1, nome: 'Suíte Mar', diaria: 320 }]
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data: quartos } = await useFetch('/api/quartos')
</script>

<template>
  <ul>
    <li v-for="quarto in quartos" :key="quarto.id">{{ quarto.nome }}</li>
  </ul>
</template>
```

Você não escreveu tipo nenhum, e o editor já sabe que `quarto.nome` é texto. Se alguém trocar `nome` por `titulo` na API, esta página passa a ter um erro. Veja o que o `typecheck` diz se a página pedir `quarto.titulo`:

```text
app/pages/index.vue(7,62): error TS2339: Property 'titulo' does not exist on type
'SerializeObject<{ id: number; nome: string; diaria: number; }>'.
```

## Conferir de verdade

O `nuxt dev` e o `nuxt build` **não** param por erro de tipo. Quem confere:

```bash
npm install -D vue-tsc typescript@6
npx nuxt typecheck
```

> [!sim] Rode a cada envio
>
> Ponha o `npx nuxt typecheck` na verificação automática do repositório. É o jeito de um erro de tipo não chegar ao ar.

Para conferir também durante o build, use `typescript: { typeCheck: 'build' }` no `nuxt.config.ts`. Ele fica mais lento.

## Endereços com tipo

```ts nuxt.config.ts
export default defineNuxtConfig({
  experimental: { typedPages: true },
})
```

Com o `typedPages`, o Nuxt conhece a lista de páginas. O `useRoute` recebe o nome da rota e devolve os parâmetros certos:

```vue app/pages/quartos/[slug].vue
<script setup lang="ts">
const route = useRoute('quartos-slug')
const slug = route.params.slug
</script>

<template>
  <main>{{ slug.toUpperCase() }}</main>
</template>
```

O nome `quartos-slug` vem do caminho, com hífens no lugar das barras. Sem o `typedPages`, `route.params.slug` poderia ser um texto ou uma lista, e o `toUpperCase` seria recusado.

## Dados de fora

O Nuxt só conhece a **sua** API. Para uma externa, diga o formato:

```ts app/composables/useClima.ts
interface Clima {
  graus: number
  ceu: string
}

export const useClima = () => useFetch<Clima>('https://clima.example.com/hoje')
```

> [!atencao] Isso é uma promessa
>
> O `<Clima>` diz ao TypeScript em que acreditar. Ninguém confere a resposta de verdade. Se o dado importa, [valide](/conceitos/validacao-no-nuxt) quando ele chega.

## Onde estão os tipos

O `tsconfig.json` do projeto só aponta para quatro arquivos dentro de `.nuxt/`, um para cada mundo: telas, servidor, compartilhado e configuração. Por isso `document` é aceito numa página e recusado em `server/`.

> [!nao] Editar o tsconfig.json
>
> Suas mudanças brigam com as geradas. Ajuste pelo `nuxt.config.ts`, em `typescript.tsConfig`.

> [!atencao] Tudo sublinhado depois de clonar?
>
> A pasta `.nuxt/` não vai para o Git, e sem ela não há tipos. O `npm install` costuma recriá-la. Se não recriou, rode `npx nuxt prepare` e reinicie o servidor de TypeScript do editor.
