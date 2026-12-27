> [!definicao]
>
> **`v-for`** repete um elemento **para cada item** de uma lista. A **`key`** é a identidade de cada item, para o Vue saber quem é quem quando a lista muda.

> [!analogia] O guarda-volumes
>
> Você deixa a mochila e recebe uma **ficha com número**. Se o funcionário arrumar as prateleiras, o número continua levando à sua mochila. Agora imagine que ele só dissesse “a sua é a **terceira da esquerda**”. Alguém retira a primeira, e você leva a mochila errada.

```animacao
guarda-volumes-vuejs
```

## Repetir

```vue ListaDePlantas.vue
<script setup lang="ts">
import { ref } from 'vue'

const plantas = ref([
  { id: 1, nome: 'Jiboia', preco: 35 },
  { id: 2, nome: 'Cacto', preco: 18 },
  { id: 3, nome: 'Samambaia', preco: 42 },
])
</script>

<template>
  <ul>
    <li v-for="planta in plantas" :key="planta.id">
      {{ planta.nome }}: R$ {{ planta.preco }}
    </li>
  </ul>
</template>
```

```html Resultado
<ul>
  <li>Jiboia: R$ 35</li>
  <li>Cacto: R$ 18</li>
  <li>Samambaia: R$ 42</li>
</ul>
```

Lê-se: “para cada `planta` em `plantas`, um `<li>`”. Se a lista ganhar um item, aparece mais uma linha.

## Com posição, objeto e número

```vue OutrosLacos.vue
<script setup lang="ts">
const tarefas = ['Regar', 'Podar']
const ficha = { nome: 'Jiboia', luz: 'indireta' }
</script>

<template>
  <p v-for="(tarefa, posicao) in tarefas" :key="tarefa">{{ posicao + 1 }}. {{ tarefa }}</p>
  <p v-for="(valor, campo) in ficha" :key="campo">{{ campo }} = {{ valor }}</p>
  <span v-for="n in 3" :key="n">★</span>
</template>
```

```html Laços
<p>1. Regar</p>
<p>2. Podar</p>
<p>nome = Jiboia</p>
<p>luz = indireta</p>
<span>★</span>
<span>★</span>
<span>★</span>
```

A posição começa em **0**. Já `n in 3` conta a partir do **1**.

## Para que serve a key

Quando a lista muda, o Vue tenta **reaproveitar** os elementos que já estão na página. A `key` conta a ele qual elemento pertence a qual item.

Veja o estrago com a posição no lugar da identidade. Cada linha tem um campo de anotação:

```vue ListaComAnotacao.vue
<script setup lang="ts">
import { ref } from 'vue'

const plantas = ref(['Jiboia', 'Cacto', 'Samambaia'])
</script>

<template>
  <div v-for="(planta, i) in plantas" :key="i">
    {{ planta }} <input placeholder="anotação" />
  </div>
  <button @click="plantas.shift()">Remover a primeira</button>
</template>
```

Você escreve “perto da janela” na linha da **Jiboia** e remove a Jiboia. A anotação aparece ao lado do **Cacto**: para o Vue, a “linha 0” continua existindo, só mudou de nome. Com `:key="planta"`, a linha certa sairia, com a anotação junto.

| Boa key | Má key |
| --- | --- |
| `planta.id`, vindo do banco | O índice do laço, se a lista muda de ordem ou perde itens |
| Um texto que não se repete | `Math.random()`: tudo é recriado a cada mudança |

## Filtrar e ordenar

Prepare a lista **fora** do template, com [computed](/conceitos/computed-no-vue):

```vue PlantasBaratas.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const plantas = ref([
  { id: 1, nome: 'Jiboia', preco: 35 },
  { id: 2, nome: 'Cacto', preco: 18 },
])

const baratas = computed(() => plantas.value.filter((p) => p.preco < 30))
</script>

<template>
  <p v-for="planta in baratas" :key="planta.id">{{ planta.nome }}</p>
  <p v-if="baratas.length === 0">Nenhuma planta nessa faixa.</p>
</template>
```

Não esqueça o caso da **lista vazia**. Uma tela em branco parece defeito.

## Em componentes

Cada volta recebe seu dado por [props](/conceitos/props-no-vue): `<CartaoPlanta v-for="p in plantas" :key="p.id" :planta="p" />`.

> [!atencao] sort e reverse mexem no original
>
> Num computed, `plantas.value.sort(…)` altera a lista verdadeira. Copie antes: `[...plantas.value].sort(…)`.
