> [!definicao]
>
> Toda store tem três partes: **estado** (os dados), **getters** (valores calculados) e **actions** (funções que mudam o estado). Na forma com função, são o `ref`, o `computed` e a `function` de sempre.

> [!analogia] O cofrinho de vidro
>
> Dentro estão as **moedas** (estado). Do lado de fora, um **visor** mostra o total (getter). Na tampa, um **botão** conta e guarda cada moeda (action). Dá para enfiar a mão e mexer. Mas, pelo botão, você sempre sabe **por onde** cada uma entrou.

```animacao
cofrinho-de-vidro-vuejs
```

## Uma store completa

```ts stores/plantas.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface Planta {
  id: number
  nome: string
  regada: boolean
}

export const usePlantasStore = defineStore('plantas', () => {
  const lista = ref<Planta[]>([])
  const carregando = ref(false)

  const comSede = computed(() => lista.value.filter((p) => !p.regada))

  async function carregar() {
    carregando.value = true
    try {
      const resposta = await fetch('/api/plantas')
      if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
      lista.value = await resposta.json()
    } finally {
      carregando.value = false
    }
  }

  function regar(id: number) {
    const planta = lista.value.find((p) => p.id === id)
    if (planta) planta.regada = true
  }

  function limpar() {
    lista.value = []
  }

  return { lista, carregando, comSede, carregar, regar, limpar }
})
```

Uma action pode esperar respostas, chamar outras e lançar erros. Não há regra especial.

## Desmontar sem perder a ligação

A store é um objeto [reativo](/conceitos/reactive-no-vue). Desmontá-la direto [arranca o fio](/conceitos/torefs-e-tovalue):

```vue PainelDeRegas.vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { usePlantasStore } from './stores/plantas'

const store = usePlantasStore()
const { comSede, carregando } = storeToRefs(store)
const { carregar, regar } = store

void carregar()
</script>

<template>
  <p v-if="carregando">Carregando…</p>
  <button v-for="planta in comSede" :key="planta.id" @click="regar(planta.id)">
    Regar {{ planta.nome }}
  </button>
</template>
```

- **Estado e getters**: com `storeToRefs`.
- **Actions**: direto da store. São funções, não têm fio para perder.

Se achar que são linhas demais, use `store.comSede` no template e não desmonte nada.

## Três jeitos de mudar o estado

| Jeito | Quando |
| --- | --- |
| `store.regar(1)` | Quase sempre. A regra tem nome e um lugar só |
| `store.lista = []` | Permitido, para algo trivial |
| `store.$patch({ … })` | Várias mudanças de uma vez, que aparecem juntas no DevTools |

## Uma store usa outra

```ts stores/frete.ts
import { computed } from 'vue'
import { defineStore } from 'pinia'
import { usePlantasStore } from './plantas'

export const useFreteStore = defineStore('frete', () => {
  const plantas = usePlantasStore()
  const valor = computed(() => (plantas.lista.length >= 3 ? 0 : 15))

  return { valor }
})
```

Só cuide para que duas não leiam uma à outra **enquanto nascem**: vira um laço sem fim.

## A outra forma de escrever

Você também vai ver stores com objeto, chamadas *option stores*:

```ts stores/contador.ts
import { defineStore } from 'pinia'

export const useContadorStore = defineStore('contador', {
  state: () => ({ total: 0 }),
  getters: {
    dobro: (state) => state.total * 2,
  },
  actions: {
    somar() {
      this.total++
    },
  },
})
```

Usar é igual. Ela já vem com `$reset()`, que volta ao começo. Na forma com função, chamar `$reset` dá erro: escreva o seu, como o `limpar` acima. Escolha uma forma para o projeto.

> [!nao] Esconder estado
>
> Se você cria um `ref` na store e não o devolve no `return`, o DevTools, os plugins e o servidor não o enxergam. Devolva todo o estado, mesmo o que ninguém deveria alterar.

> [!atencao] O filtro que muda por item
>
> Um getter não recebe argumento, mas pode devolver uma função: `const porId = computed(() => (id: number) => lista.value.find((p) => p.id === id))`. Só que o resultado de cada chamada **não** fica guardado.
