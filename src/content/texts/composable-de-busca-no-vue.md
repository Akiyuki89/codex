> [!definicao]
>
> Um **composable de busca** guarda num lugar só o que toda busca repete: **dados, erro, espera, refazer e cancelar**. O componente diz apenas **o que** quer.

> [!analogia] A máquina de lavar
>
> Lavar à mão tem etapas: molhar, esfregar, enxaguar, torcer. Você pode repetir tudo a cada camiseta. Ou pôr na **máquina**, que faz a sequência sempre igual e apita no fim. Você só escolhe **a roupa**.

```animacao
ciclo-da-maquina-vuejs
```

## A máquina

```ts useBusca.ts
import { onWatcherCleanup, ref, shallowRef, watchEffect } from 'vue'

export function useBusca<T>(buscar: (sinal: AbortSignal) => Promise<T>) {
  const dados = shallowRef<T | null>(null)
  const erro = ref<Error | null>(null)
  const carregando = ref(false)
  const tentativa = ref(0)

  watchEffect(async () => {
    void tentativa.value
    const controle = new AbortController()
    onWatcherCleanup(() => controle.abort())

    const pedido = buscar(controle.signal)
    carregando.value = true
    erro.value = null

    try {
      const resposta = await pedido
      if (!controle.signal.aborted) dados.value = resposta
    } catch (e) {
      if (controle.signal.aborted) return
      erro.value = e instanceof Error ? e : new Error(String(e))
    } finally {
      if (!controle.signal.aborted) carregando.value = false
    }
  })

  function refazer() {
    tentativa.value++
  }

  return { dados, erro, carregando, refazer }
}
```

O que cada parte faz:

- **`watchEffect`** roda na hora e anota o que `buscar` ler **antes do primeiro `await`**. Mudou algo dali, ele refaz.
- **`tentativa`** existe só para ser lida: somar um nela provoca uma nova busca.
- **`onWatcherCleanup`** [cancela](/conceitos/watch-no-vue) a busca que ficou velha.
- **`shallowRef`** evita [vigiar por dentro](/conceitos/reatividade-rasa-no-vue) uma lista que só é trocada por inteiro.

## A roupa

```ts api.ts
export interface Planta {
  id: number
  nome: string
}

export async function buscarPlanta(id: number, sinal: AbortSignal): Promise<Planta> {
  const resposta = await fetch(`/api/plantas/${id}`, { signal: sinal })
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
  return resposta.json()
}
```

```vue DetalheComBusca.vue
<script setup lang="ts">
import { buscarPlanta } from './api'
import { useBusca } from './useBusca'

const { id } = defineProps<{ id: number }>()

const { dados: planta, erro, carregando, refazer } = useBusca((sinal) => buscarPlanta(id, sinal))
</script>

<template>
  <p v-if="carregando" role="status">Carregando…</p>
  <p v-else-if="erro" role="alert">
    {{ erro.message }}
    <button @click="refazer">Tentar de novo</button>
  </p>
  <h2 v-else-if="planta">{{ planta.nome }}</h2>
</template>
```

Quando a prop `id` muda, a busca é refeita sozinha: a função leu `id`, e o `watchEffect` percebeu.

## Por que receber uma função

> [!nao] useBusca(endereco)
>
> Prende tudo a um GET com JSON. Na primeira exceção, chegam as opções: `metodo`, `corpo`, `cabecalhos`…

> [!sim] useBusca(funcao)
>
> Serve para `fetch`, para um cliente gerado, para duas chamadas juntas. E os tipos vêm da própria função.

## O que esta máquina não faz

| Necessidade | Aqui | [TanStack Query](/conceitos/tanstack-query-no-vue) |
| --- | --- | --- |
| Duas telas com o mesmo dado | Duas buscas | Uma |
| Voltar para a lista já vista | Espera de novo | Mostra na hora e atualiza |
| Tentar de novo sozinho | Não | Sim |
| Avisar a lista depois de salvar | À mão | Por chave |

Para um painel com três telas, o composable basta. Quando você se pegar acrescentando cache, é hora de trocar.

> [!atencao] Leia as entradas primeiro
>
> Se `buscar` fizer um `await` antes de ler `id`, a dependência **não é anotada**, e a mudança passa batida. Deixe a leitura na primeira linha, como em `buscarPlanta(id, sinal)`.
