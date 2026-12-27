> [!definicao]
>
> Se o site conversa com uma API em outro endereço, cada pedido repete a mesma coisa: o endereço, o idioma, o que fazer quando dá erro. **`createUseFetch`** cria uma versão sua do [useFetch](/conceitos/usefetch) com tudo isso já preenchido.

> [!analogia] O formulário pré-preenchido
>
> A pousada manda dez cartas por dia para a mesma transportadora. Alguém imprimiu envelopes com **remetente, destino e selo**. Agora só falta pôr a carta dentro. Se a transportadora mudar de rua, troca-se um modelo, e não dez cartas.

```animacao
envelope-pronto-nuxtjs
```

## Criar o seu

```ts app/composables/useApi.ts
export const useApi = createUseFetch({
  baseURL: '/api/v1',
  timeout: 5000,
  onRequest({ options }) {
    options.headers.set('accept-language', 'pt-BR')
  },
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data } = await useApi<{ nome: string, idioma: string }>('/quarto')
</script>

<template>
  <p>{{ data?.nome }} ({{ data?.idioma }})</p>
</template>
```

```ts server/api/v1/quarto.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => ({
  nome: 'Suíte Mar',
  idioma: event.req.headers.get('accept-language'),
}))
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Suíte Mar (pt-BR)</p>
```

> [!nao] Tem de ser exportado de composables
>
> O Nuxt transforma `createUseFetch` durante o build para gerar as chaves. Use `export const`, em um arquivo de `app/composables`.

## Padrão ou regra

Um objeto dá **padrões**: quem chama pode trocar. Uma função dá **regras**: o que ela devolve vence.

```ts app/composables/useApiFixa.ts
export const useApiFixa = createUseFetch(() => ({
  baseURL: '/api/v1', // ninguém muda
}))
```

## Interceptors: antes e depois

O `onRequest` do primeiro exemplo é um *interceptor*: uma função que o pedido atravessa no caminho. Há outros:

```ts app/composables/useApiComLogin.ts
export const useApiComLogin = createUseFetch({
  baseURL: '/api/v1',
  onRequest({ options }) {
    options.headers.set('x-origem', 'site')
  },
  async onResponseError({ response }) {
    if (response.status === 401) await navigateTo('/entrar')
  },
})
```

| Interceptor | Quando roda |
|---|---|
| `onRequest` | Antes de sair. Bom para cabeçalhos |
| `onRequestError` | O pedido nem chegou: sem rede, tempo esgotado |
| `onResponse` | Chegou uma resposta |
| `onResponseError` | A resposta veio com 4xx ou 5xx |

## E o $fetch?

Ações em cliques também precisam dessas opções. Crie uma instância em um [plugin](/conceitos/plugins-do-nuxt):

```ts app/plugins/api.ts
export default defineNuxtPlugin(() => {
  const api = $fetch.create({ baseURL: '/api/v1', timeout: 5000 })
  return { provide: { api } }
})
```

```vue app/components/BotaoVer.vue
<script setup lang="ts">
const { $api } = useNuxtApp()
const nome = ref('')

async function ver() {
  const r = await $api<{ nome: string }>('/quarto')
  nome.value = r.nome
}
</script>

<template>
  <button @click="ver">Ver quarto</button> {{ nome }}
</template>
```

## O endereço muda por ambiente

Não escreva `https://api.pousada.com` no código. Guarde em `runtimeConfig.public` e leia dentro da função, que roda a cada chamada:

```ts app/composables/useApiPublica.ts
export const useApiPublica = createUseFetch(() => ({
  baseURL: useRuntimeConfig().public.apiBase as string,
}))
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: { public: { apiBase: '/api/v1' } },
})
```

Mais em [runtimeConfig](/conceitos/runtime-config).

## E se a API pede uma chave secreta?

> [!nao] Nunca no useFetch
>
> Tudo o que o componente conhece chega ao navegador, inclusive a chave. Qualquer visitante pode copiá-la.

Faça uma rota que repassa o pedido, e deixe a chave nela:

**Quem guarda a chave**

```fluxo
Navegador [/api/clima, sem chave]
Rota do Nuxt [acrescenta a chave]
API do clima [responde]
```

```ts server/api/clima.get.ts
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(() => {
  const { climaToken } = useRuntimeConfig()
  return $fetch('https://api.clima.example/hoje', {
    headers: { authorization: `Bearer ${climaToken}` },
  })
})
```

De quebra, a página chama um endereço do próprio site, e some o problema de [CORS](/conceitos/cors-helmet-rate-limit-e-compression).
