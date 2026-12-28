> [!definicao]
>
> **Auto-import** é o Nuxt **escrever o `import` no seu lugar**. Você usa `ref`, `useFetch` ou `<CartaoQuarto>`, e na hora de montar o código ele acrescenta a linha que falta.

> [!analogia] O instrumentador
>
> Na sala de cirurgia, a médica estende a mão e diz "pinça". O **instrumentador** já sabe em qual bandeja está e a entrega. Ela não larga o paciente para abrir gavetas. E ninguém despeja a bandeja inteira na mesa: vem **só o que foi pedido**.

```animacao
pinca-na-mao-nuxtjs
```

## O que chega sozinho

| De onde vem | Exemplos |
| --- | --- |
| Vue | `ref`, `computed`, `watch`, `onMounted` |
| Nuxt | `useFetch`, `useRoute`, `navigateTo`, `useState` |
| `app/components/` | [Componentes](/conceitos/componentes-no-nuxt) |
| `app/composables/` e `app/utils/` | [Suas funções](/conceitos/composables-no-nuxt) |
| `shared/utils/` | [Funções dos dois lados](/conceitos/pasta-shared-no-nuxt) |

```ts app/utils/preco.ts
export function formatarPreco(centavos: number) {
  return `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`
}
```

```vue app/components/CartaoQuarto.vue
<script setup lang="ts">
defineProps<{ nome: string; diaria: number }>()
</script>

<template>
  <article>{{ nome }}: {{ formatarPreco(diaria) }}</article>
</template>
```

```vue app/app.vue
<script setup lang="ts">
const noites = ref(2)
const total = computed(() => noites.value * 32000)
</script>

<template>
  <main>
    <CartaoQuarto nome="Suíte Mar" :diaria="total" />
  </main>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<article>.*</article>'
```

```html Resposta
<article>Suíte Mar: R$ 640,00</article>
```

Três arquivos e nenhum `import`.

## Não é uma variável global

Uma variável global existiria sempre, em todo lugar. Aqui, o Nuxt lê cada arquivo e acrescenta **apenas os imports daquele arquivo**. O que ninguém usa não entra no pacote. E o editor continua sabendo o tipo de cada função, com sugestões e "ir para a definição".

## Quando você quer ver o import

Tudo pode ser importado à mão pelo apelido **`#imports`**. Componentes vêm de **`#components`**:

```ts app/composables/useNoites.ts
import { computed, ref } from '#imports'

export function useNoites() {
  const noites = ref(1)
  const plural = computed(() => (noites.value === 1 ? 'noite' : 'noites'))
  return { noites, plural }
}
```

## Trazer outras pastas e pacotes

```ts nuxt.config.ts
export default defineNuxtConfig({
  imports: {
    dirs: ['~/dados'],
  },
})
```

Agora o que for exportado em `app/dados/` também dispensa o import. Bibliotecas que têm [módulo](/conceitos/modulos-do-nuxt) para o Nuxt costumam fazer isso sozinhas.

## No servidor é diferente

Em `server/`, as funções do **`nuxt/server`** não chegam sozinhas. Escreva o import:

```ts server/api/ola.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ ola: 'hóspede' }))
```

> [!atencao] Cuidado com os nomes repetidos
>
> No servidor existem versões automáticas de `getQuery`, `readBody` e outras, vindas da biblioteca h3. Elas são **diferentes** das de `nuxt/server`, com o mesmo nome. Misturar as duas dá erro. Importe todas de `nuxt/server`.

## "Nuxt instance is unavailable"

Este erro aparece quando um composable do Nuxt é chamado **fora de hora**:

```ts app/composables/errado.ts
const config = useRuntimeConfig() // roda ao carregar o arquivo

export function useApi() {
  return config.public.api
}
```

O Nuxt atende muitas visitas ao mesmo tempo. Fora de um componente, ele não sabe **de qual visita** você fala. Mova a chamada para dentro da função:

```ts app/composables/useApi.ts
export function useApi() {
  const config = useRuntimeConfig()
  return config.app.baseURL
}
```

> [!sim] Lugares certos
>
> `<script setup>`, plugins, middlewares de rota e composables chamados a partir deles.

> [!nao] Lugares errados
>
> O topo de um arquivo `.ts`, um `setTimeout`, ou depois de um `await` dentro de uma função comum.

> [!atencao] Dá para desligar
>
> Quem prefere tudo explícito usa `imports: { autoImport: false }`. O `#imports` continua funcionando. Antes de decidir, trabalhe uma semana com o padrão.
