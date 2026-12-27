> [!definicao]
>
> **`provide`** oferece um dado a **todos os descendentes** de um componente. **`inject`** o recebe em qualquer profundidade, sem os do meio precisarem repassar.

> [!analogia] A água do prédio
>
> Sem encanamento, o morador do 8º andar receberia a água em **baldes**, passados de andar em andar por gente que nem está com sede. A caixa-d'água no topo e um **cano** resolvem: quem quer, abre a torneira.

```animacao
caixa-dagua-do-predio-vuejs
```

## O problema: baldes

`Loja` tem o tema. Quem usa é `BotaoFinal`, quatro níveis abaixo. Com [props](/conceitos/props-no-vue), os três do meio recebem e repassam algo que não usam. O nome disso é *prop drilling*.

## A solução: cano

Primeiro, uma **chave** com tipo, num arquivo só dela:

```ts tema.ts
import type { InjectionKey, Ref } from 'vue'

export interface Tema {
  escuro: Readonly<Ref<boolean>>
  alternar: () => void
}

export const chaveDoTema: InjectionKey<Tema> = Symbol('tema')
```

O antepassado oferece:

```vue LojaComTema.vue
<script setup lang="ts">
import { provide, readonly, ref } from 'vue'
import { chaveDoTema } from './tema'
import AreaCentral from './AreaCentral.vue'

const escuro = ref(false)

provide(chaveDoTema, {
  escuro: readonly(escuro),
  alternar: () => {
    escuro.value = !escuro.value
  },
})
</script>

<template>
  <AreaCentral />
</template>
```

O do meio não sabe de nada:

```vue AreaCentral.vue
<script setup lang="ts">
import BotaoDeTema from './BotaoDeTema.vue'
</script>

<template>
  <main><BotaoDeTema /></main>
</template>
```

E o descendente pega:

```vue BotaoDeTema.vue
<script setup lang="ts">
import { inject } from 'vue'
import { chaveDoTema } from './tema'

const tema = inject(chaveDoTema)
if (!tema) throw new Error('BotaoDeTema precisa estar dentro de LojaComTema')

const { escuro, alternar } = tema
</script>

<template>
  <button @click="alternar">{{ escuro ? 'Claro' : 'Escuro' }}</button>
</template>
```

## Três cuidados

1. **Ofereça o ref, não o valor.** `provide(chave, escuro.value)` entrega uma fotografia, que nunca mais muda.
2. **Só leitura para baixo.** Com `readonly` e uma função `alternar`, existe um lugar só onde o dado muda.
3. **Trate a falta.** Fora do antepassado, `inject` devolve `undefined`. Dê um padrão, `inject(chave, padrao)`, ou lance um erro claro.

## Oferecer para a aplicação toda

No `main.ts`, `app.provide(chave, valor)` alcança todos os componentes. É assim que o [Router](/conceitos/vue-router) e o [Pinia](/conceitos/pinia) chegam a qualquer lugar.

## Qual caminho escolher

| Situação | Use |
| --- | --- |
| Um ou dois níveis | Props |
| Um grupo de componentes que trabalha junto, como abas | provide e inject |
| Um dado de muitas telas: usuário, carrinho | [Estado compartilhado](/conceitos/estado-compartilhado-no-vue) |

> [!nao] Para fugir de props em tudo
>
> Com `inject`, olhando a tag você não vê do que o componente depende. Ele também fica preso àquele antepassado, e testar dá mais trabalho.

> [!atencao] Vale o mais próximo
>
> Se dois antepassados oferecem a mesma chave, o descendente recebe a do **mais perto**. Isso permite, por exemplo, uma área escura dentro de uma página clara.
