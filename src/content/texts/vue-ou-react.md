> [!definicao]
>
> **Vue** e **React** montam telas com componentes que reagem a dados. A diferença central é **quem acompanha as mudanças**: no Vue, o próprio sistema. No React, o componente **roda inteiro de novo**.

> [!analogia] Câmbio automático e manual
>
> Os dois carros chegam ao mesmo lugar. No automático, o carro percebe a rotação e troca a marcha. No manual, você participa mais e sente cada troca. Um não é errado. Muda o que **você** precisa lembrar enquanto dirige.

```animacao
cambio-de-marchas-vuejs
```

## O mesmo contador

```vue ContadorVue.vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const vasos = ref(1)
const total = computed(() => vasos.value * 35)
</script>

<template>
  <button @click="vasos++">{{ vasos }} por R$ {{ total }}</button>
</template>
```

```tsx ContadorReact.tsx
import { useState } from 'react'

export function ContadorReact() {
  const [vasos, setVasos] = useState(1)
  const total = vasos * 35

  return (
    <button onClick={() => setVasos(vasos + 1)}>
      {vasos} por R$ {total}
    </button>
  )
}
```

- No **Vue**, o script roda **uma vez**. `vasos` é uma caixa que avisa quando muda.
- No **React**, a função roda **a cada mudança**. `vasos` é um número comum daquela rodada.

## As trocas de vocabulário

| Ideia | Vue | React |
| --- | --- | --- |
| Estado | `ref`, `reactive` | `useState` |
| Valor calculado | `computed` | A própria conta, ou `useMemo` |
| Reagir a algo | `watch`, `watchEffect` | `useEffect`, com lista de dependências |
| Tela | Template com diretivas | JSX, que é JavaScript |
| Conteúdo do pai | Slots | `children` e props |
| Avisar o pai | `emit` | Uma função na prop |
| Mudar objetos | `planta.preco = 10` | Criar uma cópia |
| Lógica reaproveitada | Composables | Hooks |
| Estilo | `<style scoped>` incluso | Você escolhe a ferramenta |

## Onde cada um pesa mais

| | Vue | React |
| --- | --- | --- |
| Rotas e estado global | Oficiais: Router e Pinia | Você escolhe entre várias |
| Esquecimento comum | O `.value` | A lista de dependências |
| Vagas e bibliotecas | Muitas | **Mais ainda** |
| Aplicativo de celular | Capacitor, NativeScript | React Native, mais adotado |
| Servidor | [Nuxt](/tecnologias/nuxtjs) | [Next.js](/tecnologias/nextjs) |

O React ganhou um **compilador** que guarda contas repetidas sozinho. Com ele, parte do cuidado manual com `useMemo` deixa de ser necessária.

## Como decidir

> [!sim] Vue
>
> O time vem de HTML e CSS, quer um caminho oficial para cada peça ou mantém um projeto que já usa Vue.

> [!sim] React
>
> Você precisa de uma biblioteca que só existe lá, quer React Native ou a sua região contrata mais para ele.

> [!nao] Escolher por teste de velocidade
>
> Em telas comuns, os dois são rápidos. A lentidão costuma vir das imagens, da rede e do código do projeto.

## Vindo do React

1. Não procure o equivalente do `useEffect` para tudo: quase sempre é um [`computed`](/conceitos/computed-no-vue).
2. Pode mudar o objeto direto. A cópia não é necessária.
3. O corpo do script roda **uma vez**. Uma conta solta ali não se refaz.

> [!atencao] Aprender um ajuda no outro
>
> Componentes, props, estado, chave em listas: a ideia é a mesma. Quem domina um lê o outro em poucos dias. A [trilha de React](/tecnologias/react) está no site.
