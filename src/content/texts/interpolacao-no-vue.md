> [!definicao]
>
> **Interpolar** é encaixar um dado no meio do texto. No template do Vue, você escreve o nome do dado entre **chaves duplas**: `{{ nome }}`.

> [!analogia] O convite de casamento
>
> A gráfica imprime 100 convites iguais, com uma **linha em branco** depois de “Querido(a)”. Em cada um, alguém completa o nome. As chaves duplas são essa linha em branco. O texto em volta é fixo, e o Vue preenche o espaço.

```animacao
convite-com-espaco-vuejs
```

## Mostrar um dado

```vue SaudacaoCliente.vue
<script setup lang="ts">
import { ref } from 'vue'

const nome = ref('Ana')
const itens = ref(3)
</script>

<template>
  <p>Oi, {{ nome }}! Você tem {{ itens }} plantas no carrinho.</p>
</template>
```

```html Resultado
<p>Oi, Ana! Você tem 3 plantas no carrinho.</p>
```

Se `itens` virar 4, o parágrafo muda sozinho.

Repare: no template você escreve `itens`, sem `.value`. O Vue abre o [ref](/conceitos/ref-no-vue) para você.

## Cabe uma expressão

Dentro das chaves vai qualquer coisa que **resulte em um valor**:

```vue ContaDoCarrinho.vue
<script setup lang="ts">
const preco = 35
const quantidade = 2
const cliente = 'ana'
</script>

<template>
  <p>Total: {{ preco * quantidade }}</p>
  <p>{{ cliente.toUpperCase() }}</p>
  <p>{{ quantidade > 1 ? 'plantas' : 'planta' }}</p>
</template>
```

```html Total
<p>Total: 70</p>
<p>ANA</p>
<p>plantas</p>
```

Comandos **não** cabem, porque não resultam em valor:

| Não cabe | Use |
| --- | --- |
| `{{ const x = 1 }}` | Declare no `<script setup>` |
| `{{ if (ok) { … } }}` | O ternário `ok ? a : b` ou o [v-if](/conceitos/v-if-e-v-show) |

## Formatar dinheiro e data

O navegador já sabe formatar. Crie a função no script e chame no template:

```vue PrecoFormatado.vue
<script setup lang="ts">
const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const preco = 1250.5
</script>

<template>
  <strong>{{ formatador.format(preco) }}</strong>
</template>
```

```html Preço
<strong>R$&nbsp;1.250,50</strong>
```

O `&nbsp;` é um espaço que não deixa o valor quebrar de linha.

## Tag vira texto

O que entra pelas chaves é tratado como **texto**, nunca como HTML:

```vue ComentarioCliente.vue
<script setup lang="ts">
const comentario = '<b>Adorei</b>'
</script>

<template>
  <p>{{ comentario }}</p>
</template>
```

A pessoa vê os sinais `<b>` escritos na tela. É uma proteção: se alguém digitar um código malicioso num comentário, ele aparece, mas não roda. O artigo de [segurança](/conceitos/seguranca-no-vue) conta o que fazer quando você precisa mesmo de HTML.

## O que o template enxerga

Só o que foi declarado no `<script setup>` e uma lista curta de objetos do JavaScript, como `Math`, `Date`, `Intl` e `JSON`. O `window` fica de fora: guarde o que precisa numa variável do script.

> [!nao] Conta grande no template
>
> `{{ itens.filter(i => i.ativo).map(i => i.preco).reduce(…) }}` ninguém lê. Passou de uma linha, mude para um [computed](/conceitos/computed-no-vue).

> [!atencao] Chaves em atributo não funcionam
>
> `<img src="{{ foto }}">` é erro de compilação. Atributos usam o [v-bind](/conceitos/v-bind): `<img :src="foto">`.
