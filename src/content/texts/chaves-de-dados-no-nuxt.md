> [!definicao]
>
> Toda busca do Nuxt guarda o resultado em um lugar com nome. Esse nome é a **chave** (*key*). Duas buscas com a **mesma chave** usam os mesmos dados. Com chaves diferentes, cada uma tem os seus.

> [!analogia] O guarda-volumes
>
> Cada mala recebe um número. Quem chega com o número 12 recebe a mala 12, seja o dono, seja o irmão dele. Se duas malas diferentes ganhassem o **mesmo número**, alguém iria embora com a bagagem errada.

```animacao
guarda-volumes-nuxtjs
```

## Um pedido, dois componentes

O cabeçalho mostra o total de quartos, e a lista mostra os nomes. Com a mesma chave, só há um pedido:

```ts server/api/quartos.get.ts
import { defineHandler } from 'nuxt/server'

let pedidos = 0

export default defineHandler(() => {
  pedidos++
  return { pedidos, nomes: ['Suíte Mar', 'Chalé Serra'] }
})
```

```ts app/composables/useQuartos.ts
export function useQuartos() {
  return useFetch('/api/quartos', { key: 'quartos', dedupe: 'defer' })
}
```

```vue app/components/TotalDeQuartos.vue
<script setup lang="ts">
const { data } = await useQuartos()
</script>

<template>
  <p>{{ data?.nomes.length }} quartos, {{ data?.pedidos }} pedido</p>
</template>
```

```vue app/components/ListaDeQuartos.vue
<script setup lang="ts">
const { data } = await useQuartos()
</script>

<template>
  <p>{{ data?.nomes.join(' e ') }}, {{ data?.pedidos }} pedido</p>
</template>
```

```vue app/pages/index.vue
<template>
  <TotalDeQuartos />
  <ListaDeQuartos />
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>2 quartos, 1 pedido</p>
<p>Suíte Mar e Chalé Serra, 1 pedido</p>
```

> [!sim] dedupe: 'defer'
>
> Quer dizer "se já há um pedido desses em andamento, espere por ele". O padrão é `'cancel'`: cancela e faz outro. Sem essa opção, os dois componentes mostrariam os mesmos dados, mas o servidor teria feito **2 pedidos**.

Isso vale para componentes que aparecem lado a lado. Se a página já buscou e só depois desenha o filho, passe o dado por [prop](/conceitos/props-no-vue) ou leia com `useNuxtData`, logo abaixo.

Pôr a busca em um [composable](/conceitos/composables-no-nuxt) garante que a chave e as opções sejam sempre iguais.

## Sem chave explícita

O `useFetch` monta uma chave com a URL, as opções e **o lugar da chamada no código**. Por isso, dois componentes com a mesma URL e sem `key` fazem dois pedidos. O `useAsyncData` sem chave usa só o lugar da chamada.

## O id faz parte da chave

```ts Errado: todos os quartos com o mesmo número de mala
useAsyncData('quarto', () => $fetch(`/api/quartos/${id}`))
```

```ts Certo
const route = useRoute()
useAsyncData(
  () => `quarto-${route.params.id}`,
  () => $fetch(`/api/quartos/${route.params.id}`),
)
```

No primeiro caso, a página do Chalé Serra pode mostrar por um instante os dados da Suíte Mar. No segundo, a chave é uma função: quando o id muda, o Nuxt troca de gaveta e busca de novo.

## Ler o que já está guardado

`useNuxtData` lê os dados de uma chave **sem fazer pedido**. Um uso comum é mostrar na página de detalhe o que a lista já trouxe:

```ts Na página do quarto
const { data: lista } = useNuxtData<Quarto[]>('quartos')

const { data: quarto } = useLazyFetch(`/api/quartos/${id}`, {
  key: `quarto-${id}`,
  default: () => lista.value?.find((q) => q.id === id),
})
```

O nome e o preço aparecem na hora, e o resto chega em seguida.

## Não buscar de novo ao voltar

Quando ninguém mais na tela usa uma chave, o Nuxt descarta os dados. Ao voltar para a página, pede outra vez. Para manter por mais tempo, diga de onde tirar a cópia:

```vue app/pages/sobre.vue
<script setup lang="ts">
const { data } = await useFetch('/api/quartos', {
  key: 'quartos-sobre',
  getCachedData(key, nuxtApp, ctx) {
    // refresh pedido por você sempre busca de novo
    if (ctx.cause === 'refresh:manual') return undefined
    return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
  },
})
</script>

<template>
  <p>{{ data?.nomes.length }} quartos</p>
</template>
```

Se a função devolver algo, não há pedido. Se devolver `undefined`, o Nuxt busca.

> [!nao] Opções diferentes na mesma chave
>
> `transform`, `pick`, `default`, `deep`, `getCachedData` e o handler precisam ser iguais em todas as chamadas com a mesma chave. O Nuxt avisa no terminal, em desenvolvimento, quando não são.
