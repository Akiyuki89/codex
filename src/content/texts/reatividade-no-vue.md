> [!definicao]
>
> **Reatividade** é a capacidade de um dado **avisar quem o usa** quando muda. No Vue, a tela é a principal interessada: mudou o dado, ela se redesenha onde for preciso.

> [!analogia] A planilha de gastos
>
> Na célula B4 você escreveu “some B1 a B3”. Quando corrige o valor do B2, o total **muda na hora**. Ninguém refaz a conta. No caderno de papel, você apagaria o total e somaria de novo. O Vue transforma o seu código na planilha.

```animacao
planilha-de-gastos-vuejs
```

## O caderno: variável comum

```vue ContadorParado.vue
<script setup lang="ts">
let regas = 0

function regar() {
  regas++
}
</script>

<template>
  <button @click="regar">Regas: {{ regas }}</button>
</template>
```

Clique quantas vezes quiser: a tela continua em **0**. O `regas` até muda, mas é uma variável comum do JavaScript. Ela não avisa ninguém.

## A planilha: ref

```vue ContadorVivo.vue
<script setup lang="ts">
import { ref } from 'vue'

const regas = ref(0)

function regar() {
  regas.value++
}
</script>

<template>
  <button @click="regar">Regas: {{ regas }}</button>
</template>
```

Agora cada clique aparece. O `ref` embrulha o número numa caixa que o Vue **vigia**. É por isso que no script existe o `.value`: você abre a caixa para ler ou mudar.

## Quem reage

Três coisas podem depender de um dado reativo:

```ramos
regas (o dado)
A tela, que se redesenha
O computed, que refaz a conta
O watch, que executa uma ação
```

| Você quer | Use |
| --- | --- |
| Mostrar o dado | O [template](/conceitos/interpolacao-no-vue) |
| Um valor **calculado** a partir dele | [computed](/conceitos/computed-no-vue) |
| **Fazer algo** quando ele muda, como salvar | [watch](/conceitos/watch-no-vue) |

## Quais dados devem ser reativos

> [!sim] Reativo
>
> O que muda **enquanto** a página está aberta e aparece na tela, ou influencia algo que aparece.

> [!nao] Não precisa
>
> Constantes, textos fixos, funções, configurações. Um `const` comum já serve.

## Dois jeitos de criar

- **[ref](/conceitos/ref-no-vue)**: guarda qualquer coisa, número, texto, lista ou objeto. É o recomendado.
- **[reactive](/conceitos/reactive-no-vue)**: só objetos e listas, sem `.value`, com algumas armadilhas.

Se quiser um só para começar, fique com `ref` em tudo.

> [!atencao] A tela não atualizou?
>
> Em quase todos os casos é um destes três: o dado não é `ref`; você copiou o valor para uma variável comum antes de usar; ou [desmontou](/conceitos/torefs-e-tovalue) um objeto reativo e perdeu a ligação.
