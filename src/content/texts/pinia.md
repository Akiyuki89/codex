> [!definicao]
>
> O **Pinia** é a biblioteca oficial para **estado compartilhado**. Você cria **stores**: objetos reativos com nome, que qualquer componente pode ler e alterar.

> [!analogia] A lousa da sala dos professores
>
> Recado passado de boca em boca chega torto. Na sala dos professores há uma **lousa**: quem tem novidade escreve, quem precisa olha. É **uma só**, e todos veem a mesma versão. Cada lousa tem um assunto: horários, provas, passeios.

```animacao
lousa-dos-professores-vuejs
```

## Instalar

O create-vue oferece o Pinia na criação. Num projeto pronto:

```bash
npm install pinia
```

```ts main.ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PaginaDaLoja from './PaginaDaLoja.vue'

createApp(PaginaDaLoja).use(createPinia()).mount('#app')
```

## A primeira store

```ts stores/carrinho.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface Item {
  id: number
  nome: string
  preco: number
}

export const useCarrinhoStore = defineStore('carrinho', () => {
  const itens = ref<Item[]>([])

  const total = computed(() => itens.value.reduce((soma, item) => soma + item.preco, 0))

  function adicionar(item: Item) {
    itens.value.push(item)
  }

  return { itens, total, adicionar }
})
```

Você já conhece tudo ali dentro. É um [composable](/conceitos/composables) com um nome, `'carrinho'`, que precisa ser único.

## Usar

Um componente escreve:

```vue BotaoAdicionar.vue
<script setup lang="ts">
import { useCarrinhoStore } from './stores/carrinho'

const carrinho = useCarrinhoStore()
</script>

<template>
  <button @click="carrinho.adicionar({ id: 1, nome: 'Jiboia', preco: 35 })">Pôr no carrinho</button>
</template>
```

Outro, em qualquer canto da tela, lê:

```vue ResumoDoCarrinho.vue
<script setup lang="ts">
import { useCarrinhoStore } from './stores/carrinho'

const carrinho = useCarrinhoStore()
</script>

<template>
  <p>Itens: {{ carrinho.itens.length }}. Total: R$ {{ carrinho.total }}</p>
</template>
```

```vue PaginaDaLoja.vue
<script setup lang="ts">
import BotaoAdicionar from './BotaoAdicionar.vue'
import ResumoDoCarrinho from './ResumoDoCarrinho.vue'
</script>

<template>
  <ResumoDoCarrinho />
  <BotaoAdicionar />
</template>
```

Eles não são pai e filho nem trocam props. Os dois chamaram `useCarrinhoStore()` e receberam a **mesma** store.

Fora da store não há `.value`: escreva `carrinho.total`. O Pinia embrulha tudo num objeto [reactive](/conceitos/reactive-no-vue), que abre os refs.

## Por que não uma variável global?

| | Variável solta num arquivo | Pinia |
| --- | --- | --- |
| Reativa | Só se for `ref` | Sim |
| DevTools | Não | Mostra valores e histórico |
| Testes | O estado vaza de um para outro | Um Pinia novo por teste |
| [No servidor](/conceitos/ssr-no-vue) | Mistura dados de visitantes | Um por visita |

Ainda assim, nem todo dado merece uma store. O artigo sobre [onde guardar cada dado](/conceitos/estado-compartilhado-no-vue) ajuda a decidir.

## Organizar

- Uma store por **assunto**: `carrinho`, `sessao`, `preferencias`.
- Um arquivo por store, em `src/stores/`.
- Nome `useAlgumaCoisaStore`, por convenção.

> [!nao] Uma store gigante
>
> `useLojaStore` com tudo dentro volta a ser a bagunça que você queria evitar.

## E o Vuex?

Era a biblioteca anterior. Está em modo de manutenção, e a recomendação é usar o Pinia. A mudança que mais se nota: as *mutations* não existem mais. Você altera o estado direto ou por uma função.

> [!atencao] Chame dentro, não fora
>
> `const carrinho = useCarrinhoStore()` no topo de um arquivo `.ts` comum pode rodar **antes** do `app.use(createPinia())` e dar erro. Chame dentro do componente ou da função que precisa dela.
