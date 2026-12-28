> [!definicao]
>
> Um **composable** é uma **função** que guarda **dados reativos e o comportamento deles**, para usar em vários componentes. O nome começa com `use`: `useContador`, `useMouse`.

> [!analogia] O tempero pronto
>
> Você sempre junta alho, sal e ervas do mesmo jeito. Um dia, mistura tudo num **potinho com etiqueta**. No frango, no arroz ou na sopa, basta abrir. Cada panela recebe a **sua** porção, e salgar uma não salga a outra.

```animacao
potinho-de-tempero-vuejs
```

## Da repetição ao potinho

Dois componentes precisam saber se há conexão com a internet. Em vez de copiar, extraia:

```ts useConexao.ts
import { onMounted, onUnmounted, ref } from 'vue'

export function useConexao() {
  const conectado = ref(true)

  function atualizar() {
    conectado.value = navigator.onLine
  }

  onMounted(() => {
    atualizar()
    window.addEventListener('online', atualizar)
    window.addEventListener('offline', atualizar)
  })
  onUnmounted(() => {
    window.removeEventListener('online', atualizar)
    window.removeEventListener('offline', atualizar)
  })

  return { conectado }
}
```

```vue BarraDeConexao.vue
<script setup lang="ts">
import { useConexao } from './useConexao'

const { conectado } = useConexao()
</script>

<template>
  <p v-if="!conectado" role="status">Sem internet. O carrinho está guardado.</p>
</template>
```

O componente ficou com **uma linha** de lógica. Ligar, desligar e limpar moram juntos, num arquivo com nome.

## Cada chamada, um estado

```ts useContador.ts
import { computed, ref } from 'vue'

export function useContador(inicial = 0) {
  const total = ref(inicial)
  const dobro = computed(() => total.value * 2)

  function somar() {
    total.value++
  }

  return { total, dobro, somar }
}
```

```ts dois-contadores.ts
import { useContador } from './useContador'

const vasos = useContador()
const plantas = useContador(10)

vasos.somar()
console.log(vasos.total.value, plantas.total.value)
```

```text Saída
1 10
```

São independentes. Se você quer o **mesmo** estado em vários lugares, veja [estado compartilhado](/conceitos/estado-compartilhado-no-vue).

## As convenções

1. **O nome começa com `use`.** Quem lê sabe que há reatividade ali dentro.
2. **Devolva um objeto comum com refs.** Assim dá para desmontar: `const { total } = useContador()`. Um `reactive` perderia a [ligação](/conceitos/torefs-e-tovalue).
3. **Limpe o que ligou**, com `onUnmounted`.
4. **Chame no nível de cima** do `<script setup>`. Dentro de um clique ou depois de um `setTimeout`, o Vue não sabe a qual componente o `onMounted` pertence.

## Também serve para organizar

Um componente comprido mistura busca, filtro e paginação. Mesmo que ninguém mais use, três composables deixam a leitura clara:

```ts exemplo.ts
const { plantas, carregando } = usePlantas()
const { filtro, filtradas } = useFiltro(plantas)
const { pagina, visiveis } = usePaginacao(filtradas)
```

Cada um recebe o resultado do anterior, como canos encaixados.

## Composable ou função comum?

> [!sim] Composable
>
> Usa `ref`, `computed`, `watch` ou o ciclo de vida.

> [!nao] Só uma conta
>
> `formatarPreco(35)` não tem estado. É uma função comum e não precisa do `use`.

> [!atencao] Para quem vem do React
>
> Parecem [hooks](/conceitos/hooks-personalizados), mas o `<script setup>` roda **uma vez só**. Não há lista de dependências, nem a regra de chamar sempre na mesma ordem. E os **mixins** do Vue 2, que misturavam tudo sem dizer de onde veio, foram substituídos por eles.
