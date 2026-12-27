> [!definicao]
>
> Um **componente de arquivo único** (*Single-File Component*, ou **SFC**) é um arquivo `.vue` com **três blocos**: a lógica, a marcação e o estilo de uma peça da tela.

> [!analogia] A marmita com divisórias
>
> Numa marmita, o arroz, o feijão e a salada vão na **mesma caixa**, cada um no seu espaço. Você leva uma coisa só para o trabalho. Antes, era como levar um pote de arroz, outro de feijão e outro de salada, em três sacolas diferentes.

```animacao
marmita-de-tres-vuejs
```

## Os três blocos

```vue CartaoPlanta.vue
<script setup lang="ts">
const nome = 'Jiboia'
const preco = 35
</script>

<template>
  <article class="cartao">
    <h2>{{ nome }}</h2>
    <p>R$ {{ preco }}</p>
  </article>
</template>

<style scoped>
.cartao {
  border: 1px solid #cfe3d4;
  border-radius: 12px;
  padding: 16px;
}
</style>
```

| Bloco | Guarda | Pergunta que responde |
| --- | --- | --- |
| `<script setup>` | Dados e funções | O que ele **sabe** e **faz**? |
| `<template>` | A marcação, em HTML com poderes extras | O que ele **mostra**? |
| `<style scoped>` | O CSS só dele | Como ele **aparece**? |

O `lang="ts"` avisa que a lógica está em TypeScript.

## Usar a peça

Outro componente importa o arquivo e usa o nome como se fosse uma tag:

```vue App.vue
<script setup lang="ts">
import CartaoPlanta from './CartaoPlanta.vue'
</script>

<template>
  <CartaoPlanta />
  <CartaoPlanta />
</template>
```

Aparecem dois cartões. Se amanhã o cartão mudar, você mexe em **um** arquivo.

## Por que juntar os três?

Você pode ter aprendido a separar HTML, CSS e JavaScript em arquivos diferentes. Aqui a separação é por **assunto**: tudo do cartão num lugar, tudo do menu em outro. Para mudar o cartão, você abre um arquivo em vez de três.

## O navegador não conhece .vue

O Vite traduz antes de entregar:

**Do arquivo à página**

```fluxo
CartaoPlanta.vue
O compilador do Vue separa os blocos
O template vira uma função em JavaScript
O estilo vira CSS com uma marca só dele
O navegador recebe JavaScript e CSS
```

## Regras de nome

- Use **duas palavras ou mais**: `CartaoPlanta`, não `Cartao`. As tags do HTML são uma palavra só, como `table` e `button`, então nunca haverá confusão.
- Escreva com cada palavra em maiúscula: `CartaoPlanta.vue`, e a tag `<CartaoPlanta />`.

> [!nao] Um arquivo de 800 linhas
>
> O arquivo único não pede que tudo caiba num só. Se o template passou de uma tela e meia, há um componente menor querendo sair dali.

> [!atencao] A ordem dos blocos
>
> O Vue aceita qualquer ordem. O guia de estilo pede apenas que ela seja **a mesma** no projeto todo, com o `<style>` por último. Os projetos novos começam pelo `<script setup>`.
