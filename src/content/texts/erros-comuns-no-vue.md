> [!definicao]
>
> Quase todos os erros de quem começa caem em **quatro famílias**: a reatividade se perdeu, o dado foi mudado no lugar errado, o momento foi cedo demais ou algo ficou ligado depois de sair.

> [!analogia] A caça ao vazamento
>
> Um encanador experiente não quebra a parede inteira. Ele pergunta: “a água é quente ou fria? Sempre ou só no banho?”. O **sintoma** já aponta o cano. Aprenda os sintomas e você vai direto ao lugar.

```animacao
cano-certo-vuejs
```

## Mudei e a tela não mudou

```ts tresPerdas.ts
import { reactive, ref, toRefs } from 'vue'

const planta = reactive({ nome: 'Jiboia', preco: 35 })

const { preco } = planta
const { preco: vivo } = toRefs(planta)

let vasos = 1
const vasosVivos = ref(1)

planta.preco = 40
vasos++
vasosVivos.value++

console.log(preco, vivo.value, vasos, vasosVivos.value)
```

```text Saída
35 40 2 2
```

| Causa | Conserto |
| --- | --- |
| Variável comum, `let vasos` | `ref`: o Vue não vigia variáveis comuns |
| Desmontar um `reactive` | [`toRefs`](/conceitos/torefs-e-tovalue) |
| Trocar o `reactive` inteiro | `ref`, ou `Object.assign` |
| Esquecer o `.value` no script | Ligue o TypeScript: ele acusa |

## Mudei a prop

O console diz *Set operation on key "preco" failed: target is readonly*. A prop é **do pai**. Avise com um [evento](/conceitos/emits-no-vue), use [`defineModel`](/conceitos/definemodel) ou copie o valor inicial para um `ref` seu.

## O watch não dispara

```ts watchCerto.ts
import { reactive, watch } from 'vue'

const filtro = reactive({ busca: '' })

watch(
  () => filtro.busca,
  (nova) => console.log('buscar', nova),
  { flush: 'sync' },
)

filtro.busca = 'cacto'
```

```text Saída da busca
buscar cacto
```

Passar `filtro.busca` direto entrega o **texto daquele instante**, que não muda nunca. Entregue uma **função**. O `flush: 'sync'` está aí só para o exemplo imprimir na hora.

## Watch no lugar de computed

> [!nao] Copiar com watch
>
> `watch(plantas, () => { total.value = plantas.value.length })`. São duas verdades para manter iguais.

> [!sim] Calcular
>
> `const total = computed(() => plantas.value.length)`.

## Cedo demais

- **A ref do elemento é `null`**: no corpo do script, a tela ainda não existe. Use [`onMounted`](/conceitos/ciclo-de-vida-no-vue).
- **Li a tela logo depois de mudar o dado**: espere o [`nextTick`](/conceitos/nexttick).

## Listas

- **Índice como `key`**: ao remover um item, o texto digitado aparece na linha errada. Use um [id](/conceitos/v-for-e-key).
- **`v-if` e `v-for` no mesmo elemento**: filtre antes, num `computed`.
- **`sort()` no template**: ele altera a lista **original**, no meio do desenho, para todos que a usam. Copie antes: `[...lista].sort()`.

## Ficou ligado depois de sair

Um `setInterval` ou um `addEventListener` na `window` continua vivo quando o componente sai. Desligue no `onUnmounted` ou use a [VueUse](/conceitos/vueuse).

## Mudou o endereço, a página não

De `/plantas/1` para `/plantas/2`, o Router **reaproveita** o componente, e o script não roda de novo. Vigie o parâmetro, como em [rotas dinâmicas](/conceitos/rotas-dinamicas-no-vue).

> [!atencao] Antes de pedir ajuda
>
> Reproduza o problema no play.vuejs.org com o mínimo de código. Metade das vezes, o erro aparece enquanto você corta. Na outra metade, você tem um link perfeito para mostrar.
