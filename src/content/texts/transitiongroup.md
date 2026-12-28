> [!definicao]
>
> **`<TransitionGroup>`** anima os itens de uma **lista**: quem **entra**, quem **sai** e quem **muda de lugar** porque outro entrou ou saiu.

> [!analogia] A fila do cinema
>
> Alguém desiste e sai da fila. Os de trás **dão um passo à frente**, sem se teletransportar. Se um amigo entra no meio, os outros **abrem espaço**. É esse passo que ajuda você a entender o que mudou.

```animacao
passo-na-fila-vuejs
```

## A lista que se move

```vue FilaDeRegas.vue
<script setup lang="ts">
import { ref } from 'vue'

const plantas = ref([
  { id: 1, nome: 'Jiboia' },
  { id: 2, nome: 'Cacto' },
  { id: 3, nome: 'Samambaia' },
])
let proximoId = 4

function adicionar() {
  plantas.value.unshift({ id: proximoId, nome: `Muda ${proximoId}` })
  proximoId++
}

function remover(id: number) {
  plantas.value = plantas.value.filter((p) => p.id !== id)
}
</script>

<template>
  <button @click="adicionar">Nova muda</button>

  <TransitionGroup name="fila" tag="ul">
    <li v-for="planta in plantas" :key="planta.id">
      {{ planta.nome }}
      <button @click="remover(planta.id)">Regada</button>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.fila-enter-active,
.fila-leave-active,
.fila-move {
  transition: all 0.3s ease;
}

.fila-enter-from,
.fila-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

.fila-leave-active {
  position: absolute;
}
</style>
```

## O que há de novo em relação ao Transition

| | [Transition](/conceitos/transition-no-vue) | TransitionGroup |
| --- | --- | --- |
| Quantos | Um | Vários |
| `key` | Só em trocas | **Obrigatória** em cada item |
| Elemento em volta | Nenhum | Nenhum, ou o que você pedir em `tag` |
| `mode` | Sim | Não |
| Classe extra | | `fila-move`, para quem se desloca |

- **`.fila-move`** é aplicada aos vizinhos que mudaram de posição. É ela que faz o “passo à frente”.
- **`position: absolute`** em quem sai tira o item do caminho **já no começo**. Sem isso, os outros só andam quando ele termina de sumir, e a lista dá um pulo.

## A key é a alma da coisa

Com `:key="indice"`, a posição 0 continua sendo “o mesmo” item depois da remoção. O Vue não percebe quem saiu, e o **último** da lista é que se despede. Use o `id`, como explica o artigo do [v-for](/conceitos/v-for-e-key).

## Reordenar

Não há nada a mais para fazer: se a lista vem de um [computed](/conceitos/computed-no-vue) ordenado e a ordem muda, cada item desliza até o novo lugar. O Vue mede a posição **antes** e **depois**, põe o item na antiga e solta. Essa técnica se chama FLIP.

## Quando parar

> [!sim] Listas curtas
>
> Tarefas, carrinho, avisos no canto da tela.

> [!nao] Centenas de itens
>
> Medir e animar cada um trava a página. Anime só quem entrou, ou nada.

> [!atencao] Elementos em linha não deslizam
>
> O deslocamento usa `transform`, que não funciona em elementos `display: inline`. Num `<span>`, use `inline-block`. Em itens dentro de flex ou grid, funciona normalmente.
