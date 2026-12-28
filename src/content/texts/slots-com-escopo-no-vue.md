> [!definicao]
>
> Num **slot com escopo**, o filho **entrega dados ao conteúdo** que o pai escreveu. O filho sabe **quais** itens existem, e o pai escolhe **como** cada um aparece.

> [!analogia] O carrossel do parque
>
> O parque gira o carrossel, controla a fila e diz: “agora é o **cavalo 3**, a subir”. **Você** decide quem senta nele e tira a foto. O motor é do filho, a cena é do pai, e o número do cavalo é o dado emprestado.

```animacao
cavalo-do-carrossel-vuejs
```

## O filho empresta o item

```vue ListaComBusca.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

interface Item {
  id: number
  nome: string
}

const { itens } = defineProps<{ itens: Item[] }>()

const termo = ref('')
const achados = computed(() =>
  itens.filter((item) => item.nome.toLowerCase().includes(termo.value.toLowerCase())),
)
</script>

<template>
  <input v-model="termo" aria-label="Buscar" />
  <ul>
    <li v-for="(item, posicao) in achados" :key="item.id">
      <slot :item="item" :posicao="posicao + 1">{{ item.nome }}</slot>
    </li>
  </ul>
</template>
```

Os atributos na tag `<slot>` são o que será emprestado: `item` e `posicao`.

## O pai desenha

```vue PlantasDaLoja.vue
<script setup lang="ts">
import ListaComBusca from './ListaComBusca.vue'

const plantas = [
  { id: 1, nome: 'Jiboia' },
  { id: 2, nome: 'Cacto' },
]
</script>

<template>
  <ListaComBusca :itens="plantas" v-slot="{ item, posicao }">
    {{ posicao }}. <strong>{{ item.nome }}</strong>
  </ListaComBusca>
</template>
```

```html Resultado
<input aria-label="Buscar">
<ul>
  <li>1. <strong>Jiboia</strong></li>
  <li>2. <strong>Cacto</strong></li>
</ul>
```

A busca fica escrita uma vez. Outra tela usa o mesmo componente e mostra fotos, preços ou botões.

## Com nome

Para slots com nome, os dados chegam no `#`:

```vue TabelaDePlantas.vue
<script setup lang="ts">
defineProps<{ linhas: { nome: string; preco: number }[] }>()
</script>

<template>
  <table>
    <tbody>
      <tr v-for="linha in linhas" :key="linha.nome">
        <td><slot name="nome" :valor="linha.nome">{{ linha.nome }}</slot></td>
        <td><slot name="preco" :valor="linha.preco">{{ linha.preco }}</slot></td>
      </tr>
    </tbody>
  </table>
</template>
```

```vue TabelaComPreco.vue
<script setup lang="ts">
import TabelaDePlantas from './TabelaDePlantas.vue'

const linhas = [{ nome: 'Jiboia', preco: 35 }]
</script>

<template>
  <TabelaDePlantas :linhas="linhas">
    <template #preco="{ valor }">R$ {{ valor.toFixed(2) }}</template>
  </TabelaDePlantas>
</template>
```

Só a coluna `preco` foi personalizada. A coluna `nome` ficou com o padrão do filho.

## Quando usar

> [!sim] O filho tem a lógica, e a aparência varia
>
> Lista com busca, tabela, carrossel, paginação, campo com sugestões.

> [!nao] O filho não desenha nada
>
> Um componente só para emprestar a posição do mouse vira um [composable](/conceitos/composables), mais curto e sem um componente a mais na árvore.

## Tipos

O editor descobre sozinho o tipo de `item`. Quando o componente deve aceitar **qualquer** tipo de lista, use um [componente genérico](/conceitos/componentes-genericos-no-vue).

> [!atencao] v-slot na tag do componente
>
> `<Lista v-slot="…">` só vale quando existe **apenas** o slot sem nome. Havendo outros, escreva cada um no seu `<template #nome>`, inclusive `<template #default>`.
