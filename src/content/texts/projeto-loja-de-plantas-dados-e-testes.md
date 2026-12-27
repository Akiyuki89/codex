> [!definicao]
>
> Na [parte 1](/conceitos/projeto-loja-de-plantas-com-vue), a loja funcionava com dados fixos. Agora ela ganha o que separa um exemplo de um produto: **rede, falhas, memória e testes**.

> [!analogia] A temporada depois da estreia
>
> Na estreia, tudo deu certo. Na temporada, um ator adoece, falta luz, chove na bilheteria. Uma peça que **dura** tem plano para cada um. Esta parte escreve os planos.

## Passo 1: os dados saem do código

Crie `public/plantas.json`. Tudo o que está em `public` é servido como veio, então ele faz o papel da API:

```json public/plantas.json
[
  { "id": 1, "nome": "Jiboia", "preco": 35, "estoque": 8 },
  { "id": 2, "nome": "Cacto", "preco": 18, "estoque": 0 },
  { "id": 3, "nome": "Samambaia", "preco": 42, "estoque": 3 }
]
```

No `plantas.ts`, fica só a interface `Planta`. Apague a lista. A busca vai num arquivo próprio:

```ts src/plantas/api.ts
import type { Planta } from './plantas'

export async function buscarPlantas(): Promise<Planta[]> {
  const resposta = await fetch(`${import.meta.env.BASE_URL}plantas.json`)
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
  return resposta.json()
}
```

## Passo 2: um composable com os estados

```ts src/plantas/usePlantas.ts
import { ref, shallowRef } from 'vue'
import { buscarPlantas } from './api'
import type { Planta } from './plantas'

export function usePlantas() {
  const plantas = shallowRef<Planta[]>([])
  const estado = ref<'carregando' | 'erro' | 'pronto'>('carregando')

  async function carregar() {
    estado.value = 'carregando'
    try {
      plantas.value = await buscarPlantas()
      estado.value = 'pronto'
    } catch {
      estado.value = 'erro'
    }
  }

  carregar()
  return { plantas, estado, carregar }
}
```

## Passo 3: o catálogo com os quatro estados

```vue src/plantas/CatalogoPagina.vue
<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCarrinhoStore } from '@/carrinho/carrinhoStore'
import CartaoDePlanta from './CartaoDePlanta.vue'
import { usePlantas } from './usePlantas'

const route = useRoute()
const router = useRouter()
const carrinho = useCarrinhoStore()
const { plantas, estado, carregar } = usePlantas()

const busca = computed({
  get: () => String(route.query.busca ?? ''),
  set: (texto) => router.replace({ query: { busca: texto || undefined } }),
})

const encontradas = computed(() =>
  plantas.value.filter((p) => p.nome.toLowerCase().includes(busca.value.toLowerCase())),
)
</script>

<template>
  <h1>Catálogo</h1>
  <label>Buscar <input v-model="busca" type="search" /></label>

  <p v-if="estado === 'carregando'" role="status">Carregando plantas…</p>
  <div v-else-if="estado === 'erro'" role="alert">
    <p>Não foi possível carregar as plantas.</p>
    <button type="button" @click="carregar">Tentar de novo</button>
  </div>
  <p v-else-if="encontradas.length === 0" role="status">Nenhuma planta com esse nome.</p>
  <section v-else class="grade" aria-label="Plantas">
    <div v-for="planta in encontradas" :key="planta.id">
      <CartaoDePlanta :planta="planta" @comprar="carrinho.adicionar" />
      <RouterLink :to="{ name: 'planta', params: { id: planta.id } }">
        Detalhes de {{ planta.nome }}
      </RouterLink>
    </div>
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

## Passo 4: a página de detalhe

Acrescente a rota em `routes`, no `src/router/index.ts`:

```ts rota-de-detalhe.ts
export const rota = {
  path: '/plantas/:id(\\d+)',
  name: 'planta',
  component: () => import('@/plantas/PlantaPagina.vue'),
  props: true,
}
```

No arquivo de rotas, entra só o objeto, sem o `export const rota =`. O `(\\d+)` aceita apenas números, e o `props: true` entrega o `id` como [prop](/conceitos/rotas-dinamicas-no-vue).

```vue src/plantas/PlantaPagina.vue
<script setup lang="ts">
import { computed } from 'vue'
import { useCarrinhoStore } from '@/carrinho/carrinhoStore'
import { usePlantas } from './usePlantas'

const { id } = defineProps<{ id: string }>()
const carrinho = useCarrinhoStore()
const { plantas, estado } = usePlantas()

