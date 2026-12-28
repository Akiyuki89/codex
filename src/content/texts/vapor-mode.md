> [!definicao]
>
> O **Vapor Mode** é um segundo jeito de **compilar** os componentes. O código que você escreve é quase o mesmo. O que muda é o resultado: não há [descrição da tela para comparar](/conceitos/como-o-vue-renderiza). Cada dado fica ligado **direto** ao ponto que ele altera.

> [!analogia] O interruptor da lâmpada
>
> No prédio antigo, quando alguém pede luz, o zelador **percorre o andar** comparando cada lâmpada com a lista. No novo, cada interruptor tem um **fio** até a sua lâmpada. Apertou, acendeu. O Vapor puxa os fios.

```animacao
fio-da-lampada-vuejs
```

## Em que pé está

Em 27 de dezembro de 2026, a versão estável é a **3.5**, sem o Vapor. Ele vem na **3.6**, que está em *release candidate*, a última fase de testes. Pode haver mudanças até o lançamento.

> [!nao] Produção já
>
> Use a 3.5 no que vai ao ar.

> [!sim] Experimentar
>
> Crie um projeto à parte com `npm install vue@rc` e veja como o seu tipo de tela se comporta.

## A mudança que você faz

Uma palavra:

```vue ContadorVapor.vue
<script setup vapor lang="ts">
import { ref } from 'vue'

const vasos = ref(0)
</script>

<template>
  <button @click="vasos++">Vasos: {{ vasos }}</button>
</template>
```

## O que sai do compilador

Na versão 3.6.0-rc.21, com nomes encurtados para a leitura:

```js Resultado
const molde = template('<button> ')

const botao = molde()
const texto = textoDe(botao)
aoOcorrer(botao, 'click', () => vasos.value++)
efeito(() => trocarTexto(texto, 'Vasos: ' + vasos.value))
```

O botão é criado **uma vez**. O fio é a última linha: quando `vasos` muda, só aquele efeito roda e só aquele texto troca. Nenhuma árvore é refeita.

## Por que interessa

- Menos **memória**: não há duas árvores de objetos.
- Menos **trabalho** por atualização, o que aparece em telas com muitos elementos mudando.
- Uma aplicação **só de Vapor** pode deixar de fora o código do virtual DOM.

Numa tela comum, com formulários e algumas dezenas de itens, você dificilmente nota diferença.

## Misturar os dois

| A aplicação é | Como ligar |
| --- | --- |
| Toda em Vapor | `createVaporApp(App).mount('#app')` |
| Comum, com alguns componentes Vapor | `createApp(App).use(vaporInteropPlugin)` |

Esqueceu o `vaporInteropPlugin`? No nosso teste com a build de produção, o componente Vapor simplesmente **não apareceu**, sem nenhum erro no console.

## O que fica de fora

- A [Options API](/conceitos/options-api): só vale `<script setup>`.
- `getCurrentInstance()`, que devolve `null` num componente Vapor. Bibliotecas que dependem dele precisam se adaptar.

## Preciso aprender de novo?

Não. `ref`, `computed`, props, slots e diretivas são os mesmos. Quem escreve com `<script setup>` já está pronto.

> [!atencao] Reatividade também mudou
>
> A 3.6 traz ainda um motor de reatividade refeito, que vale para **todos** os componentes, com ou sem Vapor. Esse ganho chega só com a atualização.
