> [!definicao]
>
> O **Vue Router** é a biblioteca oficial de **rotas**: ele liga cada endereço do navegador a um componente e troca a tela **sem recarregar** a página.

> [!analogia] O programa do teatro
>
> Na entrada, você recebe um folheto: “sala 1, comédia; sala 2, drama”. O prédio é um só. O **folheto** é a lista de rotas, o **número da sala** é o endereço e o **palco** é o `<RouterView>`, onde a peça escolhida acontece.

```animacao
folheto-das-salas-vuejs
```

## Instalar

O create-vue oferece o Router na criação. Num projeto que já existe:

```bash
npm install vue-router
```

## A lista de rotas

```ts src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import PaginaInicial from '../pages/PaginaInicial.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'inicio', component: PaginaInicial },
    {
      path: '/plantas',
      name: 'plantas',
      component: () => import('../pages/PaginaPlantas.vue'),
    },
    {
      path: '/:caminho(.*)*',
      name: 'nao-encontrada',
      component: () => import('../pages/PaginaNaoEncontrada.vue'),
    },
  ],
})
```

- **`path`** é o endereço e **`component`**, o que mostrar.
- **`name`** é um apelido, útil na hora de [navegar](/conceitos/navegacao-no-vue-router).
- **`() => import(…)`** baixa a página só quando alguém a visita. Veja [carregamento de rotas](/conceitos/carregamento-de-rotas-no-vue).
- A última rota, com `(.*)*`, combina com **qualquer coisa**: é a página 404.

## Ligar na aplicação

```ts src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')
```

```vue src/App.vue
<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <nav>
    <RouterLink to="/">Início</RouterLink>
    <RouterLink to="/plantas">Plantas</RouterLink>
  </nav>
  <main>
    <RouterView />
  </main>
</template>
```

```vue src/pages/PaginaInicial.vue
<template>
  <h1>Verdejar</h1>
</template>
```

```vue src/pages/PaginaPlantas.vue
<template>
  <h1>Nossas plantas</h1>
</template>
```

```vue src/pages/PaginaNaoEncontrada.vue
<template>
  <h1>Página não encontrada</h1>
  <RouterLink to="/">Voltar ao início</RouterLink>
</template>
```

O menu fica **parado**. Só o que está em `<RouterView />` muda.

**O que acontece num clique**

```fluxo
A pessoa clica em Plantas
O Router troca o endereço para /plantas
Ele procura a rota e o componente dela
O RouterView desenha a nova página
```

## Os dois objetos

| Função | Devolve | Serve para |
| --- | --- | --- |
| `useRoute()` | A rota **atual** | Ler endereço, [parâmetros](/conceitos/rotas-dinamicas-no-vue) e [filtros](/conceitos/filtros-na-url-com-vue) |
| `useRouter()` | O **roteador** | Mandar [navegar](/conceitos/navegacao-no-vue-router) |

Um “r” de diferença, e todo mundo confunde ao menos uma vez.

## O defeito que só aparece depois de publicar

Você abre o site, clica em Plantas, e tudo certo. Aperta **F5** em `/plantas`, e vem um erro 404 do **servidor**. É que ele procurou um arquivo chamado `plantas`, que não existe. Configure-o para devolver o `index.html` em qualquer caminho desconhecido. O artigo de [build e deploy](/conceitos/build-e-deploy-no-vue) mostra como.

Se você não controla o servidor, `createWebHashHistory()` resolve com endereços do tipo `/#/plantas`.

> [!atencao] Versão 5
>
> O Vue Router 5 é o atual e funciona com o mesmo código do 4. A novidade é trazer embutidas as [rotas por arquivos](/conceitos/rotas-por-arquivos-no-vue), antes um pacote separado. O Vue 2 usa o Vue Router 3.
