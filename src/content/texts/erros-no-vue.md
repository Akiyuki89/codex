> [!definicao]
>
> No Vue há **três redes** para um erro: o `try/catch` **no lugar**, o `onErrorCaptured` num **componente acima** e o `app.config.errorHandler`, a **última** de todas.

> [!analogia] O trapezista
>
> Primeiro, ele **se segura** na barra. Se escapa, há a **rede**, que protege só aquele número, e o espetáculo continua. E o circo tem **ambulância** na porta, para o que ninguém previu. Quem só tem ambulância interrompe o show a cada escorregão.

```animacao
rede-do-trapezista-vuejs
```

## Primeira: no lugar

Falhas **esperadas** (rede, dado recusado) têm resposta própria na tela. Você viu isso em [buscar dados](/conceitos/buscar-dados-no-vue).

## Segunda: em volta de uma parte

Um componente que segura as falhas dos filhos:

```vue AreaProtegida.vue
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'

const falhou = ref(false)

onErrorCaptured((erro, _componente, onde) => {
  console.error('Falha em', onde, erro)
  falhou.value = true
  return false
})
</script>

<template>
  <div v-if="falhou" role="alert">
    <p>Esta parte não pôde ser mostrada.</p>
    <button @click="falhou = false">Tentar de novo</button>
  </div>
  <slot v-else />
</template>
```

```vue PainelDaLoja.vue
<script setup lang="ts">
import AreaProtegida from './AreaProtegida.vue'
import GraficoDeVendas from './GraficoDeVendas.vue'
</script>

<template>
  <h1>Painel</h1>
  <AreaProtegida>
    <GraficoDeVendas :vendas="null" />
  </AreaProtegida>
</template>
```

```vue GraficoDeVendas.vue
<script setup lang="ts">
const { vendas } = defineProps<{ vendas: number[] | null }>()

const maior = Math.max(...vendas!)
</script>

<template>
  <p>Maior venda: {{ maior }}</p>
</template>
```

O gráfico quebra, e no lugar dele aparece o aviso. O título e o resto do painel continuam. O **`return false`** diz “já cuidei”: sem ele, o erro segue subindo.

Embrulhe as partes **independentes**: cada gráfico, a lista de recomendações, um conteúdo de terceiros. Uma proteção só em volta de tudo apaga a tela inteira.

## Terceira: a última

```ts main.ts
import { createApp } from 'vue'
import PainelDaLoja from './PainelDaLoja.vue'
import { registrar } from './registrar'

const app = createApp(PainelDaLoja)

app.config.errorHandler = (erro, _componente, onde) => {
  registrar(erro, onde)
}

app.mount('#app')
```

O lugar certo para mandar a falha a um serviço de monitoramento, como o Sentry. Não tente consertar a tela aqui.

## O que cada rede alcança

| Onde o erro nasceu | Componente e errorHandler pegam? |
| --- | --- |
| Template, `<script setup>`, `computed` | Sim |
| `watch`, `onMounted` e outros hooks | Sim |
| Função de evento, `@click`, mesmo `async` | Sim |
| `setTimeout`, `addEventListener` à mão | **Não** |
| Promessa que ninguém esperou | **Não** |

Para os dois últimos, escute a janela:

```ts janela.ts
import { registrar } from './registrar'

window.addEventListener('error', (e) => registrar(e.error, 'janela'))
window.addEventListener('unhandledrejection', (e) => registrar(e.reason, 'promessa'))
```

> [!nao] catch vazio
>
> `catch {}` faz o erro sumir para você, mas não para a pessoa, que continua com a tela parada. Mostre algo ou registre.

> [!atencao] O erro sumiu do console
>
> Ao definir um `errorHandler`, o Vue entrega a falha a ele e **não** a escreve mais no console. Durante o desenvolvimento, chame também `console.error` lá dentro.
