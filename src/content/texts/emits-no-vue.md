> [!definicao]
>
> **Emitir** é o filho **avisar o pai** que algo aconteceu. Ele declara os avisos com `defineEmits` e os envia com `emit`. O pai escuta com o arroba.

> [!analogia] O caixa e a gerente
>
> O caixa não muda preços. Quando o cliente pede desconto, ele **aperta a campainha** e diz: “desconto na jiboia”. A gerente ouve e resolve. O caixa nem precisa saber como ela decide, e na loja ao lado outra gerente pode decidir diferente.

```animacao
caixa-chama-gerente-vuejs
```

## O caminho completo

O filho avisa:

```vue CartaoPlanta.vue
<script setup lang="ts">
const { id, nome } = defineProps<{ id: number; nome: string }>()

const emit = defineEmits<{
  comprar: [id: number]
  fechar: []
}>()
</script>

<template>
  <article>
    <h2>{{ nome }}</h2>
    <button @click="emit('comprar', id)">Comprar</button>
    <button @click="emit('fechar')">Fechar</button>
  </article>
</template>
```

O pai escuta e age:

```vue PaginaDaLoja.vue
<script setup lang="ts">
import { ref } from 'vue'
import CartaoPlanta from './CartaoPlanta.vue'

const carrinho = ref<number[]>([])
const aberto = ref(true)

function adicionar(id: number) {
  carrinho.value.push(id)
}
</script>

<template>
  <CartaoPlanta
    v-if="aberto"
    :id="7"
    nome="Jiboia"
    @comprar="adicionar"
    @fechar="aberto = false"
  />
  <p>No carrinho: {{ carrinho.length }}</p>
</template>
```

- **`comprar: [id: number]`** diz o nome do aviso e o que vai junto: um número.
- **`fechar: []`** é um aviso sem dados.
- **`@comprar="adicionar"`** passa o `id` direto para a função.

## Dados descem, avisos sobem

**Uma volta completa**

```fluxo
O pai passa id e nome por props
A pessoa clica no filho
O filho emite comprar com o id
O pai muda o carrinho
A tela do pai se redesenha
```

Com essa regra, só existe **um lugar** onde o carrinho muda. Quando algo der errado, você sabe onde olhar.

## O nome do aviso

Diga **o que aconteceu**, não o que o pai deve fazer: `comprar`, `fechar`, `selecionar`. Nomes como `adicionarAoCarrinho` prendem o cartão a uma única tela.

No script, escreva em *camelCase*: `emit('itemEscolhido')`. No template do pai, valem `@item-escolhido` e `@itemEscolhido`.

## Não sobe sozinho

Um clique comum [borbulha](/conceitos/propagacao-de-eventos) até o topo da página. Um evento de componente **não**: só o pai direto escuta. Se o avô precisa saber, o pai repassa. Com muitos andares, há saídas melhores: [provide e inject](/conceitos/provide-e-inject) ou uma [store](/conceitos/pinia).

## Perguntar em vez de avisar

O `emit` não devolve resposta. Se o filho precisa **esperar** algo do pai, como salvar antes de fechar, receba uma função por prop:

```vue BotaoSalvar.vue
<script setup lang="ts">
import { ref } from 'vue'

const { aoSalvar } = defineProps<{ aoSalvar: () => Promise<void> }>()
const salvando = ref(false)

async function salvar() {
  salvando.value = true
  try {
    await aoSalvar()
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <button :disabled="salvando" @click="salvar">{{ salvando ? 'Salvando…' : 'Salvar' }}</button>
</template>
```

> [!nao] emit para tudo
>
> Se o filho recebe um valor e devolve o mesmo valor alterado, o par prop e evento já tem atalho: [defineModel](/conceitos/definemodel).

> [!atencao] Declare sempre
>
> Um evento não declarado é tratado como atributo e vai parar no elemento de fora do filho. Se ele se chamar `click`, um clique pode disparar **duas vezes**: a do navegador e a sua.
