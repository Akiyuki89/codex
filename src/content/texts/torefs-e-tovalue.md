> [!definicao]
>
> **`toRefs`** e **`toRef`** transformam campos de um objeto reativo em **refs ligados à origem**. **`toValue`** faz o caminho de volta: recebe um valor, um ref ou uma função e entrega o **valor simples**.

> [!analogia] A extensão elétrica
>
> Você quer usar o abajur longe da tomada. Se **arrancar o fio**, ele apaga. Com uma **extensão**, vai para o outro lado da sala e continua ligado na mesma tomada. Desmontar um objeto reativo arranca o fio. O `toRefs` é a extensão.

```animacao
extensao-do-abajur-vuejs
```

## O fio arrancado e a extensão

```ts extensao.ts
import { reactive, toRefs } from 'vue'

const ficha = reactive({ nome: 'Jiboia', regas: 0 })

const { regas: solta } = ficha
const { regas: ligada } = toRefs(ficha)

ficha.regas = 5
console.log('solta:', solta)
console.log('ligada:', ligada.value)

ligada.value = 9
console.log('na ficha:', ficha.regas)
```

```text Saída
solta: 0
ligada: 5
na ficha: 9
```

O fio vale nos **dois sentidos**: mudar `ligada.value` muda a ficha.

## Um campo só

```ts um-campo.ts
import { reactive, toRef } from 'vue'

const ficha = reactive({ nome: 'Jiboia', regas: 0 })
const nome = toRef(ficha, 'nome')

nome.value = 'Cacto'
console.log(ficha.nome)
```

```text Um campo
Cacto
```

O `toRef` também aceita uma função e devolve um ref só de leitura: `toRef(() => props.preco)`. É o modo curto de passar uma prop adiante sem perder a ligação.

## toValue: aceite qualquer formato

Quem escreve uma função para os outros não sabe se vão passar um número, um ref ou uma função. O `toValue` resolve os três:

```ts desconto.ts
import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'

function comDesconto(preco: MaybeRefOrGetter<number>) {
  return computed(() => toValue(preco) * 0.9)
}

const preco = ref(100)
const fixo = comDesconto(50)
const vivo = comDesconto(preco)
const dobrado = comDesconto(() => preco.value * 2)

preco.value = 200
console.log(fixo.value, vivo.value, dobrado.value)
```

```text Desconto
45 180 360
```

O tipo `MaybeRefOrGetter<number>` quer dizer isso mesmo: um número, um ref de número ou uma função que devolve número. É a base dos bons [composables](/conceitos/composables-flexiveis).

> [!nao] toValue cedo demais
>
> Se você chamar `toValue(preco)` **fora** do `computed`, lê uma vez só e perde o fio. A leitura precisa acontecer dentro de quem reage.

## Resumo

| Função | Recebe | Devolve |
| --- | --- | --- |
| `toRefs(obj)` | Objeto reativo | Um objeto comum cheio de refs |
| `toRef(obj, 'campo')` | Objeto e nome do campo | Um ref ligado |
| `toRef(() => x)` | Função | Um ref só de leitura |
| `toValue(x)` | Valor, ref ou função | O valor |
| `unref(x)` | Valor ou ref | O valor |

## Onde você vai encontrar

- Nas stores do Pinia, com um parente chamado [storeToRefs](/conceitos/getters-e-actions-no-pinia).
- Em bibliotecas como o [VueUse](/conceitos/vueuse), que aceitam qualquer formato.

> [!atencao] Nas props, já vem pronto
>
> No Vue 3.5, `const { preco } = defineProps<…>()` mantém a ligação, porque o compilador troca `preco` por `props.preco`. Só que passar `preco` para uma função entrega o valor do momento. Passe `() => preco`. Veja [props](/conceitos/props-no-vue).
