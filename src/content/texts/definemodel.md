> [!definicao]
>
> **`defineModel`** cria no filho um **ref ligado ao pai**. O pai usa `v-model` na tag do componente, e os dois passam a dividir o mesmo valor.

> [!analogia] O walkie-talkie
>
> Dois meninos em casas vizinhas com o **mesmo canal**. Um fala, o outro escuta, e a resposta volta pelo mesmo aparelho. Com [props e emits](/conceitos/emits-no-vue), seriam um alto-falante para descer o recado e uma campainha para subir. O `defineModel` junta os dois num aparelho só.

```animacao
mesmo-canal-vuejs
```

## Um campo seu

```vue CampoDeTexto.vue
<script setup lang="ts">
const { rotulo } = defineProps<{ rotulo: string }>()

const texto = defineModel<string>({ required: true })
</script>

<template>
  <label>
    {{ rotulo }}
    <input v-model="texto" />
  </label>
</template>
```

```vue CadastroDaPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'
import CampoDeTexto from './CampoDeTexto.vue'

const nome = ref('Jiboia')
</script>

<template>
  <CampoDeTexto v-model="nome" rotulo="Nome da planta" />
  <p>{{ nome }}</p>
</template>
```

A pessoa digita no campo do filho, e o parágrafo do pai muda junto. Rótulo, estilo e mensagens de erro ficam num lugar só, e todos os formulários do projeto usam.

## Mudar por código

O valor é um [ref](/conceitos/ref-no-vue): no script, leia e escreva em `.value`.

```vue SeletorDeQuantidade.vue
<script setup lang="ts">
const { maximo = 10 } = defineProps<{ maximo?: number }>()

const quantidade = defineModel<number>({ default: 1 })

function mudar(passo: number) {
  quantidade.value = Math.min(maximo, Math.max(1, quantidade.value + passo))
}
</script>

<template>
  <button aria-label="Diminuir" @click="mudar(-1)">−</button>
  <output>{{ quantidade }}</output>
  <button aria-label="Aumentar" @click="mudar(1)">+</button>
</template>
```

No pai: `<SeletorDeQuantidade v-model="itens" :maximo="5" />`. Sem `v-model` nenhum, o componente **também funciona**, com o valor guardado nele mesmo.

## O que ele esconde

Antes do Vue 3.4, isso era escrito à mão. Você ainda vai ver:

```vue CampoPorExtenso.vue
<script setup lang="ts">
const { modelValue } = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [valor: string] }>()
</script>

<template>
  <input
    :value="modelValue"
    aria-label="Texto"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
```

O `v-model` do pai é o par **prop `modelValue`** e **evento `update:modelValue`**. O `defineModel` cria os dois. Por isso a regra da mão única continua valendo: o filho pede, e o pai atualiza o dado dele.

## Quando usar

> [!sim] Campos e controles
>
> Caixa de texto, seletor de data, estrelas de avaliação, uma janela que abre e fecha.

> [!nao] Toda conversa entre pai e filho
>
> Se é um acontecimento (“comprar”, “remover”), use um [evento](/conceitos/emits-no-vue) com nome.

> [!atencao] Cuidado com o default
>
> Se o filho tem `default: 1` e o pai passa um `ref()` vazio, os dois discordam: o filho mostra 1, e o pai continua com `undefined`. Dê o valor inicial **no pai** ou use `required: true`.
