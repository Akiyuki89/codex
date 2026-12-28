> [!definicao]
>
> O [Pinia](/conceitos/pinia) guarda estado em **lojas** (*stores*): valores, contas e ações em um só lugar. No Nuxt, o módulo `@pinia/nuxt` liga tudo: importa as lojas, separa um visitante do outro e envia o estado ao navegador.

> [!analogia] O almoxarifado
>
> O bilhete na geladeira resolve para "comprar leite". Quando a pousada cresce, é preciso um **almoxarifado com responsável**: ele sabe o que tem, faz as contas e anota cada retirada. Ninguém entra e pega sem passar por ele.

```animacao
almoxarifado-nuxtjs
```

## Instalar

```bash
npm install pinia @pinia/nuxt
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
})
```

Não é preciso chamar `createPinia`: o módulo faz isso.

## Uma loja de reservas

```ts app/stores/reserva.ts
export const useReserva = defineStore('reserva', () => {
  const noites = ref(1)
  const diaria = ref(0)

  const total = computed(() => noites.value * diaria.value)

  async function carregarDiaria(quarto: string) {
    const r = await $fetch('/api/diaria', { query: { quarto } })
    diaria.value = r.valor
  }

  return { noites, diaria, total, carregarDiaria }
})
```

```ts server/api/diaria.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

export default defineHandler((event) => {
  return { valor: getQuery(event).quarto === 'mar' ? 420 : 310 }
})
```

O arquivo fica em `app/stores`, e `defineStore`, `useReserva`, `ref` e `computed` chegam sem `import`.

## Usar na página

```vue app/pages/index.vue
<script setup lang="ts">
const reserva = useReserva()
const { noites, total } = storeToRefs(reserva)

await callOnce(() => reserva.carregarDiaria('mar'))
</script>

<template>
  <label>Noites <input v-model.number="noites" type="number" min="1"></label>
  <p>Total: R$ {{ total }}</p>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Total: R$ 420</p>
```

> [!sim] storeToRefs
>
> Tira os valores da loja sem perder a reatividade. As ações saem direto: `const { carregarDiaria } = reserva`.

> [!sim] callOnce
>
> Preenche a loja uma vez, no servidor. Sem ele, o navegador repetiria o pedido.

## O erro mais comum

```ts Evite
await useAsyncData('diaria', () => reserva.carregarDiaria('mar'))
```

A ação não devolve nada, e o `useAsyncData` espera um dado. Ele pode achar que faltou e pedir de novo. Para **executar**, `callOnce`. Para **buscar**, `useAsyncData`.

## Usar a loja fora de um componente

Em um middleware ou plugin, chame a loja **dentro** da função:

```ts app/middleware/reserva.ts
export default defineNuxtRouteMiddleware(() => {
  const reserva = useReserva() // aqui dentro, não no topo do arquivo
  if (reserva.total === 0) return navigateTo('/')
})
```

No topo do arquivo, a loja seria criada uma vez para todos os visitantes, ou daria erro por falta de contexto.

## Preciso do Pinia?

> [!sim] Sim
>
> Carrinho, reserva em etapas, editor: vários valores ligados, com regras, usados em muitas telas.

> [!nao] Não
>
> Guardar a lista que veio da API para mostrar em uma página. O [useFetch](/conceitos/usefetch) já guarda, compartilha por chave e sabe atualizar.

> [!atencao] No meio do caminho
>
> Um ou dois valores soltos cabem em [useState](/conceitos/usestate-no-nuxt). Comece por ele e mude quando incomodar.
