> [!definicao]
>
> O `v-model` se adapta ao campo. Em cada tipo, o dado tem um **formato** diferente: texto, verdadeiro ou falso, um valor escolhido ou uma lista.

> [!analogia] A ficha do hotel
>
> Na recepção você preenche o **nome** (texto), marca **com café** (sim ou não), escolhe **um** tipo de quarto (escolha única) e assinala **quantos extras quiser** (lista). A caneta é a mesma. O que muda é o jeito de anotar a resposta.

```animacao
ficha-do-hotel-vuejs
```

## Tudo num exemplo

```vue PedidoDePresente.vue
<script setup lang="ts">
import { ref } from 'vue'

const mensagem = ref('')
const embrulho = ref(false)
const extras = ref<string[]>([])
const entrega = ref('retirada')
const vaso = ref('')
</script>

<template>
  <textarea v-model="mensagem" aria-label="Mensagem"></textarea>

  <label><input v-model="embrulho" type="checkbox" /> Embrulhar</label>

  <fieldset>
    <legend>Extras</legend>
    <label><input v-model="extras" type="checkbox" value="adubo" /> Adubo</label>
    <label><input v-model="extras" type="checkbox" value="pedras" /> Pedras</label>
  </fieldset>

  <fieldset>
    <legend>Entrega</legend>
    <label><input v-model="entrega" type="radio" value="retirada" /> Retirar</label>
    <label><input v-model="entrega" type="radio" value="correio" /> Correio</label>
  </fieldset>

  <select v-model="vaso" aria-label="Vaso">
    <option value="" disabled>Escolha um vaso</option>
    <option value="barro">Barro</option>
    <option value="ceramica">Cerâmica</option>
  </select>

  <pre>{{ { mensagem, embrulho, extras, entrega, vaso } }}</pre>
</template>
```

Preenchendo tudo, o `<pre>` mostra:

```text Dados
{
  "mensagem": "Parabéns!",
  "embrulho": true,
  "extras": [
    "adubo",
    "pedras"
  ],
  "entrega": "correio",
  "vaso": "barro"
}
```

## O formato de cada um

| Campo | O dado guarda | Comece com |
| --- | --- | --- |
| `<input>` e `<textarea>` | O texto | `''` |
| Uma caixa de marcar | `true` ou `false` | `false` |
| Várias caixas | Lista com o `value` das marcadas | `[]` |
| Botões de rádio | O `value` do escolhido | O padrão, ou `''` |
| `<select>` | O `value` da opção | `''` |
| `<select multiple>` | Lista de `value` | `[]` |

O dado inicial **decide o comportamento**. Se várias caixas compartilham um dado que começa em `false` e não em `[]`, marcar uma marca todas.

## Opções vindas de uma lista

O `value` pode ser qualquer coisa, até um objeto, desde que use os [dois-pontos](/conceitos/v-bind):

```vue EscolhaDoVaso.vue
<script setup lang="ts">
import { ref } from 'vue'

interface Vaso {
  id: number
  nome: string
  preco: number
}

const vasos: Vaso[] = [
  { id: 1, nome: 'Barro', preco: 20 },
  { id: 2, nome: 'Cerâmica', preco: 45 },
]
const escolhido = ref<Vaso | null>(null)
</script>

<template>
  <select v-model="escolhido" aria-label="Vaso">
    <option :value="null" disabled>Escolha um vaso</option>
    <option v-for="vaso in vasos" :key="vaso.id" :value="vaso">{{ vaso.nome }}</option>
  </select>
  <p v-if="escolhido">R$ {{ escolhido.preco }}</p>
</template>
```

Ao escolher “Cerâmica”, `escolhido` recebe o objeto inteiro, e o preço já está à mão.

## A primeira opção vazia

Se o dado não combina com nenhuma opção, o `<select>` aparece **em branco**. Em alguns celulares, a pessoa não consegue tocar na primeira opção, porque ela parece já escolhida. A opção desligada, “Escolha um vaso”, evita isso.

## Outros valores para a caixa

Para guardar algo diferente de verdadeiro e falso, use `true-value` e `false-value`:

```vue AceiteDeOfertas.vue
<script setup lang="ts">
import { ref } from 'vue'

const ofertas = ref('nao')
</script>

<template>
  <input v-model="ofertas" type="checkbox" true-value="sim" false-value="nao" aria-label="Ofertas" />
  {{ ofertas }}
</template>
```

> [!atencao] Rádio sem name
>
> O `v-model` já faz o grupo funcionar para o Vue. Mesmo assim, dê o mesmo `name` a todos: é ele que permite andar entre as opções com as setas do teclado.
