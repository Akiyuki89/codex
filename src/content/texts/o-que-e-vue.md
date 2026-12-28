> [!definicao]
>
> O **Vue.js** é um **framework** (um conjunto de ferramentas com um jeito de trabalhar) para construir interfaces. Você descreve **como a tela deve ficar** para cada dado, e ele cuida de atualizá-la quando o dado muda.

> [!analogia] O teatro
>
> No palco há **atores**, **cenário** e **luz**. O diretor não empurra cada ator pelo braço: ele entrega um **roteiro**. Quando a história muda, o palco acompanha. No Vue, o roteiro é o seu código, os atores são os componentes e o palco é a página. Esta trilha inteira se passa nesse teatro.

```animacao
palco-e-roteiro-vuejs
```

## O problema que ele resolve

Com JavaScript puro, você muda o dado **e** precisa lembrar de mudar a tela:

```js sem-vue.js
let quantidade = 0
const botao = document.querySelector('button')

botao.addEventListener('click', () => {
  quantidade++
  botao.textContent = `Regas: ${quantidade}`
})
```

Com um botão, tudo bem. Agora imagine o mesmo número no topo da página, no carrinho e no rodapé. São três lugares para lembrar, e um dia alguém esquece um.

No Vue, você escreve a ligação uma vez:

```vue ContadorRegas.vue
<script setup lang="ts">
import { ref } from 'vue'

const quantidade = ref(0)
</script>

<template>
  <button @click="quantidade++">Regas: {{ quantidade }}</button>
</template>
```

- **`ref(0)`** cria um dado que o Vue **vigia**. Começa em zero.
- **`{{ quantidade }}`** mostra esse dado na tela.
- **`@click`** diz o que fazer no clique: somar um.

Depois de dois cliques, a página tem isto:

```html Resultado
<button>Regas: 2</button>
```

Ninguém mandou trocar o texto. O dado mudou, e a tela acompanhou. Isso se chama [reatividade](/conceitos/reatividade-no-vue).

## Tudo é componente

Um **componente** é um pedaço da tela com vida própria: um botão, um cartão, um menu. Uma página é uma árvore deles:

```ramos
Pagina.vue
Cabecalho.vue
ListaDePlantas.vue
Rodape.vue
```

Você escreve o cartão uma vez e usa cem vezes, cada uma com seus dados.

## Por que “progressivo”

O Vue se apresenta como *the progressive framework*. A ideia é usar **só o que você precisa hoje**:

| Você precisa de | Você usa |
| --- | --- |
| Dar vida a um pedaço de uma página pronta | Só o Vue |
| Um site com várias telas | Vue e [Vue Router](/conceitos/vue-router) |
| Dados usados por muitas telas | Mais o [Pinia](/conceitos/pinia) |
| Páginas prontas já no servidor | [Nuxt](/tecnologias/nuxtjs), feito sobre o Vue |

## Quando usar

> [!sim] Bom para
>
> Telas em que as coisas mudam: painel, loja, formulário, chat, aplicativo inteiro.

> [!nao] Talvez não precise
>
> Uma página de texto que nunca muda vive bem só com [HTML](/tecnologias/html) e [CSS](/tecnologias/css).

## O que saber antes

Você precisa do básico de HTML, de CSS e de [JavaScript](/tecnologias/javascript): variáveis, funções, listas, objetos e `import`. Os exemplos usam [TypeScript](/tecnologias/typescript), quase sempre em doses pequenas e explicadas.

> [!atencao] Duas formas de escrever
>
> Na internet você verá código com `data()`, `methods` e `this`. É a [Options API](/conceitos/options-api), a forma antiga, que ainda funciona. Esta trilha usa a **Composition API** com `<script setup>`, a forma recomendada para projetos novos.
