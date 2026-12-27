> [!definicao]
>
> Aqui você monta uma **loja inteira**, pequena e completa: um catálogo com busca, um carrinho e duas páginas. É a trilha toda trabalhando junta.

> [!analogia] A noite de estreia
>
> Você ensaiou cada cena em separado: a entrada, a luz, a troca de roupa. Na estreia, elas acontecem **em ordem, uma puxando a outra**. É montando a peça inteira que se descobre onde uma cena encosta na seguinte.

## O que vamos montar

```arvore
src/
├── plantas/
│   ├── plantas.ts  # o tipo e os dados
│   ├── CartaoDePlanta.vue
│   └── CatalogoPagina.vue
├── carrinho/
│   ├── carrinhoStore.ts
│   └── CarrinhoPagina.vue
├── router/
│   └── index.ts
├── App.vue
└── main.ts
```

| Dado | Mora em | Por quê |
| --- | --- | --- |
| Plantas | Um arquivo, por enquanto | Trocar por uma API depois não mexe na tela |
| Texto da busca | [Endereço](/conceitos/filtros-na-url-com-vue) | Dá para voltar e compartilhar |
| Carrinho | [Store](/conceitos/pinia) | O topo e a página usam |

## Passo 1: criar

```bash
npm create vue@latest loja-de-plantas -- --ts --router --pinia --vitest --bare
cd loja-de-plantas
npm install
npm run dev
```

O `src/main.ts` já vem ligando o Pinia e o Router. Não precisa mexer nele. Apague dois exemplos que vieram junto: `src/stores/counter.ts` e a pasta `src/__tests__`, que testa o texto da página inicial original.

## Passo 2: os dados

```ts src/plantas/plantas.ts
export interface Planta {
  id: number
  nome: string
  preco: number
  estoque: number
}

export const plantas: Planta[] = [
  { id: 1, nome: 'Jiboia', preco: 35, estoque: 8 },
  { id: 2, nome: 'Cacto', preco: 18, estoque: 0 },
  { id: 3, nome: 'Samambaia', preco: 42, estoque: 3 },
]
```

## Passo 3: o carrinho

```ts src/carrinho/carrinhoStore.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Planta } from '@/plantas/plantas'

export interface ItemDoCarrinho {
  planta: Planta
  quantidade: number
}

export const useCarrinhoStore = defineStore('carrinho', () => {
  const itens = ref<ItemDoCarrinho[]>([])

  const quantidade = computed(() => itens.value.reduce((soma, i) => soma + i.quantidade, 0))
  const total = computed(() =>
    itens.value.reduce((soma, i) => soma + i.planta.preco * i.quantidade, 0),
  )

  function adicionar(planta: Planta) {
    const item = itens.value.find((i) => i.planta.id === planta.id)
    if (!item) {
      if (planta.estoque > 0) itens.value.push({ planta, quantidade: 1 })
    } else if (item.quantidade < planta.estoque) {
      item.quantidade++
    }
  }

  function remover(id: number) {
    itens.value = itens.value.filter((i) => i.planta.id !== id)
  }

  return { itens, quantidade, total, adicionar, remover }
})
```

A regra do estoque está **aqui**, num lugar só. Nenhuma tela consegue esquecê-la.

## Passo 4: o cartão

```vue src/plantas/CartaoDePlanta.vue
<script setup lang="ts">
import type { Planta } from './plantas'

const { planta } = defineProps<{ planta: Planta }>()
const emit = defineEmits<{ comprar: [planta: Planta] }>()
</script>

<template>
  <article>
    <h2>{{ planta.nome }}</h2>
    <p>R$ {{ planta.preco.toFixed(2) }}</p>
    <button type="button" :disabled="planta.estoque === 0" @click="emit('comprar', planta)">
      {{ planta.estoque === 0 ? 'Esgotada' : 'Comprar' }}
    </button>
  </article>
</template>
```

Ele não conhece o carrinho. Só [avisa](/conceitos/emits-no-vue).

## Passo 5: o catálogo

```vue src/plantas/CatalogoPagina.vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCarrinhoStore } from '@/carrinho/carrinhoStore'
import CartaoDePlanta from './CartaoDePlanta.vue'
import { plantas } from './plantas'

const route = useRoute()
const router = useRouter()
const carrinho = useCarrinhoStore()

const busca = computed({
  get: () => String(route.query.busca ?? ''),
  set: (texto) => router.replace({ query: { busca: texto || undefined } }),
})

const encontradas = computed(() =>
  plantas.filter((p) => p.nome.toLowerCase().includes(busca.value.toLowerCase())),
)
</script>

<template>
  <h1>Catálogo</h1>
  <label>Buscar <input v-model="busca" type="search" /></label>

  <p v-if="encontradas.length === 0" role="status">Nenhuma planta com esse nome.</p>
  <section v-else class="grade" aria-label="Plantas">
    <CartaoDePlanta
      v-for="planta in encontradas"
      :key="planta.id"
      :planta="planta"
      @comprar="carrinho.adicionar"
    />
  </section>
</template>

<style scoped>
.grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 1rem;
}
</style>
```

O `busca` é um [computed que também grava](/conceitos/computed-no-vue): ler vem do endereço, digitar muda o endereço.

## Passo 6: a página do carrinho

```vue src/carrinho/CarrinhoPagina.vue
<script setup lang="ts">
import { useCarrinhoStore } from './carrinhoStore'

const carrinho = useCarrinhoStore()
</script>

<template>
  <h1>Carrinho</h1>
  <p v-if="carrinho.itens.length === 0">Seu carrinho está vazio.</p>
  <template v-else>
    <ul>
      <li v-for="item in carrinho.itens" :key="item.planta.id">
        {{ item.quantidade }} × {{ item.planta.nome }}
        <button type="button" @click="carrinho.remover(item.planta.id)">
          Remover {{ item.planta.nome }}
        </button>
      </li>
    </ul>
    <p>Total: R$ {{ carrinho.total.toFixed(2) }}</p>
  </template>
</template>
```

## Passo 7: rotas e moldura

```ts src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import CatalogoPagina from '@/plantas/CatalogoPagina.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'catalogo', component: CatalogoPagina },
    {
      path: '/carrinho',
      name: 'carrinho',
      component: () => import('@/carrinho/CarrinhoPagina.vue'),
    },
  ],
})

export default router
```

```vue src/App.vue
<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useCarrinhoStore } from '@/carrinho/carrinhoStore'

const carrinho = useCarrinhoStore()
</script>

<template>
  <header>
    <nav aria-label="Principal">
      <RouterLink :to="{ name: 'catalogo' }">Verdejar</RouterLink>
      <RouterLink :to="{ name: 'carrinho' }">Carrinho ({{ carrinho.quantidade }})</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>
```

## Confira

1. Digite `ja` na busca: nenhuma planta tem esse trecho, e aparece o aviso.
2. Troque por `ji`: sobra a Jiboia, e o endereço termina em `?busca=ji`.
3. Compre três vezes. O topo mostra **Carrinho (3)**, sem que o catálogo saiba que o topo existe.
4. O botão do Cacto está desligado: não há estoque.
5. Aperte F5: a busca continua, e o carrinho **some**. Isso se resolve na [parte 2](/conceitos/projeto-loja-de-plantas-dados-e-testes).

> [!atencao] Pare e altere
>
> Antes de seguir, acrescente sozinho um botão “diminuir” no carrinho. Você vai mexer na store e em uma tela, e em mais nada. Se precisou mexer em mais lugares, releia o passo 3.
