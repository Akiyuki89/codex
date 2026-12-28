> [!definicao]
>
> **`<Transition>`** é um componente do Vue que **anima a entrada e a saída** de um elemento. Ele põe e tira classes na hora certa, e você escreve o CSS.

> [!analogia] A cortina do palco
>
> Sem cortina, o cenário **some e aparece** num estalo, e o público leva um susto. Com ela, há um instante de fechar e outro de abrir. O contrarregra só retira os móveis **depois que a cortina fechou**. O `<Transition>` é o contrarregra.

```animacao
cortina-do-palco-vuejs
```

## Um aviso que surge e some

```vue AvisoSuave.vue
<script setup lang="ts">
import { ref } from 'vue'

const visivel = ref(false)
</script>

<template>
  <button @click="visivel = !visivel">Mostrar cupom</button>

  <Transition name="suave">
    <p v-if="visivel">Cupom: PLANTA10</p>
  </Transition>
</template>

<style scoped>
.suave-enter-active,
.suave-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.suave-enter-from,
.suave-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
```

Não é preciso importar o `<Transition>`: ele já vem com o Vue.

## As seis classes

| Momento | Entrada | Saída |
| --- | --- | --- |
| Ponto de partida | `suave-enter-from` | `suave-leave-from` |
| Durante todo o tempo | `suave-enter-active` | `suave-leave-active` |
| Ponto de chegada | `suave-enter-to` | `suave-leave-to` |

Você quase sempre usa **quatro**: as `-active` dizem **como** e em quanto tempo, e o par `enter-from` e `leave-to` diz **de onde vem e para onde vai**. O estado normal do elemento é o meio do caminho.

O nome vem de `name="suave"`. Sem `name`, as classes começam com `v-`.

**A saída, passo a passo**

```fluxo
visivel vira false
O Vue põe leave-from e leave-active
No quadro seguinte, troca leave-from por leave-to
O CSS anima até o fim
O elemento é retirado da página
```

Sem o `<Transition>`, o elemento sumiria no primeiro passo.

## Trocar um pelo outro

Com `v-if` e `v-else`, o que sai e o que entra aparecem **juntos** por um instante, e a tela pula. O modo `out-in` põe ordem:

```vue BotaoQueTroca.vue
<script setup lang="ts">
import { ref } from 'vue'

const salvo = ref(false)
</script>

<template>
  <Transition name="suave" mode="out-in">
    <button v-if="!salvo" key="salvar" @click="salvo = true">Salvar</button>
    <p v-else key="salvo">Salvo!</p>
  </Transition>
</template>
```

Ele também serve para [componentes dinâmicos](/conceitos/componentes-dinamicos-no-vue) e para trocar de página no [Vue Router](/conceitos/carregamento-de-rotas-no-vue).

## Regras do jogo

- Dentro dele vai **um** elemento. Para listas, use [TransitionGroup](/conceitos/transitiongroup).
- Se a troca é entre duas tags iguais, dê uma `key` diferente a cada uma. Senão, o Vue reaproveita o elemento e nada se anima.
- Funciona com `v-if`, `v-show`, `<component :is>` e mudança de `key`.
- Com `appear`, anima também na primeira aparição.

## Animar sem exagero

> [!sim] Curto e discreto
>
> Entre 150 e 300 ms, com `opacity` e `transform`, que o navegador anima com pouco esforço.

> [!nao] Animar height e top
>
> Obrigam a página a recalcular a posição de tudo a cada quadro.

Algumas pessoas sentem enjoo com movimento e ligam uma opção no sistema. Respeite-a:

```css movimento.css
@media (prefers-reduced-motion: reduce) {
  .suave-enter-active,
  .suave-leave-active {
    transition: none;
  }
}
```

> [!atencao] Estilos com escopo e componente filho
>
> Se você anima um **componente**, as classes vão para o elemento de fora dele, que o CSS do pai alcança. O componente precisa ter **uma raiz só**, senão a animação não acontece.
