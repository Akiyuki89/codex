> [!definicao]
>
> **Reatividade rasa** é vigiar **só a troca do valor inteiro**, sem olhar o que há dentro. O **`shallowRef`** é a ferramenta principal: `x.value = outro` avisa, `x.value.campo = 1` não.

> [!analogia] A mudança de casa
>
> Você pode conferir **cada talher** que entra no caminhão. Ou pode contar só as **caixas fechadas**. Com dez caixas, conferir tudo é possível. Com mil, conte as caixas. Se alguém mexer dentro de uma, você não vê, e tudo bem se esse for o combinado.

```animacao
caixas-da-mudanca-vuejs
```

## Fundo e raso

```ts raso.ts
import { ref, shallowRef, watch } from 'vue'

const fundo = ref({ regas: 0 })
const raso = shallowRef({ regas: 0 })

watch(() => fundo.value.regas, () => console.log('fundo avisou'), { flush: 'sync' })
watch(() => raso.value.regas, () => console.log('raso avisou'), { flush: 'sync' })

fundo.value.regas++
raso.value.regas++
raso.value = { regas: 10 }
```

```text Saída
fundo avisou
raso avisou
```

A segunda linha mexeu dentro do raso, e ninguém soube. Só a **troca** contou.

## Quando usar shallowRef

- **Lista enorme que chega pronta do servidor** e é sempre trocada por inteiro. Vigiar cada campo de dez mil itens custa memória e tempo.
- **Objetos de outra biblioteca**: um mapa, um gráfico, um editor de texto. Eles têm vida própria, e o Proxy do Vue pode atrapalhar.

```vue GraficoDeRegas.vue
<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'
import { criarGrafico, type Grafico } from './grafico'

const tela = useTemplateRef('tela')
const grafico = shallowRef<Grafico | null>(null)

onMounted(() => {
  if (tela.value) grafico.value = criarGrafico(tela.value)
})
onUnmounted(() => grafico.value?.destruir())
</script>

<template>
  <div ref="tela"></div>
</template>
```

O `./grafico` representa a biblioteca que você estiver usando.

## Atualizar um shallowRef

Troque o valor, não mexa por dentro:

```ts acrescentar.ts
import { shallowRef } from 'vue'

const plantas = shallowRef(['Jiboia'])

plantas.value = [...plantas.value, 'Cacto']
console.log(plantas.value.length)
```

```text Acrescentar
2
```

Se for inevitável mexer por dentro, chame `triggerRef(plantas)` depois, para avisar à mão.

## markRaw: não vigie isto

Um objeto marcado com `markRaw` nunca é embrulhado, mesmo guardado dentro de um `ref` ou `reactive`:

```ts cru.ts
import { isReactive, markRaw, reactive } from 'vue'

const mapa = markRaw({ zoom: 3 })
const estado = reactive({ mapa, centro: { x: 0 } })

console.log(isReactive(estado.mapa), isReactive(estado.centro))
```

```text Cru
false true
```

## readonly: olhar sem tocar

Entrega uma visão do dado que acompanha as mudanças, mas recusa escrita:

```ts vitrine.ts
import { readonly, ref } from 'vue'

const estoque = ref(3)
export const vitrine = readonly(estoque)

estoque.value--
console.log(vitrine.value)
```

```text Vitrine
2
```

`vitrine.value = 0` é erro no TypeScript, e no navegador gera um aviso sem alterar nada. É ótimo para [estado compartilhado](/conceitos/estado-compartilhado-no-vue): todos leem, e só a dona do dado muda.

## Qual é qual

| Função | Para |
| --- | --- |
| `shallowRef` | Vigiar só a troca |
| `shallowReactive` | Vigiar só o primeiro nível |
| `triggerRef` | Avisar à mão |
| `markRaw` | Nunca vigiar |
| `toRaw` | Pegar o objeto original, sem o vigia |
| `readonly` | Permitir só leitura |

> [!nao] shallowRef por precaução
>
> Em objetos comuns o `ref` normal dá conta. Usar o raso em tudo só traz telas que não atualizam, sem ganho que alguém perceba.

> [!atencao] Dois objetos que parecem um
>
> O objeto vigiado e o original são **diferentes** para o `===`. Se uma comparação falha sem motivo, talvez um lado seja o Proxy e o outro, o original. Compare pelo `id`.
