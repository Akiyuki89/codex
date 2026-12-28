> [!definicao]
>
> **`reactive`** recebe um **objeto** (ou lista, `Map`, `Set`) e devolve uma versão vigiada dele. Você usa as propriedades direto, **sem `.value`**.

> [!analogia] O diário com cadeado
>
> O **ref** é uma caixa: você pode trocar tudo o que há dentro. O **reactive** é um diário com o seu nome na capa: você muda qualquer página, mas o diário é **aquele**. Se comprar outro igual, quem lia o primeiro não fica sabendo.

```animacao
diario-com-cadeado-vuejs
```

## Como fica

```vue FichaDaPlanta.vue
<script setup lang="ts">
import { reactive } from 'vue'

const ficha = reactive({
  nome: 'Jiboia',
  regas: 0,
  local: { comodo: 'sala' },
})

function mudar() {
  ficha.regas++
  ficha.local.comodo = 'varanda'
}
</script>

<template>
  <p>{{ ficha.nome }}: {{ ficha.regas }} regas, na {{ ficha.local.comodo }}</p>
  <button @click="mudar">Mudar</button>
</template>
```

Lê-se como um objeto comum, e até as partes de dentro são vigiadas.

## As três armadilhas

**1. Só aceita objetos.** `reactive(0)` não fica reativo, e o Vue avisa no console.

**2. Não dá para trocar o objeto inteiro.** Quem estava ligado ao antigo continua olhando para o antigo:

```ts trocar.ts
import { reactive, watchEffect } from 'vue'

let ficha = reactive({ nome: 'Jiboia' })

watchEffect(() => console.log('vejo:', ficha.nome), { flush: 'sync' })

ficha = reactive({ nome: 'Cacto' })
ficha.nome = 'Samambaia'
```

```text Trocar
vejo: Jiboia
```

Nem “Cacto” nem “Samambaia” apareceram. Para trocar tudo mantendo a ligação, copie para dentro: `Object.assign(ficha, novosDados)`.

**3. Desmontar quebra a ligação.** Um número tirado de lá é só um número:

```ts desmontar.ts
import { reactive } from 'vue'

const ficha = reactive({ regas: 0 })
let { regas } = ficha

regas++
console.log(ficha.regas)
```

```text Desmontar
0
```

Se precisar separar, use [toRefs](/conceitos/torefs-e-tovalue).

## Lado a lado

| | `ref` | `reactive` |
| --- | --- | --- |
| Aceita | Qualquer valor | Objetos e coleções |
| No script | `x.value` | `x.campo` |
| Trocar tudo | Pode | Quebra a ligação |
| Passar para uma função | Mantém a ligação | Só se passar o objeto inteiro |
| No template | `x` | `x.campo` |

## Qual usar

> [!sim] ref por padrão
>
> Vale para tudo, e o `.value` deixa claro que aquilo é reativo. É o que a documentação do Vue recomenda.

> [!sim] reactive num grupo fechado
>
> Campos de um [formulário](/conceitos/formulario-completo-no-vue) que nascem juntos e nunca são trocados de uma vez.

> [!nao] Misturar sem critério
>
> Metade do projeto com `.value` e metade sem confunde quem lê. Combine uma regra com o time.

## Um ref dentro do reactive

O `reactive` abre os refs que estão dentro dele: com `reactive({ total: ref(5) })`, você escreve `obj.total`. Já dentro de **listas** e `Map` ele não abre, e o `.value` volta: `lista[0].value`.

> [!atencao] O original não é vigiado
>
> `const b = reactive(a)` cria um [vigia em volta](/conceitos/como-a-reatividade-funciona) de `a`. Mexer em `a` direto muda o dado **sem avisar** ninguém. Guarde só a versão reativa.
