> [!definicao]
>
> A **Options API** é o estilo mais antigo de escrever componentes. Em vez de variáveis e funções soltas, você preenche um **objeto** com seções de nome fixo: `data`, `computed`, `methods`, `mounted`.

> [!analogia] A bula do remédio
>
> Toda bula tem as mesmas seções, na mesma ordem: composição, para que serve, como usar. Você sabe onde procurar. Mas, para entender um **único** efeito, precisa ler um pedaço em cada seção. A Composition API agrupa por **assunto**.

```animacao
secoes-da-bula-vuejs
```

## O mesmo componente, no estilo antigo

```vue CarrinhoAntigo.vue
<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  props: { preco: { type: Number, required: true } },
  emits: ['comprar'],
  data() {
    return { quantidade: 1 }
  },
  computed: {
    total(): number {
      return this.preco * this.quantidade
    },
  },
  watch: {
    quantidade(nova: number) {
      if (nova > 10) this.quantidade = 10
    },
  },
  mounted() {
    document.title = 'Carrinho'
  },
  methods: {
    comprar() {
      this.$emit('comprar', this.quantidade)
    },
  },
})
</script>

<template>
  <input v-model.number="quantidade" type="number" aria-label="Quantidade" />
  <button @click="comprar">Comprar por R$ {{ total }}</button>
</template>
```

## E no estilo atual

```vue CarrinhoAtual.vue
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

const { preco } = defineProps<{ preco: number }>()
const emit = defineEmits<{ comprar: [quantidade: number] }>()

const quantidade = ref(1)
const total = computed(() => preco * quantidade.value)

watch(quantidade, (nova) => {
  if (nova > 10) quantidade.value = 10
})

onMounted(() => {
  document.title = 'Carrinho'
})
</script>

<template>
  <input v-model.number="quantidade" type="number" aria-label="Quantidade" />
  <button @click="emit('comprar', quantidade)">Comprar por R$ {{ total }}</button>
</template>
```

O template quase não mudou. Os dois passam nos mesmos testes.

## O dicionário

| Options API | `<script setup>` |
| --- | --- |
| `data() { return { x: 1 } }` | `const x = ref(1)` |
| `this.x` | `x.value` (no template, `x`) |
| `computed: { y() {…} }` | `const y = computed(() => …)` |
| `methods: { f() {…} }` | `function f() {…}` |
| `watch: { x(novo) {…} }` | `watch(x, (novo) => …)` |
| `created()` | O próprio corpo do script |
| `mounted()` | `onMounted(() => …)` |
| `this.$emit('a')` | `emit('a')`, do `defineEmits` |
| `this.$refs.campo` | `useTemplateRef('campo')` |
| `this.$nextTick()` | `await nextTick()` |
| `mixins: [m]` | [Um composable](/conceitos/composables) |

## O this e a pegadinha

`this` é o componente. Uma **função de seta** não tem `this` próprio, então `methods: { f: () => this.x }` falha. Nas seções, use a forma curta `f() {…}`.

## Mixins

Um *mixin* injeta `data` e `methods` prontos em vários componentes. O problema: ao ler `this.total`, você não sabe **de qual** mixin ele veio, e dois podem usar o mesmo nome. Os [composables](/conceitos/composables) resolvem os dois: há um `import` e um nome na sua frente.

## Preciso converter tudo?

> [!sim] Conviver
>
> Os dois estilos funcionam lado a lado. Converta quando for mexer num componente por outro motivo.

> [!nao] Parar o projeto para reescrever
>
> Um componente antigo que funciona não atrapalha ninguém.

> [!atencao] Ela vai acabar?
>
> A equipe do Vue afirma que não pretende remover a Options API. Só o futuro [Vapor Mode](/conceitos/vapor-mode) não a aceita.
