> [!definicao]
>
> Uma página acessível funciona para quem usa **teclado**, **leitor de tela** ou zoom. O Vue não atrapalha nem resolve sozinho: como ele troca pedaços da tela **sem recarregar**, é você quem precisa contar o que mudou.

> [!analogia] O filme com audiodescrição
>
> Na tela, a porta se abre em silêncio. Quem enxerga entende. Quem não enxerga só ouve… nada. A audiodescrição diz: “a porta se abre”. Cada mudança muda da sua página precisa dessa voz.

```animacao
audiodescricao-vuejs
```

## O elemento certo primeiro

> [!nao] Uma div clicável
>
> `<div @click="abrir">` não recebe foco, não responde ao Enter e o leitor de tela não diz que é um botão.

> [!sim] Um botão
>
> `<button type="button" @click="abrir">` traz tudo isso pronto. Mude a aparência no CSS.

A base está em [acessibilidade no HTML](/conceitos/acessibilidade-no-html), na trilha de HTML. Aqui ficam os pontos próprios do Vue.

## Rótulos com useId

Todo campo precisa de um rótulo ligado por `id`. Um componente usado duas vezes repetiria o `id`. O **`useId`** gera um único por uso:

```vue CampoComDica.vue
<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ rotulo: string; dica: string; erro?: string }>()
const texto = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <label :for="id">{{ rotulo }}</label>
  <input
    :id="id"
    v-model="texto"
    :aria-invalid="Boolean(erro)"
    :aria-describedby="`${id}-dica`"
  />
  <p :id="`${id}-dica`">{{ erro ?? dica }}</p>
</template>
```

O `aria-describedby` faz o leitor falar a dica, ou o erro, junto com o nome do campo.

## Atributos aria são texto

`aria-expanded` precisa dizer `"true"` **ou** `"false"`. O Vue ajuda: em atributos `aria-*`, o `false` é escrito, em vez de remover o atributo.

```vue MenuDeAjuda.vue
<script setup lang="ts">
import { ref, useId } from 'vue'

const aberto = ref(false)
const id = useId()
</script>

<template>
  <button type="button" :aria-expanded="aberto" :aria-controls="id" @click="aberto = !aberto">
    Ajuda
  </button>
  <p v-show="aberto" :id="id">Atendemos de segunda a sábado.</p>
</template>
```

Aqui o `v-show` combina bem: o elemento apontado por `aria-controls` existe sempre.

## Ao trocar de rota

Num site comum, a página nova é anunciada. Com o Router, nada acontece para quem não vê, e o foco fica num link que talvez nem exista mais. Mova o foco para o título:

```ts focoNaRota.ts
import { nextTick } from 'vue'
import type { Router } from 'vue-router'

export function focarTituloAoNavegar(router: Router) {
  router.afterEach(async (to, from, falha) => {
    if (falha || to.path === from.path) return
    document.title = `${String(to.meta.titulo ?? 'Página')} | Verdejar`
    await nextTick()
    const titulo = document.querySelector<HTMLElement>('main h1')
    titulo?.setAttribute('tabindex', '-1')
    titulo?.focus()
  })
}
```

Com `tabindex="-1"`, o título recebe foco pelo código, mas não entra no caminho da tecla Tab. Se a página tem [transição](/conceitos/transition-no-vue) de saída, foque no fim dela.

## Avisos que aparecem

“Produto adicionado” surge no canto e some. Ponha uma região de avisos **sempre na página**, e troque só o texto dela:

```vue AvisoFalado.vue
<script setup lang="ts">
defineProps<{ mensagem: string }>()
</script>

<template>
  <p role="status">{{ mensagem }}</p>
</template>
```

Se o próprio elemento surgisse com `v-if`, alguns leitores perderiam a fala. Use `role="alert"` só para erros urgentes: ele interrompe.

## Janelas

Uma janela por cima exige: foco **entra**, fica **preso** dentro, Esc **fecha** e o foco **volta** para o botão. O elemento [`<dialog>`](/conceitos/teleport) com `showModal()` faz isso para você.

## Confira

1. Largue o mouse e use a página inteira com Tab, Enter e Esc.
2. Ligue o plugin `eslint-plugin-vuejs-accessibility`, que acusa os erros mais comuns.
3. Ouça uma tela com o leitor do seu sistema.

> [!atencao] Movimento
>
> Há quem passe mal com animações. Respeite a preferência do sistema com `@media (prefers-reduced-motion: reduce)` no CSS das transições.
