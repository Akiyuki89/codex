> [!definicao]
>
> Uma **rota dinâmica** tem uma parte **variável** no endereço, marcada com dois-pontos: `/plantas/:id` atende `/plantas/1`, `/plantas/2` e todas as outras.

> [!analogia] Os quartos do hotel
>
> O hotel não escreve um manual para cada quarto. Há **uma regra**: “o quarto é o número da chave”. Você mostra a chave 204, e o corredor é o mesmo de quem tem a 315. Muda só a porta que abre.

```animacao
chave-do-quarto-vuejs
```

## Declarar

```ts rotas.ts
import type { RouteRecordRaw } from 'vue-router'
import DetalheDaPlanta from './DetalheDaPlanta.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/plantas/:id',
    name: 'planta',
    component: DetalheDaPlanta,
    props: true,
  },
]
```

## Receber

Com `props: true`, o parâmetro chega como uma [prop](/conceitos/props-no-vue) comum:

```vue DetalheDaPlanta.vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { buscarPlanta, type Planta } from './api'

const { id } = defineProps<{ id: string }>()

const planta = ref<Planta | null>(null)

watch(
  () => id,
  async (atual) => {
    planta.value = null
    const achada = await buscarPlanta(atual)
    if (atual === id) planta.value = achada
  },
  { immediate: true },
)
</script>

<template>
  <h1 v-if="planta">{{ planta.nome }}</h1>
  <p v-else>Carregando…</p>
</template>
```

O componente não sabe que existe um Router. Dá para usá-lo dentro de uma janela ou num teste, passando `id` à mão.

A outra forma é ler direto, com `useRoute()`:

```vue DetalheSemProps.vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const id = computed(() => String(route.params.id))
</script>

<template>
  <p>Planta número {{ id }}</p>
</template>
```

## A armadilha: a página não atualiza

De `/plantas/1` para `/plantas/2`, a rota é a **mesma**. O Router **reaproveita** o componente em vez de criar outro, e o `<script setup>` não roda de novo. Se você buscou os dados só na abertura, a tela continua com a planta 1.

| Solução | Como |
| --- | --- |
| Observar o parâmetro | `watch(() => id, …, { immediate: true })`, como acima |
| Forçar um componente novo | `<RouterView :key="route.path" />` |

A primeira é a recomendada. A segunda serve quando a página é cheia de estado que deve zerar.

O `if (atual === id)` protege de outra armadilha: a resposta da planta 1 chegar **depois** da 2. Veja [buscar dados](/conceitos/buscar-dados-no-vue).

## Tudo é texto

O endereço é um texto, então `id` é `'7'`, e não `7`. Se precisar de número, a rota pode converter:

```ts converter.ts
import type { RouteRecordRaw } from 'vue-router'
import FichaNumerica from './FichaNumerica.vue'

export const rota: RouteRecordRaw = {
  path: '/fichas/:id(\\d+)',
  component: FichaNumerica,
  props: (route) => ({ id: Number(route.params.id) }),
}
```

```vue FichaNumerica.vue
<script setup lang="ts">
defineProps<{ id: number }>()
</script>

<template>
  <p>Próxima ficha: {{ id + 1 }}</p>
</template>
```

O `(\\d+)` só aceita algarismos. `/fichas/abc` não combina e segue para a página 404.

## Outros formatos

| Caminho | Combina com |
| --- | --- |
| `/plantas/:id` | `/plantas/7` |
| `/plantas/:id?` | `/plantas` e `/plantas/7` |
| `/loja/:cidade/:bairro` | `/loja/recife/boa-vista` |
| `/docs/:partes+` | `/docs/a/b/c`, com uma lista em `partes` |

> [!atencao] O id existe, a planta não
>
> `/plantas/99999` combina com a rota, mas pode não haver planta. O Router não sabe disso. Trate a resposta vazia do servidor e mostre “planta não encontrada”.
