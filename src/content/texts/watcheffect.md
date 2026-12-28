> [!definicao]
>
> **`watchEffect`** executa uma função **na hora**, anota todos os dados reativos que ela leu e a executa de novo quando **qualquer um deles** mudar.

> [!analogia] A sopa da avó
>
> A avó prova a sopa, e o que ela **prova** é o que ela controla: sal, água, fogo. Ninguém lhe deu uma lista. Mudou o sal, ela prova de novo. A salsinha que ela nunca pôs na boca pode mudar à vontade, que ela nem percebe.

```animacao
sopa-da-avo-vuejs
```

## Comparando

Com [watch](/conceitos/watch-no-vue), você faz a lista. Com `watchEffect`, a lista sai do próprio código:

```ts titulo.ts
import { ref, watch, watchEffect } from 'vue'

const loja = ref('Verdejar')
const avisos = ref(2)

watch(
  [loja, avisos],
  ([l, a]) => {
    document.title = `(${a}) ${l}`
  },
  { immediate: true },
)

watchEffect(() => {
  document.title = `(${avisos.value}) ${loja.value}`
})
```

Os dois fazem o mesmo: escrevem o título da aba agora e a cada mudança de `loja` ou `avisos`.

## Ele só anota o que leu

As dependências são refeitas a cada execução. O que ficou num caminho não percorrido **não conta**:

```ts caminhos.ts
import { ref, watchEffect } from 'vue'

const detalhes = ref(false)
const preco = ref(35)

watchEffect(
  () => {
    if (detalhes.value) {
      console.log('preço:', preco.value)
    } else {
      console.log('resumo')
    }
  },
  { flush: 'sync' },
)

preco.value = 40
detalhes.value = true
preco.value = 45
```

```text Saída
resumo
preço: 40
preço: 45
```

A mudança para 40 não chamou nada, porque o `preco` ainda não tinha sido lido. Depois que `detalhes` ligou, ele entrou na lista.

## A armadilha do await

Só vale o que foi lido **antes** do primeiro `await`:

```ts espera.ts
import { ref, watchEffect } from 'vue'

export const id = ref(1)
export const idioma = ref('pt')
export const chamadas: string[] = []

watchEffect(async () => {
  const atual = id.value
  await Promise.resolve()
  chamadas.push(`${atual}-${idioma.value}`)
})
```

Mudar o `id` roda de novo. Mudar o `idioma` **não**, porque ele foi lido depois da espera. A saída é ler tudo no começo, em variáveis.

## Qual usar

| | `watch` | `watchEffect` |
| --- | --- | --- |
| Roda na criação | Só com `immediate` | Sempre |
| Dependências | Você lista | Ele descobre |
| Valor antigo | Recebe | Não recebe |
| Bom para | Reagir a **um** dado certo | Efeito curto que usa vários dados |

> [!sim] watchEffect
>
> Sincronizar algo de fora com o estado: o título da aba, um gráfico, um mapa.

> [!nao] watchEffect comprido
>
> Com 40 linhas, ninguém sabe mais o que o faz disparar. Use `watch` e deixe a lista à vista.

## Limpeza

A mesma do watch: `onWatcherCleanup(() => …)`, chamada antes de qualquer `await`.

> [!atencao] Não escreva no que você lê
>
> Um efeito que lê `total` e altera `total` se chama de novo. O Vue o impede de se repetir por causa da própria escrita, mas dois efeitos que alteram um ao outro giram até o Vue interromper com o aviso *Maximum recursive updates exceeded*.
