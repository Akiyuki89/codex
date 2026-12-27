> [!definicao]
>
> Tipar um componente é escrever o **contrato** dele: o que ele **aceita** (props), o que **avisa** (emits), o que **empresta** (slots) e o que **abre** para fora (`defineExpose`).

> [!analogia] O contrato de aluguel
>
> Está escrito o que o inquilino **entrega**, o que **recebe** e o que é **proibido**. Ninguém precisa ligar para o dono e perguntar se pode ter gato. E se alguém tenta entregar algo errado, o cartório devolve **antes** da mudança.

```animacao
contrato-de-aluguel-vuejs
```

## Props com interface

```ts tipos.ts
export interface Planta {
  id: number
  nome: string
  preco: number
}
```

```vue CartaoTipado.vue
<script setup lang="ts">
import type { Planta } from './tipos'

interface Props {
  planta: Planta
  tamanho?: 'pequeno' | 'grande'
}

const { planta, tamanho = 'pequeno' } = defineProps<Props>()

const emit = defineEmits<{
  comprar: [planta: Planta, quantidade: number]
}>()

defineSlots<{
  default?: () => unknown
  preco?: (props: { valor: number }) => unknown
}>()
</script>

<template>
  <article :class="tamanho">
    <h2>{{ planta.nome }}</h2>
    <slot name="preco" :valor="planta.preco">R$ {{ planta.preco }}</slot>
    <slot />
    <button @click="emit('comprar', planta, 1)">Comprar</button>
  </article>
</template>
```

Quem usa ganha tudo no editor: as props que faltam, os nomes dos eventos, o tipo de `valor` no [slot](/conceitos/slots-com-escopo-no-vue).

## Combinações que não fazem sentido

Um botão ou é **link** (tem `href`) ou é **ação** (tem `tipo`). Duas props opcionais permitiriam as duas juntas, ou nenhuma. Uma [união](/conceitos/unioes-discriminadas) proíbe:

```vue BotaoOuLink.vue
<script setup lang="ts">
type Props =
  | { como: 'link'; href: string }
  | { como: 'botao'; href?: never; desligado?: boolean }

const props = defineProps<Props>()
</script>

<template>
  <a v-if="props.como === 'link'" :href="props.href"><slot /></a>
  <button v-else :disabled="props.desligado"><slot /></button>
</template>
```

`<BotaoOuLink como="link">` sem o `href` vira erro. O **`?: never`** quer dizer “aqui, isto não pode vir”. Sem ele, o Vue avisaria no console que falta o `href` até nos botões.

Aqui as props ficaram num objeto, `props`, porque desmontadas o TypeScript não ligaria uma à outra.

## A ref de um filho

O [`useTemplateRef`](/conceitos/refs-de-template-no-vue) descobre o tipo sozinho. Quando você precisa escrevê-lo, por exemplo numa função que recebe a ref:

```ts referencia.ts
import type { ComponentExposed, ComponentProps } from 'vue-component-type-helpers'
import type CartaoTipado from './CartaoTipado.vue'

export type PropsDoCartao = ComponentProps<typeof CartaoTipado>
export type CartaoMontado = InstanceType<typeof CartaoTipado>
export type AbertoDoCartao = ComponentExposed<typeof CartaoTipado>
```

O pacote `vue-component-type-helpers` é da própria equipe do Vue. O `InstanceType` vem do TypeScript e basta na maioria dos casos. Para [componentes genéricos](/conceitos/componentes-genericos-no-vue), use o `ComponentExposed`.

## Eventos do navegador

`@input` entrega um `Event` genérico. O alvo precisa de uma ajuda:

```vue CampoTipado.vue
<script setup lang="ts">
const emit = defineEmits<{ mudou: [texto: string] }>()

function aoDigitar(evento: Event) {
  if (evento.target instanceof HTMLInputElement) emit('mudou', evento.target.value)
}
</script>

<template>
  <input aria-label="Texto" @input="aoDigitar" />
</template>
```

O `instanceof` confere de verdade, na execução. O atalho `as HTMLInputElement` só **pede para o TypeScript confiar**.

## O tipo não valida na execução

O Vue transforma parte do tipo em conferência durante o desenvolvimento: um texto numa prop numérica gera aviso no console. Mas ele confere só o básico, como texto, número ou objeto. O formato de dentro, não.

> [!nao] any para calar o erro
>
> `defineProps<{ planta: any }>()` desliga a conferência justamente onde ela mais ajuda. Se o tipo é desconhecido mesmo, use `unknown` e confira.

> [!atencao] Tipos importados
>
> O `defineProps` aceita tipos vindos de outros arquivos, inclusive de pacotes. O que ele não resolve são tipos muito elaborados, calculados com condições. Se o compilador reclamar, escreva uma interface direta.
