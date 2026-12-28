> [!definicao]
>
> Os dados que a página buscou são uma **foto do momento**. Se alguém reserva um quarto, a foto envelhece. Atualizar é tirar outra: com `refresh`, com `refreshNuxtData` ou deixando uma ref mudar.

> [!analogia] O quadro da recepção
>
> O quadro diz "3 vagas". Chega uma reserva. O sistema já sabe que são 2, mas o quadro **continua dizendo 3** até alguém ir lá, conferir e escrever de novo. O `refresh` é essa pessoa.

```animacao
quadro-da-recepcao-nuxtjs
```

## Depois de salvar, atualize

```ts server/utils/vagas.ts
let vagas = 3

export const lerVagas = () => vagas
export const reservar = () => --vagas
```

```ts server/api/vagas.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ vagas: lerVagas() }))
```

```ts server/api/reservas.post.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ restam: reservar() }))
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data, refresh } = await useFetch('/api/vagas', { key: 'vagas' })

async function reservarQuarto() {
  await $fetch('/api/reservas', { method: 'POST' })
  await refresh()
}
</script>

<template>
  <p>{{ data?.vagas }} vagas</p>
  <button @click="reservarQuarto">Reservar</button>
</template>
```

São dois passos: `$fetch` grava, `refresh` relê. Sem o segundo, a tela continua com o número antigo.

## Atualizar de longe

Quando o botão está em um componente e a lista em outro, use a [chave](/conceitos/chaves-de-dados-no-nuxt):

```vue app/components/BotaoReservar.vue
<script setup lang="ts">
async function reservarQuarto() {
  await $fetch('/api/reservas', { method: 'POST' })
  await refreshNuxtData('vagas')
}
</script>

<template>
  <button @click="reservarQuarto">Reservar</button>
</template>
```

`refreshNuxtData()` sem nome atualiza tudo o que está na tela. `clearNuxtData('vagas')` apaga o dado, sem buscar.

## Atualizar quando algo muda

Refs passadas em `query`, `body` ou na URL já refazem o pedido. Em um campo de busca, isso daria um pedido por letra. Espere a pessoa parar de digitar:

```vue app/pages/busca.vue
<script setup lang="ts">
const texto = ref('')
const termo = ref('')
let espera: ReturnType<typeof setTimeout> | undefined

watch(texto, (novo) => {
  clearTimeout(espera)
  espera = setTimeout(() => (termo.value = novo), 300)
})

const { data } = await useFetch('/api/busca', { query: { termo } })
</script>

<template>
  <input v-model="texto" aria-label="Buscar quarto">
  <p>Resultado para "{{ data?.termo }}"</p>
</template>
```

```ts server/api/busca.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

export default defineHandler((event) => ({ termo: String(getQuery(event).termo ?? '') }))
```

O pedido só depende de `termo`, que muda 300 milissegundos depois da última letra.

Para uma mudança que **não** vai no pedido, use a opção `watch: [idioma]`. Para desligar tudo isso, `watch: false`.

## De tempos em tempos

```ts Só no navegador, e com limpeza
let relogio: ReturnType<typeof setInterval> | undefined
onMounted(() => { relogio = setInterval(() => refresh(), 30_000) })
onUnmounted(() => clearInterval(relogio))
```

O `setInterval` fica no `onMounted` para não rodar no servidor, onde nunca seria parado. Se a informação precisa chegar no segundo em que acontece, veja [tempo real](/conceitos/tempo-real-no-nuxt).

## Atualização otimista

É mudar a tela **antes** da resposta, apostando que vai dar certo:

```vue app/pages/otimista.vue
<script setup lang="ts">
const { data } = await useFetch('/api/vagas', { key: 'vagas-otimista' })

async function reservarQuarto() {
  const antes = data.value
  if (!antes) return
  data.value = { vagas: antes.vagas - 1 } // aposta
  try {
    await $fetch('/api/reservas', { method: 'POST' })
  } catch {
    data.value = antes // deu errado: volta atrás
  }
}
</script>

<template>
  <p>{{ data?.vagas }} vagas</p>
  <button @click="reservarQuarto">Reservar</button>
</template>
```

> [!sim] Bom para
>
> Curtir, marcar como lido, reordenar uma lista: quase sempre dá certo, e errar custa pouco.

> [!nao] Evite em
>
> Pagamento e reserva da última vaga. Não diga "reservado" antes de o servidor confirmar.

> [!atencao] Vários refresh seguidos
>
> Por padrão, um pedido novo cancela o anterior (`dedupe: 'cancel'`). Para o contrário, esperar o que já está em andamento, chame `refresh({ dedupe: 'defer' })`.
