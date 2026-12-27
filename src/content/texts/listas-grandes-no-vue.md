> [!definicao]
>
> O computador guarda dez mil itens na memória **sem esforço**. O que pesa é ter dez mil **elementos na página**. A saída é desenhar **menos**: por páginas, aos poucos ou só o que está visível.

> [!analogia] A janela do trem
>
> Pela janela, você vê uma árvore, uma casa, um rio. A paisagem tem quilômetros, mas pelo vidro só passa **um pedaço** por vez. A lista virtual é esse vidro: a paisagem inteira existe, e a página desenha só o que aparece nele.

```animacao
janela-do-trem-vuejs
```

## Escolha a saída

| Saída | Bom para | Cuidado |
| --- | --- | --- |
| **Páginas** | Catálogos, tabelas | [Página na URL](/conceitos/filtros-na-url-com-vue), para poder voltar |
| **Carregar mais** | Feeds, resultados | Um botão é mais acessível que carregar sozinho |
| **Lista virtual** | Milhares de linhas roláveis | Ctrl+F não acha o que não foi desenhado |

Ninguém lê dez mil linhas. Muitas vezes, a melhor resposta é uma **busca** boa.

## Como uma lista virtual funciona

Com linhas de altura fixa, é uma conta: pela posição da rolagem, descubra a primeira linha visível e corte a lista ali.

```vue ListaVirtual.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const ALTURA_DA_LINHA = 40
const ALTURA_DA_JANELA = 400

const { itens } = defineProps<{ itens: string[] }>()
const rolagem = ref(0)

const primeiro = computed(() => Math.floor(rolagem.value / ALTURA_DA_LINHA))
const visiveis = computed(() => {
  const cabem = Math.ceil(ALTURA_DA_JANELA / ALTURA_DA_LINHA) + 1
  return itens
    .slice(primeiro.value, primeiro.value + cabem)
    .map((texto, i) => ({ texto, posicao: primeiro.value + i }))
})

function aoRolar(evento: Event) {
  rolagem.value = (evento.currentTarget as HTMLElement).scrollTop
}
</script>

<template>
  <div
    tabindex="0"
    role="region"
    aria-label="Lista de plantas"
    :style="{ height: `${ALTURA_DA_JANELA}px`, overflowY: 'auto' }"
    @scroll="aoRolar"
  >
    <ul :style="{ height: `${itens.length * ALTURA_DA_LINHA}px`, position: 'relative' }">
      <li
        v-for="item in visiveis"
        :key="item.posicao"
        :style="{
          position: 'absolute',
          top: `${item.posicao * ALTURA_DA_LINHA}px`,
          height: `${ALTURA_DA_LINHA}px`,
        }"
      >
        {{ item.texto }}
      </li>
    </ul>
  </div>
</template>
```

- O `<ul>` tem a **altura total**, então a barra de rolagem parece a de uma lista completa.
- Só **onze** `<li>` existem por vez, em posições calculadas.

Com dez mil itens, a página tem onze linhas. Role até o meio, e continuam onze, com outros textos.

## Na prática, use pronto

Alturas que variam, rolar até um item e desenhar linhas de folga dão trabalho. O `useVirtualList`, da [VueUse](/conceitos/vueuse), e o `@tanstack/vue-virtual` já resolvem.

## v-memo: não refaça linhas iguais

Quando todas as linhas precisam existir, evite ao menos **refazê-las**:

```vue LinhasMemorizadas.vue
<script setup lang="ts">
import { ref } from 'vue'

const plantas = [
  { id: 1, nome: 'Jiboia' },
  { id: 2, nome: 'Cacto' },
]
const escolhida = ref(1)
</script>

<template>
  <ul>
    <li
      v-for="p in plantas"
      :key="p.id"
      v-memo="[p.nome, p.id === escolhida]"
      :class="{ ativa: p.id === escolhida }"
      @click="escolhida = p.id"
    >
      {{ p.nome }}
    </li>
  </ul>
</template>
```

Ao trocar a escolhida, o Vue confere a lista do `v-memo` de cada linha e só refaz as **duas** que mudaram. Esqueceu algo que a linha usa? Ela fica com o valor velho. O ganho só aparece com centenas de linhas.

> [!atencao] Dados demais pela rede
>
> Uma lista virtual resolve o desenho, não o download. Se o servidor manda 20 MB, a espera continua. Peça ao servidor só a página necessária.
