> [!definicao]
>
> **`v-bind`** liga um **atributo** do HTML a um dado do script. A forma curta, usada por todo mundo, são os **dois-pontos**: `:src="foto"`.

> [!analogia] A etiqueta eletrônica
>
> No mercado antigo, a etiqueta de papel dizia sempre “R$ 5”, até alguém trocar. No mercado novo, a etiqueta é uma **telinha ligada ao sistema**. Sem os dois-pontos, o atributo é de papel. Com eles, é a telinha.

```animacao
etiqueta-eletronica-vuejs
```

## Com e sem os dois-pontos

```vue FotoDaPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'

const foto = ref('/fotos/jiboia.jpg')
const nome = ref('Jiboia')
</script>

<template>
  <img :src="foto" :alt="nome" />
</template>
```

```html Resultado
<img src="/fotos/jiboia.jpg" alt="Jiboia">
```

- **`:src="foto"`**: o valor da **variável** `foto`.
- **`src="foto"`**: a **palavra** “foto”. A imagem não aparece.

Entre as aspas de um atributo com dois-pontos vai **JavaScript**. Por isso `:largura="200"` é um número, e `largura="200"` é um texto.

## Quando os nomes são iguais

Se o atributo e a variável têm o mesmo nome, dá para encurtar mais:

```vue BotaoComNome.vue
<script setup lang="ts">
const id = 'comprar'
const title = 'Pôr no carrinho'
</script>

<template>
  <button :id :title>Comprar</button>
</template>
```

`:id` quer dizer `:id="id"`.

## Atributos de sim ou não

Alguns atributos valem pela **presença**: `disabled`, `required`, `checked`. O Vue os coloca ou os retira conforme o valor:

```vue BotaoComprar.vue
<script setup lang="ts">
import { ref } from 'vue'

const estoque = ref(0)
</script>

<template>
  <button :disabled="estoque === 0">Comprar</button>
</template>
```

```html Sem estoque
<button disabled="">Comprar</button>
```

Quando chegar estoque, o `disabled` some, e o botão volta a funcionar.

Nos outros atributos, `null` e `undefined` fazem o atributo **sumir**. Já `false` fica escrito: `:data-novo="false"` vira `data-novo="false"`.

## Vários de uma vez

Junte tudo num objeto e use `v-bind` **sem** nome de atributo:

```vue CampoDeEmail.vue
<script setup lang="ts">
const campo = {
  type: 'email',
  name: 'email',
  autocomplete: 'email',
  required: true,
}
</script>

<template>
  <input v-bind="campo" />
</template>
```

```html Campo
<input type="email" name="email" autocomplete="email" required="">
```

Se o mesmo atributo aparecer solto e no objeto, vence **quem vier por último**.

## Um atributo de nome variável

Raro, mas existe: colchetes deixam o **nome** do atributo vir de uma variável.

```vue LinkFlexivel.vue
<script setup lang="ts">
const atributo = 'href'
const valor = '/plantas'
</script>

<template>
  <a :[atributo]="valor">Ver plantas</a>
</template>
```

## O mesmo sinal para componentes

Os dois-pontos também passam dados para um componente seu: `<CartaoPlanta :preco="35" />`. Quem recebe usa [props](/conceitos/props-no-vue).

> [!atencao] Texto fixo não precisa
>
> `:type="'button'"` funciona, mas é enfeite. Se o valor nunca muda, escreva `type="button"`.
