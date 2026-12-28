> [!definicao]
>
> **`<Suspense>`** espera **todos os filhos assíncronos** ficarem prontos e, enquanto isso, mostra um conteúdo de espera. É ele que permite usar `await` direto no `<script setup>`.

> [!analogia] A cortina antes da estreia
>
> Se cada parte do cenário aparecesse assim que ficasse pronta, o público veria a peça ser **montada**: agora a árvore, agora a janela. Por isso a cortina fica fechada até **tudo** estar no lugar. E então abre de uma vez.

```animacao
cortina-da-estreia-vuejs
```

## Um componente que espera

```vue FichaTecnica.vue
<script setup lang="ts">
import { buscarPlanta } from './api'

const { id } = defineProps<{ id: number }>()

const planta = await buscarPlanta(id)
</script>

<template>
  <h2>{{ planta.nome }}</h2>
</template>
```

```ts api.ts
export interface Planta {
  id: number
  nome: string
}

export async function buscarPlanta(id: number): Promise<Planta> {
  const resposta = await fetch(`/api/plantas/${id}`)
  if (!resposta.ok) throw new Error('Planta não encontrada')
  return resposta.json()
}
```

O `await` solto torna o componente **assíncrono**. Sem um `<Suspense>` acima dele, ele não aparece, e o Vue avisa no console.

## Quem segura a cortina

```vue DuasFichas.vue
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import FichaTecnica from './FichaTecnica.vue'

const erro = ref('')

onErrorCaptured((e) => {
  erro.value = e instanceof Error ? e.message : 'Algo deu errado'
  return false
})
</script>

<template>
  <p v-if="erro" role="alert">{{ erro }}</p>
  <Suspense v-else>
    <div>
      <FichaTecnica :id="1" />
      <FichaTecnica :id="2" />
    </div>
    <template #fallback>
      <p role="status">Carregando as fichas…</p>
    </template>
  </Suspense>
</template>
```

- As duas buscas começam **juntas**.
- Enquanto faltar uma, aparece o `#fallback`.
- Quando as duas chegam, a tela abre inteira.
- Se uma falha, o [`onErrorCaptured`](/conceitos/erros-no-vue) pega o erro. O `<Suspense>` sozinho **não** trata falhas.

## Cuidado com os awaits em fila

> [!nao] Um depois do outro
>
> `const a = await buscarA()` e na linha seguinte `const b = await buscarB()`: a segunda só parte quando a primeira chega.

> [!sim] Juntos
>
> `const [a, b] = await Promise.all([buscarA(), buscarB()])`. Veja [promises](/conceitos/promises-e-async-await).

## Ele só espera a primeira vez

Depois de aberta, a cortina não fecha quando uma **prop** muda. No exemplo, trocar o `id` não refaz a busca, porque o `<script setup>` [roda uma vez só](/conceitos/script-setup). Dê uma `:key="id"` ao componente, para nascer outro, ou busque com [watch](/conceitos/buscar-dados-no-vue).

## Usar ou não usar

O recurso existe desde o Vue 3.0, mas a documentação o mantém como **experimental**: a forma de uso ainda pode mudar.

| Situação | Caminho |
| --- | --- |
| Projeto comum com Vite | Estados de espera explícitos, com `ref` ou [TanStack Query](/conceitos/tanstack-query-no-vue) |
| Vários blocos que devem aparecer juntos | Suspense |
| [Nuxt](/tecnologias/nuxtjs) | Já o usa por baixo, para você |

> [!atencao] Hooks antes do await
>
> Dentro do `<script setup>`, o compilador guarda o componente atual e o devolve depois de cada `await`, então `onMounted` e `watch` continuam funcionando. Isso **não** vale dentro de um composable assíncrono: ali, registre tudo antes do primeiro `await`.
