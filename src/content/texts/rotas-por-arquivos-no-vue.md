> [!definicao]
>
> Com **rotas por arquivos**, você não escreve a lista de rotas: cada arquivo dentro de `src/pages` **vira uma página**, e o nome dele vira o endereço. O recurso faz parte do Vue Router 5.

> [!analogia] As ruas com nome de bairro
>
> Num bairro novo, alguém precisa atualizar o **mapa** a cada casa. Em outro, a regra é: o endereço **é** o lugar. A casa 3 da rua das Rosas fica na rua das Rosas, número 3. Construiu, já tem endereço.

```animacao
rua-das-rosas-vuejs
```

## Da pasta ao endereço

```arvore
src/pages/
├── index.vue  # /
├── sobre.vue  # /sobre
├── plantas/
│   ├── index.vue  # /plantas
│   └── [id].vue  # /plantas/:id
└── [...caminho].vue  # qualquer outro: a 404
```

| Nome | Vira |
| --- | --- |
| `index.vue` | A raiz daquela pasta |
| `[id].vue` | Um [parâmetro](/conceitos/rotas-dinamicas-no-vue) |
| `[[id]].vue` | Um parâmetro opcional |
| `[...caminho].vue` | Tudo o que sobrar |
| `plantas.vue` ao lado de `plantas/` | O [layout](/conceitos/rotas-aninhadas-no-vue) das páginas da pasta |

## Ligar

O plugin vem **antes** do plugin do Vue:

```ts vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueRouter from 'vue-router/vite'

export default defineConfig({
  plugins: [VueRouter({ dts: 'src/typed-router.d.ts' }), vue()],
})
```

E o roteador recebe a lista pronta:

```ts src/router.ts
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
```

Ao ligar o servidor, nasce o `typed-router.d.ts`, com os tipos. Guarde-o no Git: sem ele, a conferência de tipos no servidor de integração falha.

## O ganho: tipos

O nome da rota é o caminho dela, e o editor completa:

```vue src/pages/index.vue
<template>
  <RouterLink :to="{ name: '/plantas/[id]', params: { id: '7' } }">Jiboia</RouterLink>
</template>
```

Um **nome** que não existe vira **erro de tipo**, e não um link quebrado descoberto pelo cliente. Um endereço em texto, como `to="/plantaz"`, continua aceito: prefira o nome. Na página, diga qual rota é, e `params.id` já vem com o tipo certo:

```vue src/pages/plantas/[id].vue
<script setup lang="ts">
import { useRoute } from 'vue-router'

definePage({
  meta: { titulo: 'Detalhe da planta' },
})

const route = useRoute('/plantas/[id]')
</script>

<template>
  <h1>Planta {{ route.params.id }}</h1>
</template>
```

O **`definePage`** é uma macro: acrescenta à rota o que não cabe no nome do arquivo, como `meta`, `name` e `alias`. Não precisa de `import`.

## Lista ou arquivos?

| | Lista à mão | Por arquivos |
| --- | --- | --- |
| Ver todas as rotas | Um arquivo | A árvore de pastas |
| Criar página | Arquivo e linha na lista | Só o arquivo |
| Tipos | Você escreve | Automáticos |
| Regras incomuns | Liberdade total | Exige conhecer a convenção |

> [!sim] Projeto novo com muitas páginas
>
> O ganho cresce com o número de rotas.

> [!nao] Cinco páginas estáveis
>
> A [lista](/conceitos/vue-router) cabe na tela e não esconde nada.

## De onde veio

Antes era um pacote à parte, o `unplugin-vue-router`. Se o seu projeto o usa, a troca é nos imports: `unplugin-vue-router/vite` passa a ser `vue-router/vite`. O [Nuxt](/tecnologias/nuxtjs) segue a mesma ideia de pastas.

> [!atencao] Componentes não são páginas
>
> Todo `.vue` em `src/pages` vira rota, inclusive aquele cartão que você pôs ali por preguiça. Deixe as peças em `src/components`.
