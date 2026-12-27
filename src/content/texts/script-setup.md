> [!definicao]
>
> O **`<script setup>`** é o bloco onde você escreve a lógica do componente. Tudo o que está no nível de cima dele, como variáveis, funções e importações, **já fica disponível no template**.

> [!analogia] A bancada do cozinheiro de TV
>
> No programa de culinária, antes de a câmera ligar, a produção deixa **tudo sobre a bancada**: farinha medida, ovos, batedeira. Na hora da receita, o apresentador só estende a mão. O `<script setup>` é essa arrumação. O que está na bancada, o template alcança.

```animacao
bancada-arrumada-vuejs
```

## Um exemplo completo

```vue RegadorDePlantas.vue
<script setup lang="ts">
import { ref } from 'vue'

const planta = 'Samambaia'
const regas = ref(0)

function regar() {
  regas.value++
}
</script>

<template>
  <p>{{ planta }}: {{ regas }} regas</p>
  <button @click="regar">Regar</button>
</template>
```

Nada foi “exportado” nem “registrado”. O template usou `planta`, `regas` e `regar` porque eles foram **declarados** ali.

## Quando esse código roda

O bloco roda **uma vez para cada cópia** do componente, no momento em que ela nasce. Três regadores na tela são três execuções, com três contadores separados.

Ele **não** roda de novo quando o dado muda. Quem reage às mudanças é o template, junto com ferramentas como [computed](/conceitos/computed-no-vue) e [watch](/conceitos/watch-no-vue).

> [!nao] Conta feita uma vez só
>
> `const dobro = regas.value * 2` é calculado no nascimento e fica parado. Se o valor precisa acompanhar o outro, use [computed](/conceitos/computed-no-vue).

## As macros

Dentro do `<script setup>` existem algumas palavras especiais que não precisam de `import`. São instruções para o compilador:

| Macro | Serve para |
| --- | --- |
| `defineProps` | Dizer quais dados o componente [recebe](/conceitos/props-no-vue) |
| `defineEmits` | Dizer quais avisos ele [envia](/conceitos/emits-no-vue) |
| `defineModel` | Criar um dado de [mão dupla](/conceitos/definemodel) com o pai |
| `defineSlots` | Descrever os [encaixes](/conceitos/slots-no-vue) de conteúdo |
| `defineExpose` | Abrir algo para quem tem uma [referência](/conceitos/refs-de-template-no-vue) |
| `defineOptions` | Definir opções como o nome do componente |

Elas só funcionam no nível de cima, nunca dentro de uma função.

## Composition API

As funções `ref`, `computed`, `watch` e companhia formam a **Composition API**: você **compõe** o componente juntando funções. O `<script setup>` é a maneira mais curta de usá-la.

Sem ele, o mesmo componente pede uma função `setup` com `return`:

```vue RegadorSemAtalho.vue
<script lang="ts">
import { defineComponent, ref } from 'vue'

export default defineComponent({
  setup() {
    const regas = ref(0)
    function regar() {
      regas.value++
    }
    return { regas, regar }
  },
})
</script>

<template>
  <button @click="regar">Regas: {{ regas }}</button>
</template>
```

Se encontrar esse formato, leia-o como o primeiro. Só muda a embalagem.

> [!atencao] Um segundo bloco script
>
> O `<script setup>` pode conviver com um `<script>` comum no mesmo arquivo. O comum roda **uma vez só**, quando o arquivo é importado. Ele serve, por exemplo, para exportar um tipo que outros arquivos vão usar.
