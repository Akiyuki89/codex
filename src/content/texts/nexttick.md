> [!definicao]
>
> **`nextTick`** devolve uma promessa que se cumpre **depois que o Vue atualizou a página**. Use quando precisa mexer num elemento que acabou de mudar ou de aparecer.

> [!analogia] O elevador
>
> O elevador não sai a cada pessoa que entra. Ele espera uns segundos, junta todo mundo e faz **uma viagem só**. Se você apertou o botão e quer encontrar alguém no andar de cima, espere a viagem terminar. O `nextTick` é o “plim” da chegada.

```animacao
viagem-do-elevador-vuejs
```

## O que acontece quando o dado muda

```vue TresMudancas.vue
<script setup lang="ts">
import { nextTick, onUpdated, ref, useTemplateRef } from 'vue'

const numero = ref(0)
const paragrafo = useTemplateRef('paragrafo')
const anotacoes: string[] = []
defineExpose({ anotacoes })

onUpdated(() => anotacoes.push('redesenhou'))

async function mudar() {
  numero.value = 1
  numero.value = 2
  numero.value = 3
  anotacoes.push(`na página: ${paragrafo.value?.textContent}`)
  await nextTick()
  anotacoes.push(`na página: ${paragrafo.value?.textContent}`)
}
</script>

<template>
  <p ref="paragrafo">{{ numero }}</p>
  <button @click="mudar">Mudar</button>
</template>
```

As anotações ficam assim:

```text Anotações
na página: 0
redesenhou
na página: 3
```

Três mudanças, **um** redesenho. E logo depois de mudar, a página ainda mostrava 0. O `useTemplateRef`, que dá acesso ao elemento, tem [artigo próprio](/conceitos/refs-de-template-no-vue).

## O uso clássico: focar o que acabou de aparecer

```vue EditarNome.vue
<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'

const editando = ref(false)
const nome = ref('Jiboia da sala')
const campo = useTemplateRef('campo')

async function editar() {
  editando.value = true
  await nextTick()
  campo.value?.focus()
}
</script>

<template>
  <input v-if="editando" ref="campo" v-model="nome" aria-label="Nome da planta" />
  <button v-else @click="editar">{{ nome }}</button>
</template>
```

Sem o `await nextTick()`, o campo **ainda não existe** na hora do `focus()`. O `?.` engoliria o problema em silêncio, e o cursor não apareceria.

## Outros casos

- Rolar uma conversa até a última mensagem que acabou de entrar.
- Medir a altura de um elemento depois de trocar o texto dele.
- Entregar um elemento novo a uma biblioteca de gráficos.

Num [watch](/conceitos/watch-no-vue), a opção `flush: 'post'` faz o mesmo papel: a função já roda com a página atualizada.

## Nos testes

Depois de mudar um dado num teste, a tela também demora um instante. Por isso os testes de componentes têm tantos `await`. O `trigger` e o `setValue` já esperam por você. Veja [testar componentes](/conceitos/testar-componentes-no-vue).

> [!nao] nextTick para consertar o que não entende
>
> Espalhar `await nextTick()` até funcionar esconde a causa. Se você não toca no elemento diretamente, quase nunca precisa dele.

> [!atencao] O dado já mudou
>
> O que atrasa é a **página**, não o dado. Logo após `numero.value = 3`, ler `numero.value` dá 3, e um [computed](/conceitos/computed-no-vue) que dependa dele também já responde certo.
