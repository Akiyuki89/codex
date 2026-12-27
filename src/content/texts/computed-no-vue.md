> [!definicao]
>
> **`computed`** cria um **valor derivado**: uma conta feita sobre dados reativos. Ela se refaz sozinha quando uma das entradas muda, e **guarda o resultado** enquanto nada mudar.

> [!analogia] O placar do jogo
>
> O placar mostra 3 a 1 e ninguém recalcula a cada pessoa que olha. Ele só muda **quando sai um gol**. Mil torcedores olhando não dão trabalho. O `computed` é o placar: o resultado fica exposto, e a conta só roda quando há novidade.

```animacao
placar-do-jogo-vuejs
```

## O total do carrinho

```vue TotalDoCarrinho.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const itens = ref([
  { id: 1, nome: 'Jiboia', preco: 35, quantidade: 2 },
  { id: 2, nome: 'Vaso', preco: 20, quantidade: 1 },
])

const total = computed(() =>
  itens.value.reduce((soma, item) => soma + item.preco * item.quantidade, 0),
)
const freteGratis = computed(() => total.value >= 100)
</script>

<template>
  <button v-for="item in itens" :key="item.id" @click="item.quantidade++">
    {{ item.nome }} × {{ item.quantidade }}
  </button>
  <p>Total: R$ {{ total }}</p>
  <p v-if="freteGratis">Frete grátis!</p>
</template>
```

O total começa em **90**. Mais um vaso, e vira **110**, com o aviso do frete. Você não chamou nada: `total` acompanha `itens`, e `freteGratis` acompanha `total`.

No script, um computed se lê com `.value`, igual ao [ref](/conceitos/ref-no-vue).

## Por que não uma função?

`{{ calcularTotal() }}` mostraria o mesmo número. A diferença é **quantas vezes** a conta roda:

```ts contagem.ts
import { computed, ref } from 'vue'

const preco = ref(10)
let contas = 0

const dobro = computed(() => {
  contas++
  return preco.value * 2
})

console.log(dobro.value, dobro.value, dobro.value, 'contas:', contas)
preco.value = 15
console.log(dobro.value, 'contas:', contas)
```

```text Contagem
20 20 20 contas: 1
30 contas: 2
```

Três leituras, **uma** conta. Uma função no template rodaria a cada redesenho, mesmo que o motivo fosse outro.

## computed ou watch?

| Você quer | Use |
| --- | --- |
| **Um valor** que depende de outros | `computed` |
| **Uma ação** quando algo muda: salvar, buscar, avisar | [watch](/conceitos/watch-no-vue) |

O exagero mais comum é criar um `ref` e um `watch` só para mantê-lo atualizado. Isso é um computed escrito do jeito comprido.

## Só calcule

> [!nao] Efeitos dentro do computed
>
> Buscar dados, mudar outro ref ou mexer na página dentro de um computed gera defeitos difíceis de achar: você não controla **quando** ele roda.

Cuidado com `sort` e `reverse`, que alteram a lista original. Copie a lista antes, com os três pontinhos:

```ts ordenar.ts
import { computed, ref } from 'vue'

const nomes = ref(['Samambaia', 'Cacto', 'Jiboia'])
const emOrdem = computed(() => [...nomes.value].sort((a, b) => a.localeCompare(b, 'pt-BR')))

console.log(emOrdem.value.join(', '))
console.log(nomes.value.join(', '))
```

```text Ordenar
Cacto, Jiboia, Samambaia
Samambaia, Cacto, Jiboia
```

## Escrever num computed

Por padrão ele é só de leitura. Com `get` e `set`, você diz o que fazer quando alguém escreve:

```ts nome-completo.ts
import { computed, ref } from 'vue'

const nome = ref('Ana')
const sobrenome = ref('Lima')

const completo = computed({
  get: () => `${nome.value} ${sobrenome.value}`,
  set: (valor) => {
    const [n = '', s = ''] = valor.split(' ')
    nome.value = n
    sobrenome.value = s
  },
})

completo.value = 'Bia Souza'
console.log(nome.value, '|', sobrenome.value)
```

```text Escrever
Bia | Souza
```

É útil para ligar um campo com [v-model](/conceitos/v-model) a um dado que mora em outro lugar.

> [!atencao] Ele é preguiçoso
>
> Um computed que ninguém lê **não roda**. Se você pôs um `console.log` nele e nada apareceu, talvez ninguém esteja usando o resultado.
