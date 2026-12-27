> [!definicao]
>
> Um componente pode ter **vários `v-model`**, cada um com um **nome**: `v-model:de` e `v-model:ate`. Também pode aceitar **modificadores** criados por você.

> [!analogia] O painel do chuveiro
>
> Um registro para a água quente, outro para a fria, cada um com seu nome gravado. Girar um não mexe no outro. Se houvesse um registro só para tudo, você passaria o banho pulando entre gelado e fervendo.

```animacao
registro-do-chuveiro-vuejs
```

## Dois valores com nome

```vue FaixaDePreco.vue
<script setup lang="ts">
const de = defineModel<number>('de', { required: true })
const ate = defineModel<number>('ate', { required: true })
</script>

<template>
  <label>De <input v-model="de" type="number" /></label>
  <label>Até <input v-model="ate" type="number" /></label>
</template>
```

```vue FiltroDaLoja.vue
<script setup lang="ts">
import { ref } from 'vue'
import FaixaDePreco from './FaixaDePreco.vue'

const minimo = ref(10)
const maximo = ref(80)
</script>

<template>
  <FaixaDePreco v-model:de="minimo" v-model:ate="maximo" />
  <p>Plantas de R$ {{ minimo }} a R$ {{ maximo }}</p>
</template>
```

O primeiro argumento do `defineModel` é o nome. Sem nome, ele se chama `modelValue`, e o pai usa o `v-model` puro.

## Uma janela que abre e fecha

O nome também deixa a intenção clara:

```vue JanelaSimples.vue
<script setup lang="ts">
const aberta = defineModel<boolean>('aberta', { required: true })
</script>

<template>
  <section v-if="aberta">
    <slot />
    <button @click="aberta = false">Fechar</button>
  </section>
</template>
```

No pai: `<JanelaSimples v-model:aberta="mostrarAviso">`. Tanto o pai quanto o botão de dentro podem fechá-la.

## Modificadores seus

O `.trim` do Vue é um modificador. Você pode criar outros. Aqui, um que põe a primeira letra em maiúscula:

```vue CampoComAjuste.vue
<script setup lang="ts">
const [texto, modificadores] = defineModel<string, 'maiuscula'>({
  required: true,
  set(valor) {
    if (!modificadores.maiuscula) return valor
    return valor.charAt(0).toUpperCase() + valor.slice(1)
  },
})
</script>

<template>
  <input v-model="texto" aria-label="Texto" />
</template>
```

```vue NomeDaPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'
import CampoComAjuste from './CampoComAjuste.vue'

const nome = ref('')
</script>

<template>
  <CampoComAjuste v-model.maiuscula="nome" />
  <p>{{ nome }}</p>
</template>
```

Quem digita `cacto` grava **Cacto**. O `set` recebe o valor que o filho quer enviar e devolve o que será enviado. Existe também o `get`, para ajustar o valor na chegada.

## Muitos campos: passe um objeto?

É tentador ligar um formulário inteiro com `v-model="endereco"` e alterar `endereco.rua` lá dentro. Funciona, mas por um atalho: o filho mexe **direto no objeto do pai**, sem emitir nada.

| Situação | Prefira |
| --- | --- |
| Até uns quatro campos | Um `v-model` com nome para cada |
| Muitos campos | Um objeto, com o filho emitindo uma **cópia** alterada |
| O filho só mostra | [Props](/conceitos/props-no-vue) comuns |

A cópia alterada fica assim: `endereco.value = { ...endereco.value, rua: nova }`.

> [!atencao] Uma decisão, um modelo
>
> Se ao mudar um valor você sempre precisa mudar o outro junto, talvez eles sejam **um só**. Dois modelos emitem dois avisos separados, e entre um e outro o pai passa por um estado pela metade.
