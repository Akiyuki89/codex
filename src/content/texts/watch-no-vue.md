> [!definicao]
>
> **`watch`** observa um dado reativo e **executa uma função** quando ele muda. Serve para efeitos: salvar, buscar no servidor, mostrar um aviso.

> [!analogia] O vigia da noite
>
> O vigia não muda nada no prédio. Ele olha **uma porta específica**. Quando ela abre, ele sabe como estava antes, vê como está agora e **toma uma providência**: liga, anota, tranca. Enquanto a porta não mexe, ele não faz nada.

```animacao
vigia-da-porta-vuejs
```

## O básico

```ts preco.ts
import { ref, watch } from 'vue'

const preco = ref(35)

watch(
  preco,
  (novo, antigo) => {
    console.log(`De ${antigo} para ${novo}`)
  },
  { flush: 'sync' },
)

preco.value = 30
preco.value = 30
preco.value = 28
```

```text Saída
De 35 para 30
De 30 para 28
```

O valor repetido não contou como mudança. O `flush: 'sync'` está aqui só para o exemplo responder na hora. No dia a dia, deixe sem: o Vue junta as mudanças e chama uma vez só.

## Um caso real: guardar o rascunho

```vue RascunhoDeRecado.vue
<script setup lang="ts">
import { ref, watch } from 'vue'

const recado = ref(localStorage.getItem('recado') ?? '')

watch(recado, (texto) => {
  localStorage.setItem('recado', texto)
})
</script>

<template>
  <textarea v-model="recado" aria-label="Recado para o entregador"></textarea>
</template>
```

A pessoa fecha a aba sem querer, volta, e o texto está lá.

## O que dá para observar

| Você quer observar | Escreva |
| --- | --- |
| Um ref ou computed | `watch(preco, …)` |
| **Uma propriedade** | `watch(() => ficha.nome, …)` |
| Vários | `watch([nome, preco], ([n, p]) => …)` |
| Um objeto inteiro, por dentro | `watch(ficha, …, { deep: true })` |

> [!nao] Passar o valor em vez da fonte
>
> `watch(ficha.nome, …)` entrega ao Vue o **texto** “Jiboia”, que nunca muda, e ele reclama no console. Use a função: `() => ficha.nome`.

## Objetos por dentro

Observar um `ref` de objeto só percebe a **troca** do objeto. Para notar mudanças internas, peça `deep`:

```ts fundo.ts
import { ref, watch } from 'vue'

const ficha = ref({ nome: 'Jiboia', regas: 0 })

watch(ficha, () => console.log('raso'), { flush: 'sync' })
watch(ficha, () => console.log('fundo'), { deep: true, flush: 'sync' })

ficha.value.regas++
```

```text Fundo
fundo
```

O `deep` percorre o objeto todo, e num objeto grande isso custa. Prefira observar só o campo que interessa. Também dá para limitar os níveis: `deep: 1`.

## As opções

| Opção | Faz |
| --- | --- |
| `immediate: true` | Roda já na criação, e depois a cada mudança |
| `once: true` | Roda uma vez e se despede |
| `deep: true` | Olha por dentro do objeto |
| `flush: 'post'` | Espera a tela atualizar antes de rodar |

## Cancelar o que ficou velho

A pessoa digita “ca”, depois “cacto”. Duas buscas saem, e a primeira pode chegar **por último**. Cancele a anterior com `onWatcherCleanup`:

```ts busca.ts
import { onWatcherCleanup, ref, watch } from 'vue'

export const termo = ref('')
export const plantas = ref<string[]>([])

watch(termo, async (texto) => {
  const controle = new AbortController()
  onWatcherCleanup(() => controle.abort())

  try {
    const resposta = await fetch(`/api/plantas?busca=${encodeURIComponent(texto)}`, {
      signal: controle.signal,
    })
    plantas.value = await resposta.json()
  } catch (erro) {
    if (!controle.signal.aborted) throw erro
  }
})
```

A limpeza roda **antes** da próxima execução e quando o componente some. Chame-a antes do primeiro `await`: depois dele, o Vue já não sabe a quem ela pertence.

## Parar antes da hora

O `watch` devolve um controle: `const vigia = watch(…)`. Com ele você chama `vigia.pause()`, `vigia.resume()` ou `vigia.stop()`. Dentro de um componente, ele para sozinho quando o componente sai da tela.

> [!atencao] Se o resultado é um valor, não é watch
>
> Observar `itens` para atualizar `total` pede [computed](/conceitos/computed-no-vue): menos código e nenhum instante com o total errado.
