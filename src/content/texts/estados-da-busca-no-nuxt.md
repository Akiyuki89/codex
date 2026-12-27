> [!definicao]
>
> Entre pedir e receber existe um intervalo, e a resposta pode falhar. Uma tela completa cuida de quatro situações: **carregando**, **com dados**, **vazia** e **com erro**. O `status` do `useFetch` diz em qual delas você está.

> [!analogia] O elevador
>
> Você aperta o botão e a luz acende: **está vindo**. Sem a luz, você apertaria de novo ou iria embora. Se ele quebrou, há uma placa, e ela diz por onde subir. Botão sem luz e elevador sem placa são telas que só pensaram no caso feliz.

```animacao
elevador-com-luz-nuxtjs
```

## Esperar antes ou depois de trocar de página

> [!atencao] Só vale para a navegação
>
> Na primeira visita, o servidor sempre espera os dados, com qualquer opção. A escolha abaixo aparece quando a pessoa clica em um [NuxtLink](/conceitos/nuxtlink).

| | `await useFetch(...)` | `useLazyFetch(...)` |
|---|---|---|
| Ao clicar | Fica na página atual até os dados chegarem | Vai na hora |
| A pessoa vê | A página nova já completa | A página nova com "carregando" |
| Você precisa | De um sinal de que algo acontece | Tratar `status` no template |
| Melhor para | Respostas rápidas | Respostas lentas ou secundárias |

## Com await: a barra no topo

O sinal vem pronto. Ponha uma vez no `app.vue`:

```vue app/app.vue
<template>
  <NuxtLoadingIndicator color="#0f766e" />
  <NuxtPage />
</template>
```

É uma linha fina que corre no topo enquanto a próxima página se prepara. Em trocas rápidas ela nem aparece, para não piscar.

## Com lazy: os quatro estados

```ts server/api/quartos.get.ts
import { createError, defineHandler, getQuery } from 'nuxt/server'

export default defineHandler((event) => {
  const { modo } = getQuery(event)
  if (modo === 'erro') throw createError({ status: 503, statusText: 'Fora do ar' })
  if (modo === 'vazio') return []
  return [{ id: 'mar', nome: 'Suíte Mar' }]
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const route = useRoute()
const { data: quartos, status, error, refresh } = useLazyFetch('/api/quartos', {
  query: { modo: computed(() => route.query.modo) },
})
</script>

<template>
  <p v-if="status === 'pending' || status === 'idle'" role="status">Carregando os quartos…</p>

  <div v-else-if="error" role="alert">
    <p>Não conseguimos carregar os quartos ({{ error.status }}).</p>
    <button @click="refresh()">Tentar de novo</button>
  </div>

  <p v-else-if="!quartos?.length">Nenhum quarto livre nessas datas.</p>

  <ul v-else>
    <li v-for="q in quartos" :key="q.id">{{ q.nome }}</li>
  </ul>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<li>[^<]*</li>'
curl -s 'http://localhost:3000/?modo=vazio' | grep -o '<p>[^<]*</p>'
curl -s 'http://localhost:3000/?modo=erro' | grep -o '<p>[^<]*</p>'
```

```text Resposta
<li>Suíte Mar</li>
<p>Nenhum quarto livre nessas datas.</p>
<p>Não conseguimos carregar os quartos (503).</p>
```

A ordem importa: primeiro carregando, depois erro, depois vazio, por último a lista.

## Não apague a tela ao atualizar

Durante um `refresh`, `status` volta a `pending`, e a lista antiga ainda está em `data`. Trocar tudo por "carregando" faz a tela piscar. Mostre o aviso só quando não houver nada:

```vue Trecho do template
<p v-if="status === 'pending' && !quartos">Carregando…</p>
<ul v-else :aria-busy="status === 'pending'">…</ul>
```

## O erro não aparece sozinho

> [!nao] useFetch não lança
>
> Se a API falhar, a página abre com status 200 e `error` preenchido. Se ninguém olhar para `error`, a pessoa vê uma tela em branco.

Quando a página não faz sentido sem o dado, transforme em erro de verdade:

```vue app/pages/quartos/[id].vue
<script setup lang="ts">
const route = useRoute()
const { data: quarto, error } = await useFetch<{ nome: string }>(() => `/api/quartos/${route.params.id}`)

if (error.value) {
  throw createError({ status: error.value.status, message: 'Quarto não encontrado', fatal: true })
}
</script>

<template>
  <h1>{{ quarto?.nome }}</h1>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/quartos/lua
```

```text Resposta
404
```

Assim o status 404 chega ao Google e à [página de erro](/conceitos/pagina-de-erro-no-nuxt).
