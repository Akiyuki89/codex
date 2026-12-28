> [!definicao]
>
> Uma **ref de template** guarda o **elemento real** da página, para os casos em que você precisa mexer nele diretamente: dar foco, medir, tocar um vídeo.

> [!analogia] O crachá no figurante
>
> O diretor fala com o elenco pelo roteiro. Mas às vezes ele precisa **daquele** figurante, agora: “você, de chapéu, dois passos à esquerda”. Para isso, prendeu um **crachá com nome** nele. Dar ordens assim a todo o elenco viraria bagunça.

```animacao
cracha-do-figurante-vuejs
```

## Pegar um elemento

```vue BuscaComFoco.vue
<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'

const campo = useTemplateRef('campo')

onMounted(() => {
  campo.value?.focus()
})
</script>

<template>
  <input ref="campo" aria-label="Buscar planta" />
</template>
```

- **`ref="campo"`** prende o crachá.
- **`useTemplateRef('campo')`** procura quem tem esse crachá.
- **`campo.value`** é o `<input>` de verdade, com todos os métodos do navegador.

O `?.` está ali porque o valor é **`null`** até o componente [entrar na página](/conceitos/ciclo-de-vida-no-vue), e volta a ser `null` se um `v-if` retirar o elemento.

O tipo vem sozinho: o editor sabe que é um `HTMLInputElement`.

## Bons motivos

> [!sim] Coisas que só o elemento faz
>
> Dar foco, selecionar o texto, medir largura e altura, rolar até um ponto, tocar ou pausar um vídeo, abrir um [dialog](/conceitos/elemento-dialog), entregar o elemento a uma biblioteca de gráficos.

> [!nao] Coisas que os dados fazem
>
> Mudar texto, cor ou visibilidade. Se você escreve `elemento.textContent = …`, o Vue pode apagar sua mudança no próximo redesenho.

## Num componente filho

A ref num componente entrega o **componente**, e ele vem fechado: com `<script setup>`, nada é visível de fora. O filho escolhe o que abrir:

```vue JanelaModal.vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'

const janela = useTemplateRef('janela')

defineExpose({
  abrir: () => janela.value?.showModal(),
  fechar: () => janela.value?.close(),
})
</script>

<template>
  <dialog ref="janela"><slot /></dialog>
</template>
```

```vue PaginaComJanela.vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'
import JanelaModal from './JanelaModal.vue'

const ajuda = useTemplateRef('ajuda')
</script>

<template>
  <button @click="ajuda?.abrir()">Ajuda</button>
  <JanelaModal ref="ajuda">Regue pela manhã.</JanelaModal>
</template>
```

O pai só enxerga `abrir` e `fechar`. Use com moderação: se um [v-model](/conceitos/v-model-em-componentes) ou uma prop resolver, prefira.

## Numa lista

Com `v-for`, a ref vira uma **lista** de elementos:

```vue ListaRolavel.vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

const mensagens = ref(['Oi', 'Chegou a jiboia?'])
const itens = useTemplateRef('itens')

function irAoFim() {
  itens.value?.at(-1)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <p v-for="m in mensagens" ref="itens" :key="m">{{ m }}</p>
  <button @click="irAoFim">Última</button>
</template>
```

A ordem dessa lista não é garantida como a dos dados. Se isso importa, guarde o `id` no elemento.

## O jeito anterior

Antes do Vue 3.5, criava-se um `ref(null)` com o **mesmo nome** do atributo:

```vue JeitoAnterior.vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'

const campo = ref<HTMLInputElement | null>(null)

onMounted(() => campo.value?.focus())
</script>

<template>
  <input ref="campo" aria-label="Buscar" />
</template>
```

Continua funcionando. O `useTemplateRef` deixa claro que aquilo é um elemento, e não um dado.

> [!atencao] Apareceu agora? Espere
>
> Se você ligou um `v-if` e quer o elemento na linha seguinte, ele ainda não existe. Use [nextTick](/conceitos/nexttick) antes de ler a ref.
