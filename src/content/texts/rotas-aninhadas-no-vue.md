> [!definicao]
>
> **Rotas aninhadas** são rotas **dentro de outras**. A de fora mostra a moldura, com menu e cabeçalho, e tem um `<RouterView>` próprio, onde a de dentro aparece.

> [!analogia] A televisão no quarto
>
> O quarto fica no lugar: cama, janela, armário. Só a **tela** troca de canal. Ninguém redecora o quarto para ver outro programa. A rota mãe é o quarto. A filha é o canal.

```animacao
canal-na-televisao-vuejs
```

## A área da conta

```text Endereços
/conta           → menu da conta + perfil
/conta/pedidos   → menu da conta + pedidos
```

```ts rotas.ts
import type { RouteRecordRaw } from 'vue-router'
import AreaDaConta from './AreaDaConta.vue'
import MeuPerfil from './MeuPerfil.vue'
import MeusPedidos from './MeusPedidos.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/conta',
    component: AreaDaConta,
    children: [
      { path: '', name: 'perfil', component: MeuPerfil },
      { path: 'pedidos', name: 'pedidos', component: MeusPedidos },
    ],
  },
]
```

```vue AreaDaConta.vue
<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <section>
    <nav aria-label="Conta">
      <RouterLink :to="{ name: 'perfil' }">Perfil</RouterLink>
      <RouterLink :to="{ name: 'pedidos' }">Pedidos</RouterLink>
    </nav>
    <RouterView />
  </section>
</template>
```

```vue MeuPerfil.vue
<template>
  <h2>Meu perfil</h2>
</template>
```

```vue MeusPedidos.vue
<template>
  <h2>Meus pedidos</h2>
</template>
```

- O caminho da filha **não começa com barra**: `pedidos` se soma a `/conta`. Com a barra, `/pedidos` seria um endereço da raiz.
- `path: ''` é a filha que aparece em `/conta`.
- De uma filha para outra, `AreaDaConta` **não é recriada**. O menu nem pisca.

## Esqueci o RouterView

Se a filha não aparece e não há erro nenhum, confira a mãe. Sem `<RouterView />` nela, a filha é encontrada, mas não tem onde ser desenhada.

## Um layout sem endereço

Várias páginas dividem a mesma moldura, sem nada em comum no caminho:

```ts layouts.ts
import type { RouteRecordRaw } from 'vue-router'
import LayoutPublico from './LayoutPublico.vue'
import MeuPerfil from './MeuPerfil.vue'
import MeusPedidos from './MeusPedidos.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: LayoutPublico,
    children: [
      { path: 'sobre', component: MeuPerfil },
      { path: 'contato', component: MeusPedidos },
    ],
  },
]
```

```vue LayoutPublico.vue
<template>
  <header>Verdejar</header>
  <RouterView />
  <footer>Recife, PE</footer>
</template>
```

`/sobre` e `/contato` ganham o mesmo cabeçalho e rodapé.

## Rota aninhada ou componente?

> [!sim] Rota
>
> A parte de dentro merece **endereço próprio**: dá para mandar o link, favoritar e voltar.

> [!nao] Rota
>
> Uma aba pequena que ninguém vai compartilhar. Um [componente dinâmico](/conceitos/componentes-dinamicos-no-vue) já resolve.

## Dois palcos lado a lado

Um lugar pode ter mais de um `<RouterView>`, com nomes: `<RouterView name="lateral" />`. A rota então usa `components`, no plural, com um componente para cada nome. É raro, mas útil em painéis.

> [!atencao] A filha recebe os parâmetros da mãe
>
> Em `/plantas/:id/fotos`, a rota `fotos` também enxerga o `id`. O `props: true`, porém, vale só para a rota em que foi escrito. Repita-o na filha.
