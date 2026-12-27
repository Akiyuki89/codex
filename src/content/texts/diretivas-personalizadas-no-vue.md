> [!definicao]
>
> Uma **diretiva personalizada** é um comportamento que você **prega em qualquer elemento** com um atributo `v-…`. É para reaproveitar código que mexe **direto no elemento**.

> [!analogia] O ímã de geladeira
>
> O mesmo ímã com gancho serve na geladeira, no armário de metal e no quadro. Você não reforma o móvel: só **prega** a função nele. Tirou o ímã, o móvel volta a ser o que era.

```animacao
ima-com-gancho-vuejs
```

## A mais curta: v-foco

```vue CampoFocado.vue
<script setup lang="ts">
const vFoco = {
  mounted: (elemento: HTMLElement) => elemento.focus(),
}
</script>

<template>
  <input v-foco aria-label="Nome da planta" />
</template>
```

A regra do nome: uma variável `vFoco` no `<script setup>` vira a diretiva `v-foco`. Sem registro.

O atributo `autofocus` do HTML só age quando a **página** carrega. A diretiva age toda vez que o elemento aparece.

## Com valor e limpeza

Uma diretiva que avisa quando a pessoa clica **fora** do elemento, útil para fechar menus:

```ts clique-fora.ts
import type { Directive } from 'vue'

type Ouvinte = (evento: MouseEvent) => void

const ouvintes = new WeakMap<HTMLElement, Ouvinte>()

export const vCliqueFora: Directive<HTMLElement, () => void> = {
  mounted(elemento, ligacao) {
    const ouvinte: Ouvinte = (evento) => {
      if (!elemento.contains(evento.target as Node)) ligacao.value()
    }
    ouvintes.set(elemento, ouvinte)
    document.addEventListener('click', ouvinte)
  },
  unmounted(elemento) {
    const ouvinte = ouvintes.get(elemento)
    if (ouvinte) document.removeEventListener('click', ouvinte)
  },
}
```

```vue MenuSuspenso.vue
<script setup lang="ts">
import { ref } from 'vue'
import { vCliqueFora } from './clique-fora'

const aberto = ref(false)
</script>

<template>
  <div v-clique-fora="() => (aberto = false)">
    <button @click="aberto = !aberto">Categorias</button>
    <ul v-if="aberto">
      <li>Suculentas</li>
      <li>Folhagens</li>
    </ul>
  </div>
</template>
```

- **`elemento`** é onde a diretiva foi pregada.
- **`ligacao.value`** é o valor entre aspas, aqui a função que fecha o menu.
- **`unmounted`** retira o ouvinte. Sem ele, cada menu que passou pela tela continuaria escutando.

## O que chega na diretiva

Em `v-dica:topo.lento="'Regar'"`:

| Campo | Vale |
| --- | --- |
| `ligacao.value` | `'Regar'` |
| `ligacao.oldValue` | O valor anterior, no `updated` |
| `ligacao.arg` | `'topo'` |
| `ligacao.modifiers` | `{ lento: true }` |

Se o mesmo código serve para `mounted` e `updated`, passe uma função no lugar do objeto:

```vue TextoDestacado.vue
<script setup lang="ts">
import { ref, type DirectiveBinding } from 'vue'

const cor = ref('green')

const vCor = (elemento: HTMLElement, ligacao: DirectiveBinding<string>) => {
  elemento.style.color = ligacao.value
}
</script>

<template>
  <p v-cor="cor">Promoção</p>
  <button @click="cor = 'red'">Mudar</button>
</template>
```

## No projeto inteiro

No `main.ts`: `app.directive('clique-fora', vCliqueFora)`. Aí ela vale em todos os templates.

## Diretiva, componente ou composable?

| Você quer reaproveitar | Use |
| --- | --- |
| Um gesto sobre **um elemento** | Diretiva |
| Marcação e estilo | [Componente](/conceitos/componentes-no-vue) |
| Dados e lógica | [Composable](/conceitos/composables) |

> [!nao] Diretiva em componente
>
> Pregada num componente, ela cai no elemento de fora dele, que pode mudar sem aviso. Se houver várias raízes, é ignorada. Pregue em elementos comuns.

> [!atencao] Talvez já exista
>
> O [VueUse](/conceitos/vueuse) traz prontos o clique fora, o foco preso, a rolagem infinita e muitos outros. Procure lá antes de escrever.
