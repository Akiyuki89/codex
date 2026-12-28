> [!definicao]
>
> O **Nuxt** é um **framework feito sobre o Vue**. O [Vue](/tecnologias/vuejs) cuida das telas. O Nuxt junta a ele tudo o que um site completo precisa: rotas, um servidor, busca de dados e páginas prontas para os buscadores.

> [!analogia] A pousada mobiliada
>
> Com o Vue sozinho, você recebe um ótimo **terreno com ferramentas** e constrói a pousada do seu jeito: recepção, corredores, cozinha. Com o Nuxt, a pousada já está **de pé e mobiliada**. Os quartos têm número, a cozinha funciona, a placa da rua está acesa. Você decora e recebe os hóspedes. Esta trilha inteira se passa nessa pousada.

```animacao
pousada-mobiliada-nuxtjs
```

## O que já vem pronto

| Você precisa de | No Vue puro | No Nuxt |
| --- | --- | --- |
| Várias páginas | Instalar e configurar o [Vue Router](/conceitos/vue-router) | Criar [arquivos em `app/pages`](/conceitos/paginas-no-nuxt) |
| Página pronta para o Google | Montar o [SSR](/conceitos/ssr-no-vue) à mão | [Ligado de fábrica](/conceitos/renderizacao-universal) |
| Uma API | Outro projeto | [Arquivos em `server/api`](/conceitos/rotas-de-api-no-nuxt) |
| Importar componentes | Um `import` para cada | [Automático](/conceitos/auto-imports-no-nuxt) |

## A menor página possível

```vue app/pages/index.vue
<script setup lang="ts">
const pousada = 'Vento Sul'
const quartosLivres = ref(3)
</script>

<template>
  <main>
    <h1>Pousada {{ pousada }}</h1>
    <button @click="quartosLivres--">Quartos livres: {{ quartosLivres }}</button>
  </main>
</template>
```

É um componente de Vue como qualquer outro. Repare em duas ausências:

- Não há `import { ref } from 'vue'`. O Nuxt importa sozinho.
- Não há configuração de rota. O nome `index.vue` já diz que é a página inicial.

## O que chega ao navegador

Peça a página ao servidor, sem navegador nenhum:

```bash
curl -s http://localhost:3000/ | grep -o '<main>.*</main>'
```

```html Resposta
<main><h1>Pousada Vento Sul</h1><button>Quartos livres: 3</button></main>
```

O texto **já veio escrito**. Numa aplicação Vue comum, viria uma página vazia, e o JavaScript a preencheria depois. Aqui, quem visita lê na hora, e o buscador também. Em seguida o Vue assume a página e o botão passa a funcionar.

## As peças por baixo

```ramos
Nuxt
Vue: desenha as telas
Vue Router: troca de página
Vite: serve e empacota o código
Nitro: é o servidor
```

Você não instala nem liga essas peças uma a uma. O [Nitro](/conceitos/nitro) é a menos famosa: é a cozinha da pousada, que atende os pedidos nos bastidores.

## Quando usar

> [!sim] Bom para
>
> Site com conteúdo que precisa ser achado, loja, blog, portal, painel com área pública, aplicativo com API própria.

> [!nao] Talvez não precise
>
> Um pedacinho interativo numa página que já existe. Para isso, o Vue puro basta.

## O que saber antes

Esta trilha parte da de [Vue](/tecnologias/vuejs): componentes, `ref`, `computed`, props e eventos. Se algo disso soar estranho, passe por lá primeiro. O [TypeScript](/tecnologias/typescript) aparece em doses pequenas.

> [!atencao] Tutorial antigo, projeto novo
>
> O Nuxt 2 usava `asyncData`, `fetch()` e uma pasta `store/`. O Nuxt 4 trocou isso tudo. Se o tutorial tem `export default { asyncData() {} }`, ele é de outra época.
