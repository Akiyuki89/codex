> [!definicao]
>
> Um composable **flexível** aceita um **valor comum, um ref ou uma função**, e continua reagindo quando o dado muda. As duas peças são o tipo `MaybeRefOrGetter` e a função `toValue`.

> [!analogia] A tomada universal
>
> Você viaja e o plugue muda de país para país. Uma **tomada universal** aceita todos, e o secador nem percebe. Quem projeta o quarto pensa nisso uma vez. O hóspede só encaixa.

```animacao
tomada-universal-vuejs
```

## O defeito

```vue PrecoCongelado.vue
<script setup lang="ts">
import { computed } from 'vue'

const { preco } = defineProps<{ preco: number }>()

function useDesconto(valor: number) {
  return computed(() => valor * 0.9)
}

const final = useDesconto(preco)
</script>

<template>
  <p>{{ final }}</p>
</template>
```

O pai muda `preco` de 100 para 200, e a tela continua em **90**. A função recebeu o **número** 100, e um número não avisa nada.

## O conserto

```ts useDesconto.ts
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useDesconto(valor: MaybeRefOrGetter<number>) {
  return computed(() => toValue(valor) * 0.9)
}
```

```vue PrecoVivo.vue
<script setup lang="ts">
import { useDesconto } from './useDesconto'

const { preco } = defineProps<{ preco: number }>()

const final = useDesconto(() => preco)
</script>

<template>
  <p>{{ final }}</p>
</template>
```

Agora 200 vira **180**. São dois detalhes:

1. O componente passa uma **função**, `() => preco`, que lê a prop de novo a cada vez.
2. O composable chama [`toValue`](/conceitos/torefs-e-tovalue) **dentro** do `computed`, onde a leitura fica anotada.

Os três usos funcionam: `useDesconto(100)`, `useDesconto(meuRef)` e `useDesconto(() => preco)`.

## Um caso de verdade: esperar a pessoa parar de digitar

Buscar a cada letra gasta rede. O *debounce* espera uma pausa:

```ts useAtraso.ts
import { onWatcherCleanup, readonly, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export function useAtraso<T>(fonte: MaybeRefOrGetter<T>, espera = 300) {
  const atrasado = ref(toValue(fonte))

  watch(
    () => toValue(fonte),
    (novo) => {
      const alarme = setTimeout(() => {
        atrasado.value = novo
      }, espera)
      onWatcherCleanup(() => clearTimeout(alarme))
    },
  )

  return readonly(atrasado)
}
```

```vue BuscaComPausa.vue
<script setup lang="ts">
import { ref } from 'vue'
import { useAtraso } from './useAtraso'

const termo = ref('')
const pausado = useAtraso(termo)
</script>

<template>
  <input v-model="termo" aria-label="Buscar" />
  <p>Buscando por: {{ pausado }}</p>
</template>
```

Cada letra cancela o alarme anterior. Só quando passam 300 ms sem digitar o valor é entregue.

## Muitas opções? Um objeto

Passou de dois parâmetros, junte-os: `usePaginacao(lista, { porPagina: 10, inicial: 1 })`. Quem lê entende sem decorar a ordem.

## O que devolver

> [!sim] readonly para o que é só seu
>
> Se o componente não deve alterar o valor, devolva `readonly(x)` e uma função para mudar.

> [!nao] Devolver tudo
>
> Exponha só o que é usado. Um alarme interno não interessa a quem chama.

> [!atencao] watch com fonte flexível
>
> `watch(fonte, …)` não aceita um valor comum, e o seu parâmetro pode ser um. Por isso o exemplo observa `() => toValue(fonte)`, que serve para os três casos.
