> [!definicao]
>
> Um **composable** é uma função que **reaproveita lógica do Vue**, com estado e efeitos. Um **util** é uma função comum, que recebe um valor e devolve outro. No Nuxt, cada um tem a sua pasta: `app/composables` e `app/utils`.

> [!analogia] O termostato e a régua
>
> A **régua** mede e pronto: não guarda nada, serve a qualquer um. O **termostato** tem memória: sabe a temperatura de agora, observa a sala e reage. Os dois ficam na oficina, em gavetas diferentes. Util é a régua, composable é o termostato.

```animacao
termostato-e-regua-nuxtjs
```

## A régua: um util

```ts app/utils/noites.ts
export function contarNoites(entrada: string, saida: string) {
  const dia = 24 * 60 * 60 * 1000
  return Math.round((Date.parse(saida) - Date.parse(entrada)) / dia)
}
```

Nada de `ref`, nada de Nuxt. A mesma entrada dá sempre a mesma saída.

## O termostato: um composable

```ts app/composables/useEstadia.ts
export function useEstadia(diaria: number) {
  const entrada = ref('2027-01-10')
  const saida = ref('2027-01-13')

  const noites = computed(() => contarNoites(entrada.value, saida.value))
  const total = computed(() => noites.value * diaria)

  return { entrada, saida, noites, total }
}
```

```vue app/app.vue
<script setup lang="ts">
const { entrada, saida, noites, total } = useEstadia(320)
</script>

<template>
  <form>
    <input v-model="entrada" type="date" aria-label="Entrada">
    <input v-model="saida" type="date" aria-label="Saída">
    <output>{{ noites }} noites, R$ {{ total }}</output>
  </form>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<output>.*</output>'
```

```html Resposta
<output>3 noites, R$ 960</output>
```

Mudou uma data, o total muda junto. Outra página chama `useEstadia(450)` e ganha a sua própria cópia.

## Qual pasta?

| A função… | Pasta | Nome |
| --- | --- | --- |
| Usa `ref`, `computed`, `watch` | `composables` | Começa com `use` |
| Chama `useFetch`, `useRoute`, `useState` | `composables` | Começa com `use` |
| Só transforma valores | `utils` | Um verbo, como `formatarPreco` |
| Serve também ao servidor | [`shared/utils`](/conceitos/pasta-shared-no-nuxt) | Um verbo |

Para o Nuxt, as duas pastas funcionam igual. A separação é para quem lê.

## Só o primeiro nível

```arvore
app/composables/
├── useEstadia.ts       # chega sozinho
├── index.ts            # chega sozinho
└── reservas/
    └── useVaga.ts      # não chega
```

Para um arquivo de subpasta, há duas saídas: reexportar no `index.ts`, ou incluir a pasta em `imports.dirs`:

```ts nuxt.config.ts
export default defineNuxtConfig({
  imports: { dirs: ['~/composables/**'] },
})
```

## O erro mais perigoso: estado fora da função

```ts app/composables/errado.ts
const carrinho = ref([]) // um só para o servidor inteiro

export const useCarrinho = () => carrinho
```

No navegador, funciona. No servidor, o mesmo processo atende **todos os visitantes**, e o arquivo é carregado uma vez. O carrinho de uma pessoa pode aparecer no HTML da outra. Para dividir estado entre componentes com segurança, use o [`useState`](/conceitos/usestate-no-nuxt) ou o [Pinia](/conceitos/pinia-no-nuxt).

> [!sim] Regra de bolso
>
> Todo `ref` nasce **dentro** de uma função. Se precisa ser compartilhado, é `useState`.

> [!atencao] Antes de escrever, procure
>
> O [VueUse](/conceitos/vueuse) tem centenas de composables prontos, de tamanho de tela a área de transferência. O módulo `@vueuse/nuxt` faz todos chegarem sem import.
