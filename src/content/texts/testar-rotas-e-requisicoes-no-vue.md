> [!definicao]
>
> Um teste não pode depender do **servidor** nem da **barra de endereço**. Você troca a API por uma **de mentira** e usa um roteador com histórico **na memória**.

> [!analogia] O ensaio geral
>
> No ensaio, a chuva do segundo ato é um **regador**. Não se espera chover de verdade para treinar a cena. E a carruagem é uma cadeira com rodas. O que importa é: quando “chove”, os atores abrem o guarda-chuva?

```animacao
chuva-de-regador-vuejs
```

## A tela a testar

```ts api.ts
export interface Planta {
  id: number
  nome: string
}

export async function buscarPlantas(): Promise<Planta[]> {
  const resposta = await fetch('/api/plantas')
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
  return resposta.json()
}
```

```vue PaginaDePlantas.vue
<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { buscarPlantas, type Planta } from './api'

const plantas = ref<Planta[]>([])
const estado = ref<'carregando' | 'erro' | 'pronto'>('carregando')

buscarPlantas()
  .then((lista) => {
    plantas.value = lista
    estado.value = 'pronto'
  })
  .catch(() => {
    estado.value = 'erro'
  })
</script>

<template>
  <p v-if="estado === 'carregando'">Carregando…</p>
  <p v-else-if="estado === 'erro'" role="alert">Não foi possível carregar.</p>
  <ul v-else>
    <li v-for="p in plantas" :key="p.id">
      <RouterLink :to="`/plantas/${p.id}`">{{ p.nome }}</RouterLink>
    </li>
  </ul>
</template>
```

## O teste

```ts PaginaDePlantas.spec.ts
import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { buscarPlantas } from './api'
import PaginaDePlantas from './PaginaDePlantas.vue'

vi.mock('./api')

function montar() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: PaginaDePlantas },
      { path: '/plantas/:id', component: { render: () => null } },
    ],
  })
  return { router, tela: mount(PaginaDePlantas, { global: { plugins: [router] } }) }
}

it('mostra a espera e depois a lista', async () => {
  vi.mocked(buscarPlantas).mockResolvedValue([{ id: 7, nome: 'Jiboia' }])
  const { tela } = montar()

  expect(tela.text()).toBe('Carregando…')
  await flushPromises()
  expect(tela.get('a').attributes('href')).toBe('/plantas/7')
})

it('avisa quando falha', async () => {
  vi.mocked(buscarPlantas).mockRejectedValue(new Error('caiu'))
  const { tela } = montar()

  await flushPromises()
  expect(tela.get('[role="alert"]').text()).toBe('Não foi possível carregar.')
})

it('leva à página da planta', async () => {
  vi.mocked(buscarPlantas).mockResolvedValue([{ id: 7, nome: 'Jiboia' }])
  const { router, tela } = montar()
  await flushPromises()

  await tela.get('a').trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.path).toBe('/plantas/7')
})
```

- **`vi.mock('./api')`** troca **todas** as funções do arquivo por falsas.
- **`mockResolvedValue`** diz o que elas respondem. **`mockRejectedValue`**, com que erro falham.
- **`flushPromises`** espera todas as promessas pendentes e o redesenho.

Foi a separação da API [num arquivo só dela](/conceitos/buscar-dados-no-vue) que tornou isso curto.

## Três lugares para cortar

| Onde trocar | Ferramenta | Testa também |
| --- | --- | --- |
| O módulo da API | `vi.mock` | Só a tela |
| A rede | **MSW**, que responde aos `fetch` | A tela e o código da API |
| Nada: servidor real | [Teste de ponta a ponta](/conceitos/testes-e2e) | Tudo |

O MSW (*Mock Service Worker*) é uma boa escolha quando você quer conferir endereço, cabeçalhos e o tratamento de um 404.

## O roteador de verdade

> [!nao] Trocar useRoute por um falso
>
> Funciona até o componente usar algo que você esqueceu de imitar.

> [!sim] createRouter com createMemoryHistory
>
> É o Router real, sem a barra de endereço. Crie um **novo** em cada teste.

> [!atencao] Relógio falso
>
> Para uma busca com [pausa](/conceitos/composables-flexiveis) de 300 ms, não espere 300 ms. Use `vi.useFakeTimers()`, avance com `vi.advanceTimersByTime(300)` e devolva o relógio com `vi.useRealTimers()`.
