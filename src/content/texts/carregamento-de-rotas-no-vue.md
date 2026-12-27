> [!definicao]
>
> Depois das rotas prontas, faltam os **acabamentos**: baixar cada página só quando preciso, começar no **topo**, trocar o **título** da aba e, se quiser, animar a troca.

> [!analogia] O livro bem encadernado
>
> Um livro pode ter o texto certo e as folhas soltas. O bom encadernador faz a página **abrir no começo**, põe o **nome do capítulo** no alto e deixa as folhas virarem com suavidade. Ninguém repara, a não ser quando falta.

```animacao
encadernador-vuejs
```

## Uma página, um arquivo

```ts router.ts
import { createRouter, createWebHistory } from 'vue-router'
import PaginaInicial from './PaginaInicial.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: PaginaInicial, meta: { titulo: 'Início' } },
    {
      path: '/guia',
      component: () => import('./GuiaDeCuidados.vue'),
      meta: { titulo: 'Guia de cuidados' },
    },
  ],

  scrollBehavior(para, _de, posicaoSalva) {
    if (posicaoSalva) return posicaoSalva
    if (para.hash) return { el: para.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.afterEach((para) => {
  document.title = `${String(para.meta.titulo ?? 'Loja')} | Verdejar`
})
```

```vue PaginaInicial.vue
<template>
  <h1>Início</h1>
</template>
```

```vue GuiaDeCuidados.vue
<template>
  <h1>Guia de cuidados</h1>
  <h2 id="rega">Rega</h2>
</template>
```

No build, cada `import()` vira um arquivo separado. Quem abre a página inicial não baixa o guia. Importe direto só a página mais visitada.

> [!nao] defineAsyncComponent nas rotas
>
> O Router já sabe lidar com `() => import(…)`. Embrulhar de novo com [defineAsyncComponent](/conceitos/componentes-assincronos-no-vue) atrapalha.

## A rolagem

Sem o `scrollBehavior`, você desce até o fim de uma lista, clica num item, e a página nova abre **já no fim**. A função acima responde a três casos:

1. **Voltou** com o botão do navegador: devolve a posição de antes.
2. O endereço tem **#rega**: vai até esse elemento.
3. O resto: **topo**.

## O título

O leitor de tela anuncia o título, e as abas e o histórico o mostram. Se a página depende de um dado que ainda não chegou, como o nome da planta, mude `document.title` com um [watch](/conceitos/watch-no-vue) no componente.

## Animar a troca

```vue PalcoAnimado.vue
<template>
  <RouterView v-slot="{ Component, route }">
    <Transition name="pagina" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
</template>

<style>
.pagina-enter-active,
.pagina-leave-active {
  transition: opacity 0.15s ease;
}

.pagina-enter-from,
.pagina-leave-to {
  opacity: 0;
}
</style>
```

Cada página precisa ter **uma raiz só** para a [Transition](/conceitos/transition-no-vue) funcionar. Deixe curto: uma animação de meio segundo a cada clique cansa.

## Mostrar que está carregando

Numa rede lenta, o clique parece não ter efeito enquanto o arquivo chega. Uma barra no topo resolve: ligue um `ref` no `router.beforeEach` e desligue no `router.afterEach`.

> [!atencao] Arquivo que sumiu depois do deploy
>
> Quem estava com o site aberto pede `guia-a1b2.js`, que a nova versão trocou por outro nome. O Router avisa em `router.onError`. O Vite dispara `vite:preloadError` na janela, e a resposta comum é recarregar a página.
