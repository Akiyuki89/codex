> [!definicao]
>
> Quando o pai põe na tag um atributo que o filho **não declarou** como prop, ele **cai** no elemento de fora do filho. São os *fallthrough attributes*, e isso vale para `class`, `id`, `data-*`, `aria-*` e até `@click`.

> [!analogia] O adesivo na caixa de presente
>
> Você cola um adesivo de “frágil” na entrega. Ele fica **por fora**, no papel. Se a etiqueta era para o vidro de perfume lá dentro, alguém precisa abrir e **passar o adesivo para o vidro**. O `$attrs` é esse gesto.

```animacao
adesivo-na-caixa-vuejs
```

## O comportamento padrão

```vue BotaoDaLoja.vue
<template>
  <button class="botao" type="button"><slot /></button>
</template>
```

```vue TelaDeCompra.vue
<script setup lang="ts">
import { ref } from 'vue'
import BotaoDaLoja from './BotaoDaLoja.vue'

const compras = ref(0)
</script>

<template>
  <BotaoDaLoja class="grande" data-teste="comprar" @click="compras++">
    Comprar ({{ compras }})
  </BotaoDaLoja>
</template>
```

```html Resultado
<button class="botao grande" type="button" data-teste="comprar"> Comprar (0) </button>
```

A classe se **somou**, o `data-teste` entrou, e o clique funciona. O `BotaoDaLoja` não precisou prever nada disso.

## Quando o lugar certo é outro

Num campo com rótulo, o elemento de fora é o `<label>`. Um `placeholder` ali não serve para nada. Desligue a herança e escolha o destino:

```vue CampoRotulado.vue
<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ rotulo: string }>()

const texto = defineModel<string>({ default: '' })
</script>

<template>
  <label class="campo">
    {{ rotulo }}
    <input v-model="texto" v-bind="$attrs" />
  </label>
</template>
```

```vue BuscaDaLoja.vue
<script setup lang="ts">
import CampoRotulado from './CampoRotulado.vue'
</script>

<template>
  <CampoRotulado rotulo="Buscar" placeholder="Ex.: jiboia" maxlength="40" />
</template>
```

```html Campo
<label class="campo">Buscar <input placeholder="Ex.: jiboia" maxlength="40"></label>
```

- **`defineOptions({ inheritAttrs: false })`** avisa: não ponha no elemento de fora.
- **`v-bind="$attrs"`** despeja tudo no `<input>`.

## Só uma parte

Para deixar a `class` fora e mandar o resto para dentro, leia no script com `useAttrs`:

```vue CampoComClasse.vue
<script setup lang="ts">
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const resto = computed(() => {
  const { class: _classe, ...outros } = attrs
  return outros
})
</script>

<template>
  <div :class="attrs.class">
    <input v-bind="resto" aria-label="Campo" />
  </div>
</template>
```

## Várias raízes

Se o filho tem dois elementos no topo, o Vue não sabe em qual pôr os atributos. Ele **descarta** e avisa no console, em desenvolvimento: *Extraneous non-props attributes*. Resolva com `v-bind="$attrs"` no elemento certo.

## Para que serve no dia a dia

> [!sim] Componentes que embrulham um elemento
>
> Botão, campo, link. Quem usa continua podendo passar tudo o que o HTML aceita, sem você declarar vinte props.

> [!nao] Depender disso para dados
>
> Se o componente **usa** o valor na lógica, declare uma [prop](/conceitos/props-no-vue). Atributo herdado é só para passar adiante.

> [!atencao] Prop declarada não cai
>
> Assim que você declara `placeholder` como prop, ela sai do `$attrs`. Se o campo parou de mostrar a dica depois de uma mudança, confira se alguém não declarou a prop e esqueceu de usá-la.
