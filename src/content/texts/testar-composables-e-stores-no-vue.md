> [!definicao]
>
> **Composables** e **stores** são lógica sem tela. Dá para testá-los **como funções comuns**: chamar, mudar e conferir. O cuidado é dar a eles o que esperam encontrar: um componente em volta ou um Pinia.

> [!analogia] A receita sem o restaurante
>
> Para saber se o molho ficou bom, você não precisa abrir o restaurante, contratar garçom e imprimir cardápio. Prova **na panela**. Só que, a cada teste, a panela tem de estar **lavada**, ou você prova o molho de ontem.

```animacao
panela-lavada-vuejs
```

## Composable simples: é só chamar

```ts useQuantidade.ts
import { ref } from 'vue'

export function useQuantidade(maximo: number) {
  const quantidade = ref(1)

  function somar() {
    if (quantidade.value < maximo) quantidade.value++
  }

  return { quantidade, somar }
}
```

```ts useQuantidade.spec.ts
import { expect, it } from 'vitest'
import { useQuantidade } from './useQuantidade'

it('não passa do máximo', () => {
  const { quantidade, somar } = useQuantidade(2)

  somar()
  somar()

  expect(quantidade.value).toBe(2)
})
```

## Composable com ciclo de vida

`onMounted` e `inject` só funcionam **dentro de um componente**. Crie um mínimo:

```ts useLargura.ts
import { onMounted, onUnmounted, ref } from 'vue'

export function useLargura() {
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

```ts useLargura.spec.ts
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { useLargura } from './useLargura'

function usarNumComponente<T>(composable: () => T) {
  let resultado!: T
  const tela = mount(
    defineComponent({
      setup() {
        resultado = composable()
        return () => null
      },
    }),
  )
  return { resultado, tela }
}

it('acompanha a janela e para ao desmontar', () => {
  const { resultado, tela } = usarNumComponente(useLargura)

  window.innerWidth = 500
  window.dispatchEvent(new Event('resize'))
  expect(resultado.largura.value).toBe(500)

  tela.unmount()
  window.innerWidth = 900
  window.dispatchEvent(new Event('resize'))
  expect(resultado.largura.value).toBe(500)
})
```

A segunda metade confere a **limpeza**, que é onde os defeitos se escondem.

## Store

```ts carrinho.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCarrinhoStore = defineStore('carrinho', () => {
  const precos = ref<number[]>([])
  const total = computed(() => precos.value.reduce((a, b) => a + b, 0))
  function adicionar(preco: number) {
    precos.value.push(preco)
  }
  return { precos, total, adicionar }
})
```

```ts carrinho.spec.ts
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, it } from 'vitest'
import { useCarrinhoStore } from './carrinho'

beforeEach(() => {
  setActivePinia(createPinia())
})

it('começa vazio', () => {
  expect(useCarrinhoStore().total).toBe(0)
})

it('soma os preços', () => {
  const carrinho = useCarrinhoStore()

  carrinho.adicionar(35)
  carrinho.adicionar(18)

  expect(carrinho.total).toBe(53)
})
```

O `beforeEach` é a panela lavada: cada teste ganha um Pinia **novo**.

## Um componente que usa a store

Para testar só a tela, o pacote `@pinia/testing` cria uma store com o estado que você quiser e **actions de mentira**, que apenas anotam as chamadas:

```vue BotaoDoCarrinho.vue
<script setup lang="ts">
import { useCarrinhoStore } from './carrinho'

const carrinho = useCarrinhoStore()
</script>

<template>
  <button @click="carrinho.adicionar(35)">Total: {{ carrinho.total }}</button>
</template>
```

```ts BotaoDoCarrinho.spec.ts
import { createTestingPinia } from '@pinia/testing'
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import BotaoDoCarrinho from './BotaoDoCarrinho.vue'
import { useCarrinhoStore } from './carrinho'

it('mostra o total e pede para adicionar', async () => {
  const tela = mount(BotaoDoCarrinho, {
    global: {
      plugins: [
        createTestingPinia({ createSpy: vi.fn, initialState: { carrinho: { precos: [10, 5] } } }),
      ],
    },
  })

  expect(tela.text()).toBe('Total: 15')
  await tela.get('button').trigger('click')
  expect(useCarrinhoStore().adicionar).toHaveBeenCalledWith(35)
})
```

> [!atencao] Estado fora da função
>
> Se o composable guarda um `ref` no topo do arquivo, ele [passa de um teste para outro](/conceitos/estado-compartilhado-no-vue). Ofereça uma função de limpar e chame-a no `beforeEach`.
