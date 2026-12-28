> [!definicao]
>
> Um **componente assíncrono** é aquele cujo código **só é baixado quando ele aparece na tela** pela primeira vez. Você o cria com `defineAsyncComponent` e um `import()`.

> [!analogia] A mala de viagem
>
> Você não leva a prancha de surfe para um passeio no parque. Ela pesa, e talvez nem haja praia. Se um dia houver, você **manda buscar**. O pacote inicial do site é a mala de mão: só o que vai ser usado com certeza.

```animacao
mala-de-mao-vuejs
```

## Separar uma parte pesada

```vue PaginaDaPlanta.vue
<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'

const EditorDeFotos = defineAsyncComponent(() => import('./EditorDeFotos.vue'))

const editando = ref(false)
</script>

<template>
  <button @click="editando = true">Editar foto</button>
  <EditorDeFotos v-if="editando" />
</template>
```

```vue EditorDeFotos.vue
<template>
  <p>Editor de fotos</p>
</template>
```

O `import()` com parênteses diz ao Vite: ponha isto em **outro arquivo**. Quem nunca clica em “Editar foto” nunca o baixa. No template, ele se usa como qualquer componente.

## Esperar e falhar com educação

A rede pode demorar ou cair:

```ts editor.ts
import { defineAsyncComponent } from 'vue'
import AvisoDeErro from './AvisoDeErro.vue'
import AvisoDeEspera from './AvisoDeEspera.vue'

export const EditorDeFotos = defineAsyncComponent({
  loader: () => import('./EditorDeFotos.vue'),
  loadingComponent: AvisoDeEspera,
  delay: 200,
  errorComponent: AvisoDeErro,
  timeout: 10_000,
})
```

```vue AvisoDeEspera.vue
<template>
  <p role="status">Carregando o editor…</p>
</template>
```

```vue AvisoDeErro.vue
<template>
  <p role="alert">Não deu para carregar. Confira a internet e tente de novo.</p>
</template>
```

- **`delay: 200`** segura o aviso de espera por 200 ms. Numa rede rápida, ele nem aparece, e a tela não pisca.
- **`timeout`** desiste depois do tempo e mostra o erro.

## Onde separar

> [!sim] Vale
>
> Páginas inteiras, editor de texto, mapa, gráfico, janela de configurações, tudo o que é pesado **e** nem sempre aparece.

> [!nao] Não vale
>
> Botões, ícones, cartões. Cada arquivo a mais é um pedido a mais, e dez pedidos pequenos demoram mais que um médio.

Comece pelas **páginas**. O Vue Router faz isso numa linha, com o mesmo `import()`. Veja [carregamento de rotas](/conceitos/carregamento-de-rotas-no-vue).

## Nota sobre o servidor

Em projetos com [renderização no servidor](/conceitos/ssr-no-vue), a opção `hydrate` atrasa também a **ativação** do componente, por exemplo até ele aparecer na tela, com `hydrateOnVisible()`.

> [!atencao] Depois de publicar uma versão nova
>
> Quem está com o site aberto pode pedir um arquivo que **não existe mais**, porque o nome mudou no build. Por isso o componente de erro é importante. Recarregar a página resolve.
