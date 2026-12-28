> [!definicao]
>
> **`<KeepAlive>`** mantém **vivo** um componente que saiu da tela. Quando ele volta, está do jeito que ficou, com os dados intactos.

> [!analogia] O ator na coxia
>
> Entre uma cena e outra, o ator não vai para casa. Ele espera na **coxia**, com o figurino, a xícara pela metade e o texto decorado. Quando volta, continua de onde parou. Sem coxia, cada cena pediria um ator novo, que não lembra de nada.

```animacao
espera-na-coxia-vuejs
```

## Abas que não esquecem

```vue AbasComMemoria.vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import AbaRecado from './AbaRecado.vue'
import AbaResumo from './AbaResumo.vue'

const atual = shallowRef(AbaRecado)
</script>

<template>
  <button @click="atual = AbaRecado">Recado</button>
  <button @click="atual = AbaResumo">Resumo</button>

  <KeepAlive>
    <component :is="atual" />
  </KeepAlive>
</template>
```

```vue AbaRecado.vue
<script setup lang="ts">
import { onActivated, onDeactivated, ref } from 'vue'

const recado = ref('')

onActivated(() => console.log('recado voltou'))
onDeactivated(() => console.log('recado saiu'))
</script>

<template>
  <textarea v-model="recado" aria-label="Recado"></textarea>
</template>
```

```vue AbaResumo.vue
<template>
  <p>Resumo do pedido</p>
</template>
```

Escreva um recado, vá para “Resumo” e volte: o texto está lá. Sem o `<KeepAlive>`, a caixa voltaria **vazia**.

## Os avisos mudam

Um componente guardado não é desmontado, então `onUnmounted` **não** roda na saída. Entram outros dois:

| Aviso | Quando |
| --- | --- |
| `onMounted` | Só na primeira vez |
| `onActivated` | Na primeira vez e a cada volta |
| `onDeactivated` | A cada saída |
| `onUnmounted` | Quando é retirado da coxia de vez |

Se um relógio liga no `onMounted`, ele **continua ligado** na coxia. Ligue no `onActivated` e desligue no `onDeactivated`.

## Não guarde tudo

Cada componente guardado ocupa memória, com os elementos dele. Limite:

- **`:max="5"`** guarda os cinco usados mais recentemente. O mais esquecido é destruído.
- **`include="AbaRecado"`** guarda só quem tem esse nome.
- **`:exclude="['AbaResumo']"`** guarda todos, menos esses.

O nome vem do arquivo: `AbaRecado.vue` se chama `AbaRecado`.

## Com o Vue Router

Para manter uma lista enquanto a pessoa vê o detalhe e volta:

```vue AreaDePaginas.vue
<template>
  <RouterView v-slot="{ Component }">
    <KeepAlive include="ListaDePlantas">
      <component :is="Component" />
    </KeepAlive>
  </RouterView>
</template>
```

## Quando usar

> [!sim] Voltar precisa ser igual
>
> Formulário em etapas, abas com texto, lista com filtros escolhidos.

> [!nao] O dado precisa estar fresco
>
> Um saldo guardado há dez minutos engana. Atualize no `onActivated`.

Se só os **dados** importam, e não a tela, uma [store](/conceitos/pinia) ou um [estado compartilhado](/conceitos/estado-compartilhado-no-vue) gasta menos memória.

> [!atencao] Um filho por vez
>
> O `<KeepAlive>` espera **um** componente dentro dele. Um comentário ou uma `<div>` ao lado atrapalha, e um `v-for` ali dentro não funciona.
