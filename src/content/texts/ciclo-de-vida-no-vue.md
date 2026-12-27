> [!definicao]
>
> O **ciclo de vida** são as fases pelas quais um componente passa: **nascer**, **entrar na página**, **atualizar** e **sair**. O Vue avisa cada uma, com funções como `onMounted` e `onUnmounted`.

> [!analogia] O ator em cena
>
> Ele **se arruma** no camarim, onde ninguém o vê. **Entra** no palco, e só então pode sentar na cadeira do cenário. **Reage** ao que acontece. No fim, **sai** e apaga a luz do camarim. Se cada ator esquecer uma luz acesa, a conta do teatro explode.

```animacao
ator-entra-e-sai-vuejs
```

## As fases

| Momento | O que há na página | Função |
| --- | --- | --- |
| Nasce | Nada ainda | O próprio `<script setup>` |
| Entrou | Os elementos existem | **`onMounted`** |
| Vai atualizar | A versão antiga | `onBeforeUpdate` |
| Atualizou | A versão nova | `onUpdated` |
| Vai sair | Tudo no lugar ainda | `onBeforeUnmount` |
| Saiu | Nada mais | **`onUnmounted`** |

No dia a dia, você usa **duas**: `onMounted` e `onUnmounted`.

## Ligar e desligar

```vue RelogioDaLoja.vue
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const segundos = ref(0)
let relogio: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  relogio = setInterval(() => segundos.value++, 1000)
})

onUnmounted(() => {
  clearInterval(relogio)
})
</script>

<template>
  <p>Aberta há {{ segundos }} s</p>
</template>
```

Sem o `clearInterval`, o relógio **continua contando** depois que o componente some. Entre e saia dessa tela dez vezes, e serão dez relógios rodando à toa. É um [vazamento de memória](/conceitos/memory-leaks).

Precisa ser desligado: `setInterval`, `addEventListener` em `window` ou `document`, conexões [WebSocket](/conceitos/conexao-websocket), observadores do navegador, objetos de outras bibliotecas.

Não precisa: [watch](/conceitos/watch-no-vue), [computed](/conceitos/computed-no-vue) e eventos no template. O Vue limpa esses sozinho.

## Precisa mesmo do onMounted?

| Você quer | Onde pôr |
| --- | --- |
| Buscar dados na abertura | Direto no `<script setup>` já serve |
| Focar um campo, medir um elemento, criar um gráfico | `onMounted` |
| Usar `window` num projeto com [renderização no servidor](/conceitos/ssr-no-vue) | `onMounted`, que só roda no navegador |

## A ordem entre pai e filho

```vue PaiDaCena.vue
<script setup lang="ts">
import { onMounted } from 'vue'
import FilhoDaCena from './FilhoDaCena.vue'

console.log('pai nasce')
onMounted(() => console.log('pai entrou'))
</script>

<template>
  <FilhoDaCena />
</template>
```

```vue FilhoDaCena.vue
<script setup lang="ts">
import { onMounted } from 'vue'

console.log('filho nasce')
onMounted(() => console.log('filho entrou'))
</script>

<template>
  <p>filho</p>
</template>
```

```text Ordem
pai nasce
filho nasce
filho entrou
pai entrou
```

O pai só está pronto quando **todos os filhos** estão. Por isso, no `onMounted` do pai, os elementos dos filhos já podem ser acessados.

## Registre logo, sem esperar

> [!nao] Hook depois do await
>
> Após um `await` dentro de uma função comum, o Vue não sabe mais de qual componente é aquele `onMounted`, e avisa no console. Registre tudo no começo do script.

> [!sim] Um cuidado, um par
>
> Ponha o `onUnmounted` logo abaixo do `onMounted` que ele desfaz. Se o par se repete em vários componentes, transforme-o em [composable](/conceitos/composables).

## Outros avisos

Há funções para situações específicas: `onActivated` e `onDeactivated`, com [KeepAlive](/conceitos/keepalive); `onErrorCaptured`, para [erros](/conceitos/erros-no-vue) dos filhos; e `onServerPrefetch`, no servidor.

> [!atencao] Mudar dados no onUpdated
>
> Alterar ali um dado que aparece na tela provoca outra atualização, que chama o `onUpdated` de novo. Quase sempre o que você quer é um `watch` ou um `computed`.
