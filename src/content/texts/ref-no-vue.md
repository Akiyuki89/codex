> [!definicao]
>
> **`ref`** cria um **valor reativo**: uma caixa com uma única propriedade, **`.value`**, onde o dado mora. Quem abre a caixa para ler fica anotado, e quem troca o conteúdo dispara o aviso.

> [!analogia] O aquário
>
> O peixe não fica solto na mesa: ele vive **dentro** do aquário. Para trocar a água ou pôr outro peixe, você passa pela **tampa**. O `.value` é a tampa. Como tudo passa por ela, dá para saber quando algo mudou lá dentro.

```animacao
tampa-do-aquario-vuejs
```

## Criar, ler e mudar

```ts aquario.ts
import { ref } from 'vue'

const quantidade = ref(3)

console.log(quantidade.value)
quantidade.value = 5
quantidade.value++
console.log(quantidade.value)
```

```text Saída
3
6
```

A variável é `const` porque a **caixa** nunca é trocada. O que muda é o conteúdo.

## No template, sem .value

```vue CaixaDeVasos.vue
<script setup lang="ts">
import { ref } from 'vue'

const vasos = ref(2)
</script>

<template>
  <p>{{ vasos }} vasos</p>
  <button @click="vasos++">Mais um</button>
</template>
```

O Vue abre a caixa por você. Escrever `vasos.value` no template daria erro, porque ali `vasos` já é o número.

## O tipo

O TypeScript adivinha pelo valor inicial. `ref(0)` é número, `ref('')` é texto. Quando o começo não conta a história toda, diga:

```ts tipos.ts
import { ref } from 'vue'

interface Planta {
  id: number
  nome: string
}

const lista = ref<Planta[]>([])
const escolhida = ref<Planta | null>(null)

lista.value.push({ id: 1, nome: 'Jiboia' })
escolhida.value = lista.value[0] ?? null
console.log(escolhida.value?.nome)
```

```text Tipos
Jiboia
```

Sem o `<Planta[]>`, a lista vazia não diria o que vai guardar.

## Listas e objetos

O `ref` vigia **por dentro** também. As duas formas funcionam:

```ts dentro.ts
import { ref } from 'vue'

const planta = ref({ nome: 'Cacto', regas: 0 })
const nomes = ref(['Cacto'])

planta.value.regas++
nomes.value.push('Jiboia')

planta.value = { nome: 'Samambaia', regas: 10 }
nomes.value = nomes.value.filter((n) => n !== 'Cacto')

console.log(planta.value.regas, nomes.value.length)
```

```text Dentro
10 1
```

Mudar uma parte ou trocar tudo: a tela percebe nos dois casos.

## O erro mais comum: esquecer o .value

```ts esquecido.ts
import { ref } from 'vue'

const aberto = ref(false)

if (aberto) {
  console.log('A caixa existe, então isto sempre roda')
}
if (aberto.value) {
  console.log('Isto não roda: o conteúdo é false')
}
```

```text Esquecido
A caixa existe, então isto sempre roda
```

O primeiro `if` pergunta se a **caixa** existe. Existe sempre. O TypeScript costuma avisar em contas, como `quantidade + 1`, mas não reclama aqui.

## A cópia não avisa

`const n = quantidade.value` tira uma **fotografia** do número. Se o `ref` mudar depois, `n` fica com o valor antigo. Passe a caixa inteira quando quiser manter a ligação.

> [!atencao] Ref dentro de objeto no template
>
> O Vue abre sozinho só os refs do **nível de cima**. Se você tem `const planta = { regas: ref(1) }`, a expressão `{{ planta.regas + 1 }}` não soma: mostra `[object Object]1`. Separe antes: `const { regas } = planta`.
