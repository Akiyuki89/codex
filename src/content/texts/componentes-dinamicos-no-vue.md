> [!definicao]
>
> Um **componente dinâmico** é a tag `<component :is="…">`, que se transforma **no componente que a variável indicar**. Mudou a variável, trocou o componente.

> [!analogia] O projetor de slides
>
> A parede é uma só. Você põe um slide, e aparece a praia. Troca o slide, e aparece a montanha. O **projetor** é o `<component>`, e o **slide** é o `:is`. Ninguém constrói uma parede para cada foto.

```animacao
troca-de-slides-vuejs
```

## Abas

```vue AbasDaPlanta.vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import AbaCuidados from './AbaCuidados.vue'
import AbaFotos from './AbaFotos.vue'

const abas = {
  cuidados: { titulo: 'Cuidados', componente: AbaCuidados },
  fotos: { titulo: 'Fotos', componente: AbaFotos },
}

const atual = ref<keyof typeof abas>('cuidados')
const componente = computed(() => abas[atual.value].componente)
</script>

<template>
  <button
    v-for="(aba, nome) in abas"
    :key="nome"
    :aria-pressed="atual === nome"
    @click="atual = nome"
  >
    {{ aba.titulo }}
  </button>

  <component :is="componente" planta="Jiboia" />
</template>
```

```vue AbaCuidados.vue
<script setup lang="ts">
defineProps<{ planta: string }>()
</script>

<template>
  <p>{{ planta }}: regar duas vezes por semana.</p>
</template>
```

```vue AbaFotos.vue
<script setup lang="ts">
defineProps<{ planta: string }>()
</script>

<template>
  <p>Fotos de {{ planta }}.</p>
</template>
```

Para criar uma terceira aba, basta uma linha no mapa `abas`. As props e os eventos escritos na tag `<component>` vão para quem estiver no palco.

## O que o :is aceita

| Valor | Resultado |
| --- | --- |
| Um componente importado | Ele mesmo |
| O nome de uma tag, como `'h2'` | Aquela tag do HTML |
| O nome de um componente **global** | O componente registrado |

A segunda linha é útil para um título de nível variável:

```vue TituloFlexivel.vue
<script setup lang="ts">
const { nivel = 2 } = defineProps<{ nivel?: 1 | 2 | 3 }>()
</script>

<template>
  <component :is="`h${nivel}`"><slot /></component>
</template>
```

Um botão que às vezes é link segue a mesma ideia: `<component :is="href ? 'a' : 'button'" :href="href">`.

> [!nao] O nome em texto com script setup
>
> `:is="'AbaFotos'"` procura um componente **global** e não acha o que você importou no arquivo. Passe a variável, sem aspas.

## Trocar destrói

Ao sair da aba, o componente é destruído, e o que estava digitado nele se perde. Para mantê-lo guardado, embrulhe com [KeepAlive](/conceitos/keepalive).

## Quando usar

> [!sim] O conteúdo vem dos dados
>
> Abas, passos de um cadastro, blocos de uma página montada num painel.

> [!nao] São só duas opções fixas
>
> [v-if e v-else](/conceitos/v-if-e-v-show) deixam a intenção mais clara.

> [!atencao] Não ponha o componente num ref
>
> `ref(AbaFotos)` faz o Vue vigiar o componente inteiro por dentro, à toa, e ele avisa no console. Use um [computed](/conceitos/computed-no-vue), como acima, ou `shallowRef`.
