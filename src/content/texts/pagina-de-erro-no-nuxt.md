> [!definicao]
>
> Quando algo impede a página de aparecer, o Nuxt mostra uma tela de erro. Criando o arquivo **`app/error.vue`**, essa tela passa a ser sua: com a sua marca, um texto claro e um caminho de volta.

> [!analogia] A placa de desvio
>
> A ponte caiu. Um buraco sem aviso assusta. Uma placa diz **o que houve e por onde seguir**. E se só uma lâmpada queimou, não se fecha a estrada inteira: põe-se um cone em volta dela.

```animacao
placa-de-desvio-nuxtjs
```

## A sua tela

```vue app/error.vue
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const naoExiste = computed(() => props.error.status === 404)
</script>

<template>
  <main>
    <h1>{{ naoExiste ? 'Página não encontrada' : 'Tivemos um problema' }}</h1>
    <p>{{ naoExiste ? 'O endereço mudou ou foi digitado errado.' : 'Já fomos avisados. Tente de novo em instantes.' }}</p>
    <button @click="clearError({ redirect: '/' })">Voltar ao início</button>
  </main>
</template>
```

```vue app/pages/index.vue
<template>
  <h1>Início</h1>
</template>
```

```bash
curl -s -H 'accept: text/html' http://localhost:3000/nao-existe | grep -o '<h1>[^<]*</h1>'
curl -s -o /dev/null -w '%{http_code}\n' -H 'accept: text/html' http://localhost:3000/nao-existe
```

```text Resposta
<h1>Página não encontrada</h1>
404
```

O arquivo fica ao lado do `app.vue`, e **não** em `pages`. Ele não é uma rota, então `definePageMeta` não vale ali. Para usar um layout, envolva o conteúdo em `<NuxtLayout>`.

> [!sim] clearError
>
> O erro fica ativo até alguém limpar. Um link comum pode não bastar. Use `clearError({ redirect: '/' })`.

## Provocar o erro

Uma página que não achou o seu dado deve dizer isso com um status:

```vue app/pages/quartos/[id].vue
<script setup lang="ts">
const route = useRoute()
const { data: quarto } = await useFetch<{ nome: string }>(() => `/api/quartos/${route.params.id}`)

if (!quarto.value) {
  throw createError({ status: 404, message: 'Quarto não encontrado', fatal: true })
}
</script>

<template>
  <h1>{{ quarto?.nome }}</h1>
</template>
```

```ts server/api/quartos/[id].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => {
  if (getRouterParam(event, 'id') !== 'mar') throw createError({ status: 404, message: 'Não existe' })
  return { nome: 'Suíte Mar' }
})
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/quartos/mar
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/quartos/lua
```

```text Resposta
200
404
```

> [!nao] Sem o createError, seria 200
>
> A página abriria vazia, com status de sucesso. O Google guardaria uma página em branco como se fosse boa.

| | No servidor | No navegador |
|---|---|---|
| `throw createError({...})` | Mostra a tela de erro | Só interrompe o componente |
| Com `fatal: true` | Mostra a tela de erro | Mostra a tela de erro |

Por isso o `fatal: true` no exemplo: a pessoa pode chegar à página por um clique.

## Cercar um pedaço

Um mapa quebrado não deveria derrubar a reserva. O `NuxtErrorBoundary` cerca uma parte:

```vue app/pages/reserva.vue
<script setup lang="ts">
const quebrar = ref(false)
</script>

<template>
  <main>
    <h1>Reserva</h1>
    <button @click="quebrar = true">Abrir mapa</button>
    <NuxtErrorBoundary>
      <MapaFragil :quebrar="quebrar" />
      <template #error="{ clearBoundaryError }">
        <p>O mapa não abriu.</p>
        <button @click="quebrar = false; clearBoundaryError()">Tentar de novo</button>
      </template>
    </NuxtErrorBoundary>
  </main>
</template>
```

```vue app/components/MapaFragil.vue
<script setup lang="ts">
const props = defineProps<{ quebrar: boolean }>()
const texto = computed(() => {
  if (props.quebrar) throw new Error('mapa fora do ar')
  return 'Mapa'
})
</script>

<template>
  <p>{{ texto }}</p>
</template>
```

O título e o resto da página continuam ali.

> [!nao] Só no navegador
>
> No Nuxt 4, o componente não segura erros durante a montagem no servidor. Há uma opção experimental, `ssrErrorBoundary`, que o Nuxt 5 liga por padrão.

## Um bom texto de erro

- Diga o que houve, sem culpar quem lê.
- Ofereça uma saída: início, busca ou telefone.
- Não mostre a mensagem técnica. Mande-a para o seu [monitoramento](/conceitos/observabilidade-no-nuxt).
- Mantenha a tela leve. Se ela depender de uma API, pode quebrar junto.
