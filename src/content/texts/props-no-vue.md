> [!definicao]
>
> **Props** são os dados que um componente **recebe do pai**. O filho declara quais aceita, com `defineProps`, e o pai os entrega como atributos na tag.

> [!analogia] O bolo sob encomenda
>
> O confeiteiro sabe fazer o bolo. Você entrega o **papel do pedido**: sabor, nome, número de velas. Com o mesmo confeiteiro e papéis diferentes, saem bolos diferentes. E ele não rabisca o seu papel: se faltar algo, **liga para você**.

```animacao
papel-do-pedido-vuejs
```

## Declarar e entregar

```vue CartaoPlanta.vue
<script setup lang="ts">
const { nome, preco, novidade = false } = defineProps<{
  nome: string
  preco: number
  novidade?: boolean
}>()
</script>

<template>
  <article>
    <h2>{{ nome }}</h2>
    <p>R$ {{ preco }}</p>
    <span v-if="novidade">Novidade</span>
  </article>
</template>
```

```vue VitrineDaLoja.vue
<script setup lang="ts">
import CartaoPlanta from './CartaoPlanta.vue'
</script>

<template>
  <CartaoPlanta nome="Jiboia" :preco="35" />
  <CartaoPlanta nome="Costela-de-adão" :preco="90" novidade />
</template>
```

- **`nome: string`** é obrigatória. Se faltar, o editor reclama.
- **`novidade?`**, com a interrogação, é opcional. O `= false` é o valor padrão.
- **`:preco="35"`** leva os [dois-pontos](/conceitos/v-bind) porque é número. Sem eles, iria o texto “35”.
- **`novidade`** sozinha vale `true`, como o `disabled` do HTML.

## Passar um objeto

```vue ListaDaVitrine.vue
<script setup lang="ts">
import CartaoPlanta from './CartaoPlanta.vue'

const plantas = [
  { id: 1, nome: 'Jiboia', preco: 35 },
  { id: 2, nome: 'Cacto', preco: 18 },
]
</script>

<template>
  <CartaoPlanta v-for="{ id, ...planta } in plantas" :key="id" v-bind="planta" />
</template>
```

O `v-bind="planta"` distribui os campos: `nome` vai para a prop `nome`, `preco` para `preco`.

## Mão única

O dado desce e **não sobe**. Tentar mudar uma prop dentro do filho não funciona: o TypeScript barra, e o Vue avisa que ela é só de leitura.

> [!nao] Mudar a prop
>
> `preco = preco - 5` dentro do filho. Quem é dono do preço é o pai.

> [!sim] Avisar o dono
>
> Envie um [evento](/conceitos/emits-no-vue), e o pai decide. Ou calcule um valor novo com [computed](/conceitos/computed-no-vue).

Se a prop é só o **ponto de partida**, copie para um dado do filho:

```vue AjusteDeQuantidade.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const { inicial, preco } = defineProps<{ inicial: number; preco: number }>()

const quantidade = ref(inicial)
const total = computed(() => quantidade.value * preco)
</script>

<template>
  <button @click="quantidade++">{{ quantidade }} × R$ {{ preco }} = R$ {{ total }}</button>
</template>
```

Depois da cópia, `quantidade` vive por conta própria. Já o `total` acompanha a prop `preco`, porque o computed a lê a cada conta.

## Objetos furam a regra

Uma prop que é objeto ou lista chega como a **mesma** referência que o pai tem. `planta.nome = 'x'` no filho muda o dado do pai, e nada avisa. Trate como só leitura por disciplina: o ESLint tem a regra `vue/no-mutating-props` para isso.

## Sintaxe que você vai encontrar

Antes do Vue 3.5, os padrões vinham de `withDefaults`, e as props, de um objeto:

```vue CartaoAntigo.vue
<script setup lang="ts">
const props = withDefaults(defineProps<{ nome: string; preco?: number }>(), {
  preco: 0,
})
</script>

<template>
  <p>{{ props.nome }}: R$ {{ preco }}</p>
</template>
```

Continua válido. Com `props.nome`, fica explícito que o dado veio de fora, e há times que preferem assim.

> [!atencao] Cuidado ao observar
>
> `watch(preco, …)` com uma prop desmontada é erro de compilação, porque ali iria só o número. Escreva `watch(() => preco, …)`. O mesmo vale ao passá-la para um [composable](/conceitos/composables-flexiveis).
