> [!definicao]
>
> **`<Teleport>`** desenha parte do template **em outro ponto da página**, normalmente no fim do `<body>`. Na lógica, nada muda: o conteúdo continua sendo filho do seu componente.

> [!analogia] O alçapão do palco
>
> O ator está na cena, segue o mesmo roteiro e ouve o mesmo diretor. Mas **sai pelo alçapão e aparece no balcão**, à vista de todos. A plateia o vê em outro lugar. Para a peça, ele nunca saiu.

```animacao
alcapao-do-palco-vuejs
```

## O problema

Uma janela escrita dentro de um cartão herda as prisões do cartão. Se ele tem `overflow: hidden`, a janela é cortada. Se tem `transform`, o `position: fixed` passa a valer em relação a ele. E o [z-index](/conceitos/z-index-e-empilhamento) não escapa do grupo em que está.

## A saída

```vue JanelaDeConfirmacao.vue
<script setup lang="ts">
const aberta = defineModel<boolean>('aberta', { required: true })
const emit = defineEmits<{ confirmar: [] }>()

function confirmar() {
  emit('confirmar')
  aberta.value = false
}
</script>

<template>
  <Teleport to="body">
    <div v-if="aberta" class="fundo" @click.self="aberta = false">
      <div role="dialog" aria-modal="true" aria-label="Confirmação" class="janela">
        <slot />
        <button @click="confirmar">Confirmar</button>
        <button @click="aberta = false">Cancelar</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.fundo {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 50%);
}
</style>
```

```vue CartaoRemovivel.vue
<script setup lang="ts">
import { ref } from 'vue'
import JanelaDeConfirmacao from './JanelaDeConfirmacao.vue'

const perguntando = ref(false)
const removida = ref(false)
</script>

<template>
  <article>
    <p>{{ removida ? 'Planta removida' : 'Jiboia' }}</p>
    <button @click="perguntando = true">Remover</button>
    <JanelaDeConfirmacao v-model:aberta="perguntando" @confirmar="removida = true">
      Remover a jiboia?
    </JanelaDeConfirmacao>
  </article>
</template>
```

No DevTools do navegador, a `div.fundo` está no fim do `<body>`, longe do `<article>`. Mesmo assim, o `v-model:aberta` e o `@confirmar` funcionam, e o estilo com escopo também.

## As opções

| Prop | Faz |
| --- | --- |
| `to` | O destino: um seletor (`"body"`, `"#avisos"`) ou um elemento |
| `:disabled="condicao"` | Desenha no lugar original enquanto for verdadeiro |
| `defer` | Espera o restante da tela ser montado antes de procurar o destino |

O destino precisa **existir**. Se ele está no template do próprio projeto, use `defer`. Vários Teleports para o mesmo lugar entram em ordem, um após o outro.

## Antes, considere o dialog

O navegador já tem o [elemento dialog](/conceitos/elemento-dialog). Com `showModal()`, ele aparece acima de tudo, prende o foco e fecha com Esc, **sem** Teleport.

> [!sim] dialog
>
> Janelas que param a tela: confirmar, preencher, escolher.

> [!sim] Teleport
>
> Avisos no canto, painéis presos a um destino, ou conteúdo que vai para um elemento fora do Vue.

> [!nao] Janela feita à mão sem cuidar do teclado
>
> O exemplo acima não prende o foco nem fecha com Esc. Num projeto real, use o `dialog` ou complete esses pontos. Veja [acessibilidade](/conceitos/acessibilidade-no-vue).

> [!atencao] Nos testes, procure no body
>
> O `wrapper.find` não acha o que foi teleportado, porque o HTML saiu de dentro do componente. Procure em `document.body` ou use `findComponent`.
