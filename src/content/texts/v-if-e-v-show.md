> [!definicao]
>
> **`v-if`** coloca ou **retira** um elemento da página conforme uma condição. **`v-show`** mantém o elemento na página e só o **esconde** com CSS.

> [!analogia] A visita e o sofá-cama
>
> Chegou visita, e você precisa de uma cama. Você pode **montar** uma e desmontá-la depois: dá trabalho a cada vez, mas a sala fica livre (`v-if`). Ou pode ter um **sofá-cama**, que ocupa lugar sempre, mas abre num puxão (`v-show`).

```animacao
sofa-cama-vuejs
```

## v-if, v-else-if, v-else

```vue EstadoDoPedido.vue
<script setup lang="ts">
import { ref } from 'vue'

const estado = ref<'pago' | 'enviado' | 'cancelado'>('pago')
</script>

<template>
  <p v-if="estado === 'pago'">Estamos embalando sua planta.</p>
  <p v-else-if="estado === 'enviado'">Está a caminho!</p>
  <p v-else>Pedido cancelado.</p>
</template>
```

```html Resultado
<p>Estamos embalando sua planta.</p>
```

Os outros dois parágrafos **não existem** na página. O `v-else` precisa vir **logo depois** do irmão com `v-if`: se houver outro elemento no meio, o Vue não compila.

## v-show

```vue MenuDaLoja.vue
<script setup lang="ts">
import { ref } from 'vue'

const aberto = ref(false)
</script>

<template>
  <button @click="aberto = !aberto">Menu</button>
  <nav v-show="aberto">Plantas, vasos, adubos</nav>
</template>
```

```html Fechado
<button>Menu</button>
<nav style="display: none;">Plantas, vasos, adubos</nav>
```

O `<nav>` está lá, coberto. Ao abrir, só o `display` muda.

## Qual escolher

| | `v-if` | `v-show` |
| --- | --- | --- |
| Quando falso | Não existe na página | Existe, escondido |
| Custo de alternar | Maior: cria e destrói | Mínimo |
| Custo de começar escondido | Nenhum | Cria do mesmo jeito |
| O estado de dentro | **Perdido** ao sair | Mantido |
| Aceita `v-else` | Sim | Não |

Na dúvida, use **`v-if`**. Passe para `v-show` quando o elemento abre e fecha muitas vezes, como um menu ou uma aba.

## Vários elementos numa condição só

Use a tag `<template>`, que agrupa sem aparecer na página:

```vue AreaDoCliente.vue
<script setup lang="ts">
const logado = true
</script>

<template>
  <template v-if="logado">
    <h2>Minhas plantas</h2>
    <p>Você tem 4 plantas.</p>
  </template>
  <p v-else>Entre para ver suas plantas.</p>
</template>
```

```html Logado
<h2>Minhas plantas</h2>
<p>Você tem 4 plantas.</p>
```

O `v-show` **não** funciona em `<template>`, porque ali não há elemento para esconder.

## O texto digitado some

Se um campo está dentro de um `v-if` e a condição vira falsa, o campo é destruído **com o que foi digitado nele**. Se isso importa, guarde o texto num [ref](/conceitos/ref-no-vue) ou use `v-show`.

> [!nao] Esconder por segurança
>
> Nem `v-if` nem `v-show` protegem dado secreto. Se ele chegou ao navegador, alguém consegue ler. Quem decide o que a pessoa pode ver é o **servidor**.

> [!atencao] v-if e v-for no mesmo elemento
>
> O `v-if` é avaliado **primeiro**, e ainda não conhece o item do laço. Filtre a lista com [computed](/conceitos/computed-no-vue) ou ponha o `v-for` num `<template>` por fora.
