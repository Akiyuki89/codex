> [!definicao]
>
> Um **componente genérico** não sabe de antemão o tipo dos itens. Ele recebe um **tipo com apelido**, normalmente `T`, que é descoberto **no uso** e vale para as props, os eventos e os slots.

> [!analogia] O carimbo de data
>
> O carimbo da papelaria não diz “12 de maio”. Ele tem **rodinhas**: você ajusta, e a data sai igual em **todas** as folhas daquele dia. O `T` é a rodinha. Uma vez ajustado, ele marca a entrada e a saída com o mesmo valor.

```animacao
rodinha-do-carimbo-vuejs
```

## O problema

Um seletor que aceita qualquer lista poderia usar `any`. Mas aí ele devolve `any`, e quem escolheu uma planta recebe algo **sem tipo**.

## Com generic

```vue SeletorDeItem.vue
<script setup lang="ts" generic="T extends { id: number }">
const { itens, rotulo } = defineProps<{
  itens: T[]
  rotulo: (item: T) => string
}>()

const escolhido = defineModel<T | null>({ required: true })
</script>

<template>
  <ul>
    <li v-for="item in itens" :key="item.id">
      <button :aria-pressed="escolhido?.id === item.id" @click="escolhido = item">
        {{ rotulo(item) }}
      </button>
    </li>
  </ul>
</template>
```

- **`generic="T"`** declara o apelido.
- **`extends { id: number }`** exige um mínimo. O componente usa `item.id` na [key](/conceitos/v-for-e-key), então todo item precisa ter um.

## Usando

```vue EscolherPlantaTipada.vue
<script setup lang="ts">
import { ref } from 'vue'
import SeletorDeItem from './SeletorDeItem.vue'

interface Planta {
  id: number
  nome: string
  preco: number
}

const plantas: Planta[] = [
  { id: 1, nome: 'Jiboia', preco: 35 },
  { id: 2, nome: 'Cacto', preco: 18 },
]
const planta = ref<Planta | null>(null)
</script>

<template>
  <SeletorDeItem v-model="planta" :itens="plantas" :rotulo="(p) => p.nome" />
  <p v-if="planta">{{ planta.nome }} custa R$ {{ planta.preco }}</p>
</template>
```

Você não escreveu o `T` em lugar nenhum. O TypeScript viu `Planta[]` em `itens` e concluiu que, neste uso, `T` é `Planta`. Por isso:

- em `rotulo`, o editor completa `p.nome`;
- um `v-model` com outro tipo é recusado.

## Mais de um tipo

Separe por vírgula, como numa [função genérica](/conceitos/generics): `generic="T extends object, K extends keyof T"`. Para tipos importados, use um `import type` normal no script.

## Quando vale

> [!sim] O tipo volta
>
> Listas, tabelas, seletores, campos de busca: o item que entra reaparece num evento, num modelo ou num slot.

> [!nao] O tipo só entra
>
> Se o componente mostra `item.nome` e pronto, peça `{ nome: string }`. O genérico não acrescenta nada.

> [!atencao] A ref de um genérico
>
> `InstanceType<typeof SeletorDeItem>` não funciona com genéricos. Use o `ComponentExposed`, do pacote `vue-component-type-helpers`, como em [tipar componentes](/conceitos/tipar-componentes-no-vue).
