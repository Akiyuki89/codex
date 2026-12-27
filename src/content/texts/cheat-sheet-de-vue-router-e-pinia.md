> [!definicao]
>
> A continuação da [cola de Vue](/conceitos/cheat-sheet-de-vue): **rotas, estado global, tipos e testes**, para consulta rápida.

## Rotas

```ts router.ts
import { createRouter, createWebHistory } from 'vue-router'

const Pagina = { template: '<p>Página</p>' }

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'inicio', component: Pagina },
    { path: '/plantas/:id(\\d+)', name: 'planta', component: Pagina, props: true },
    {
      path: '/conta',
      component: Pagina,
      meta: { exigeLogin: true },
      children: [{ path: 'pedidos', component: Pagina }],
    },
    { path: '/antigo', redirect: { name: 'inicio' } },
    { path: '/:resto(.*)*', name: 'nao-achou', component: Pagina },
  ],
  scrollBehavior: (to, from, salva) => salva ?? { top: 0 },
})

const logado = () => false

router.beforeEach((to) => {
  if (to.meta.exigeLogin && !logado()) return { name: 'inicio', query: { voltar: to.fullPath } }
})
```

Em projeto de verdade, troque `component: Pagina` por `component: () => import('./Pagina.vue')`.

| Escreva | Para |
| --- | --- |
| `<RouterLink :to="{ name: 'planta', params: { id: 7 } }">` | [Link](/conceitos/navegacao-no-vue-router) |
| `<RouterView />` | Onde a página aparece |
| `useRoute().params.id` | Ler o [parâmetro](/conceitos/rotas-dinamicas-no-vue), sempre texto |
| `useRoute().query.busca` | Ler o [`?busca=`](/conceitos/filtros-na-url-com-vue) |
| `router.push(…)` | Ir, com volta |
| `router.replace(…)` | Ir, sem deixar rastro no histórico |
| `onBeforeRouteLeave(() => false)` | [Impedir a saída](/conceitos/guardas-de-rota-no-vue) |

Numa guarda: não devolver nada deixa passar, `false` impede, e um endereço desvia.

## Pinia

```ts carrinho.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCarrinhoStore = defineStore('carrinho', () => {
  const itens = ref<string[]>([])
  const quantidade = computed(() => itens.value.length)
  function adicionar(nome: string) {
    itens.value.push(nome)
  }
  return { itens, quantidade, adicionar }
})
```

```vue TopoDaLoja.vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCarrinhoStore } from './carrinho'

const carrinho = useCarrinhoStore()
const { quantidade } = storeToRefs(carrinho)
const { adicionar } = carrinho
</script>

<template>
  <button @click="adicionar('Cacto')">Itens: {{ quantidade }}</button>
</template>
```

| Na store | É |
| --- | --- |
| `ref` | Estado |
| `computed` | [Getter](/conceitos/getters-e-actions-no-pinia) |
| `function` | Action |
| `store.$patch({ … })` | Várias mudanças juntas |
| `store.$subscribe(f)` | Ouvir mudanças, para [guardar](/conceitos/persistencia-e-plugins-no-pinia) |

Devolva **todo** `ref` da store: o que fica de fora não aparece nas ferramentas nem é levado pelo servidor.

## Composable

```ts useJanela.ts
import { onMounted, onUnmounted, ref } from 'vue'

export function useJanela() {
  const largura = ref(0)
  const medir = () => {
    largura.value = window.innerWidth
  }
  onMounted(() => {
    medir()
    window.addEventListener('resize', medir)
  })
  onUnmounted(() => window.removeEventListener('resize', medir))
  return { largura }
}
```

Nome com `use`, chamado no topo do script, devolve refs e [limpa o que ligou](/conceitos/composables).

## Tipos

| Quero | Escreva |
| --- | --- |
| Lista vazia tipada | `ref<Planta[]>([])` |
| Começa sem nada | `ref<Planta \| null>(null)` |
| Prop opcional | `defineProps<{ cor?: string }>()` |
| Evento | `defineEmits<{ mudou: [valor: string] }>()` |
| Componente [genérico](/conceitos/componentes-genericos-no-vue) | `<script setup lang="ts" generic="T">` |
| Conferir tudo | `npm run type-check` |

## Testes

```ts TopoDaLoja.spec.ts
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, it } from 'vitest'
import TopoDaLoja from './TopoDaLoja.vue'

it('conta os itens', async () => {
  const tela = mount(TopoDaLoja, { global: { plugins: [createPinia()] } })

  await tela.get('button').trigger('click')

  expect(tela.text()).toBe('Itens: 1')
})
```

| Escreva | Para |
| --- | --- |
| `mount(C, { props, slots, global })` | Montar |
| `tela.get(s)`, `tela.find(s).exists()` | Achar, saber se existe |
| `await campo.setValue('x')` | Digitar |
| `tela.emitted('comprar')` | Ver os avisos |
| `await flushPromises()` | Esperar a rede falsa |
| `vi.mock('./api')` | [Trocar a API](/conceitos/testar-rotas-e-requisicoes-no-vue) |

> [!atencao] O que cada um guarda
>
> Endereço: filtros, página, item aberto. Store: o que várias telas usam. Componente: o resto. Servidor: a verdade.
