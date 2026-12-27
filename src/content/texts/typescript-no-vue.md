> [!definicao]
>
> Com **`lang="ts"`**, o componente usa **TypeScript** no script e **no template**. Os erros de nome, de tipo e de prop esquecida aparecem **enquanto você digita**.

> [!analogia] O bilhete com gabarito
>
> Você monta uma caixa de brinquedo de encaixar, e cada buraco tem um **formato**. O cubo não entra no buraco redondo, e você descobre **na hora**, não quando a criança reclama. Os tipos são os formatos dos buracos.

```animacao
encaixe-dos-blocos-vuejs
```

## O que vem de graça

```vue ContaTipada.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const quantidade = ref(2)
const nomes = ref(['Jiboia', 'Cacto'])

const total = computed(() => quantidade.value * 35)
const maiusculas = computed(() => nomes.value.map((n) => n.toUpperCase()))
</script>

<template>
  <p>{{ total.toFixed(2) }} | {{ maiusculas.join(', ') }}</p>
</template>
```

Nenhum tipo foi escrito, e o editor sabe tudo: `quantidade` é um ref de número, `total` é um número, `maiusculas` é uma lista de textos.

> [!nao] Anotar o óbvio
>
> `const quantidade: Ref<number> = ref<number>(2)` diz três vezes a mesma coisa.

## Onde você precisa ajudar

O valor inicial nem sempre conta a história:

```ts ajudar.ts
import { ref, shallowRef } from 'vue'

interface Planta {
  id: number
  nome: string
  luz: 'sol' | 'sombra'
}

export const lista = ref<Planta[]>([])
export const escolhida = ref<Planta | null>(null)
export const luz = ref<Planta['luz']>('sol')
export const catalogo = shallowRef<Map<number, Planta>>(new Map())
```

| Caso | Sem o tipo, ele pensaria |
| --- | --- |
| Lista vazia | Lista que não guarda nada |
| Começa em `null` | Sempre `null` |
| Um entre alguns textos | Qualquer texto |

## Ele cobra o caso vazio

```vue PlantaEscolhida.vue
<script setup lang="ts">
import { ref } from 'vue'

interface Planta {
  id: number
  nome: string
}

const escolhida = ref<Planta | null>(null)
</script>

<template>
  <h2>{{ escolhida.nome }}</h2>
</template>
```

O `vue-tsc` recusa, e com razão, porque a tela quebraria na abertura:

```text Conferência
src/PlantaEscolhida.vue(13,10): error TS18047: 'escolhida.value' is possibly 'null'.
```

O conserto diz o que mostrar enquanto não há planta: `<h2 v-if="escolhida">{{ escolhida.nome }}</h2>`. Dentro do `v-if`, o tipo já exclui o `null`.

## Quem confere

| Ferramenta | Confere tipos? |
| --- | --- |
| `npm run dev` | **Não**. Só remove os tipos, para ser rápido |
| Editor com a extensão oficial | Sim, no arquivo aberto |
| `npm run type-check` | Sim, no projeto inteiro |
| `npm run build` | Sim, antes de empacotar |

Os tipos **somem** no navegador. Eles não protegem de um servidor que mandou um dado diferente. Nas fronteiras, confira de verdade, com um [esquema](/conceitos/validacao-de-formularios-no-vue).

## Dados que vêm da API

`resposta.json()` devolve `any`, o tipo que aceita tudo e desliga a conferência. Diga o tipo no retorno da função, num lugar só:

```ts api.ts
export interface Planta {
  id: number
  nome: string
}

export async function buscarPlantas(): Promise<Planta[]> {
  const resposta = await fetch('/api/plantas')
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
  return resposta.json()
}
```

## Num projeto que já existe

Dá para migrar aos poucos: um componente com `lang="ts"` convive com outro sem. Comece pelos arquivos de API e pelos mais usados. A base da linguagem está na [trilha de TypeScript](/tecnologias/typescript).

> [!atencao] Qual versão do TypeScript
>
> Use a que o create-vue escolheu para o seu projeto. O `vue-tsc` depende de detalhes internos do compilador, e uma versão grande recém-lançada pode ainda não funcionar com ele.