const planta = computed(() => plantas.value.find((p) => p.id === Number(id)))
</script>

<template>
  <p v-if="estado === 'carregando'" role="status">Carregando…</p>
  <p v-else-if="estado === 'erro'" role="alert">Não foi possível carregar a planta.</p>
  <article v-else-if="planta">
    <h1>{{ planta.nome }}</h1>
    <p>Restam {{ planta.estoque }}</p>
    <button type="button" :disabled="planta.estoque === 0" @click="carrinho.adicionar(planta)">
      Comprar
    </button>
  </article>
  <p v-else>Não temos essa planta.</p>
</template>
```

## Passo 5: o carrinho que sobrevive ao F5

```ts src/carrinho/guardarCarrinho.ts
import { watch } from 'vue'
import { useCarrinhoStore, type ItemDoCarrinho } from './carrinhoStore'

const CHAVE = 'verdejar:carrinho'

function ler(): ItemDoCarrinho[] {
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(dados) ? dados : []
  } catch {
    return []
  }
}

export function guardarCarrinho() {
  const carrinho = useCarrinhoStore()
  carrinho.itens = ler()
  watch(
    () => carrinho.itens,
    (itens) => localStorage.setItem(CHAVE, JSON.stringify(itens)),
    { deep: true },
  )
}
```

Chame `guardarCarrinho()` no `<script setup>` do `App.vue`, depois do `useCarrinhoStore()`. O `try` protege de um texto estragado no navegador da pessoa. Repare que o **preço** também foi guardado: numa loja de verdade, o servidor recalcula tudo na hora de cobrar.

## Passo 6: os testes

```ts src/plantas/CatalogoPagina.spec.ts
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { useCarrinhoStore } from '@/carrinho/carrinhoStore'
import { buscarPlantas } from './api'
import CatalogoPagina from './CatalogoPagina.vue'

vi.mock('./api')

const jiboia = { id: 1, nome: 'Jiboia', preco: 35, estoque: 2 }
const cacto = { id: 2, nome: 'Cacto', preco: 18, estoque: 0 }

async function abrir(endereco = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: CatalogoPagina },
      { path: '/plantas/:id', name: 'planta', component: { render: () => null } },
    ],
  })
  await router.push(endereco)
  const pinia = createPinia()
  const tela = mount(CatalogoPagina, { global: { plugins: [router, pinia] } })
  await flushPromises()
  return { tela, carrinho: useCarrinhoStore(pinia) }
}

beforeEach(() => {
  vi.mocked(buscarPlantas).mockReset().mockResolvedValue([jiboia, cacto])
})

it('respeita a busca que veio no endereço', async () => {
  const { tela } = await abrir('/?busca=ji')

  expect(tela.findAll('h2').map((h) => h.text())).toEqual(['Jiboia'])
})

it('não passa do estoque', async () => {
  const { tela, carrinho } = await abrir()
  const comprar = tela.get('button')

  await comprar.trigger('click')
  await comprar.trigger('click')
  await comprar.trigger('click')

  expect(carrinho.quantidade).toBe(2)
  expect(carrinho.total).toBe(70)
})

it('deixa tentar de novo depois de uma falha', async () => {
  vi.mocked(buscarPlantas).mockRejectedValueOnce(new Error('sem rede'))
  const { tela } = await abrir()
  expect(tela.get('[role="alert"]').text()).toContain('Não foi possível')

  await tela.get('[role="alert"] button').trigger('click')
  await flushPromises()

  expect(tela.findAll('h2')).toHaveLength(2)
})
```

```bash
npx vitest run
npm run build
npm run preview
```

## Confira

1. Coloque duas plantas no carrinho e aperte F5: elas continuam lá.
2. Mude o nome no `fetch` para um arquivo que não existe. Em desenvolvimento, o Vite responde com o `index.html`, o `json()` falha, e o aviso aparece do mesmo jeito.
3. Abra `/plantas/99`: a página diz que não tem essa planta.

## Para continuar

- Troque o `usePlantas` pelo [TanStack Query](/conceitos/tanstack-query-no-vue): o detalhe para de buscar a lista outra vez.
- Faça a página de fechar a compra com um [formulário validado](/conceitos/validacao-de-formularios-no-vue).
- [Publique](/conceitos/build-e-deploy-no-vue) e confira o F5 em `/carrinho`.
- Refaça a loja com o [Nuxt](/tecnologias/nuxtjs) e compare o que sumiu do seu código.

> [!atencao] Onde este projeto para
>
> Não há login, pagamento nem estoque de verdade. Essas três coisas moram no **servidor**: a tela pede, mas quem decide é ele.
