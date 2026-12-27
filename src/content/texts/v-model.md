> [!definicao]
>
> **`v-model`** liga um campo de formulário a um dado reativo **nos dois sentidos**: digitar muda o dado, e mudar o dado altera o campo.

> [!analogia] A gangorra de duas crianças
>
> Quando uma desce, a outra **sobe na mesma hora**, e vice-versa. Não existe uma se mexer sozinha, porque a tábua é a mesma. De um lado está o campo, do outro o dado, e o `v-model` é a tábua.

```animacao
gangorra-de-dois-vuejs
```

## O básico

```vue CampoDeNome.vue
<script setup lang="ts">
import { ref } from 'vue'

const nome = ref('Ana')
</script>

<template>
  <label>Nome <input v-model="nome" /></label>
  <p>Oi, {{ nome }}!</p>
  <button @click="nome = ''">Limpar</button>
</template>
```

- O campo abre com “Ana”, que veio do dado.
- Cada letra digitada aparece no parágrafo.
- O botão muda o **dado**, e o campo se esvazia.

## O que ele faz por baixo

O `v-model` junta duas coisas que você já conhece, o [v-bind](/conceitos/v-bind) e o [v-on](/conceitos/eventos-no-vue):

```vue CampoPorExtenso.vue
<script setup lang="ts">
import { ref } from 'vue'

const nome = ref('Ana')

function aoDigitar(evento: Event) {
  nome.value = (evento.target as HTMLInputElement).value
}
</script>

<template>
  <input :value="nome" aria-label="Nome" @input="aoDigitar" />
  <p>{{ nome }}</p>
</template>
```

Um lado leva o dado ao campo, o outro traz o digitado de volta. Quando precisar de algo especial no meio, use a forma por extenso.

## Os três modificadores

```vue CamposComAjuste.vue
<script setup lang="ts">
import { ref } from 'vue'

const cidade = ref('')
const quantidade = ref<number | ''>(1)
const recado = ref('')
</script>

<template>
  <input v-model.trim="cidade" aria-label="Cidade" />
  <input v-model.number="quantidade" type="number" aria-label="Quantidade" />
  <input v-model.lazy="recado" aria-label="Recado" />
</template>
```

| Modificador | Faz | Exemplo |
| --- | --- | --- |
| `.trim` | Corta espaços das pontas | `"  Recife "` vira `"Recife"` |
| `.number` | Converte para número, se der | `"3"` vira `3` |
| `.lazy` | Só atualiza ao **sair** do campo | Bom para uma conta pesada |

Com `type="number"`, o Vue já converte mesmo sem o `.number`. Mas um campo **vazio** entrega o texto `''`, e não zero. Por isso o tipo acima é `number | ''`.

## O valor inicial

O `v-model` **ignora** o que está escrito no HTML. Em `<input v-model="nome" value="Bia">`, vale o que está em `nome`. Quem manda é o dado.

## Quando não usar

> [!nao] Campo de arquivo
>
> O navegador não deixa um programa escolher um arquivo por você. Nesse campo existe só um sentido, com `@change`. Veja [upload de arquivos](/conceitos/upload-de-arquivos-no-vue).

> [!sim] Reagir a cada letra
>
> Para buscar enquanto a pessoa digita, mantenha o `v-model` e observe o dado com [watch](/conceitos/watch-no-vue).

> [!atencao] Teclados que montam letras
>
> Em japonês, chinês e coreano, várias teclas formam um caractere. O `v-model` só atualiza quando a palavra está pronta. Se precisar de cada passo, use `:value` e `@input`.
