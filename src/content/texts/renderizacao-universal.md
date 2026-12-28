> [!definicao]
>
> Na **renderização universal**, o mesmo componente roda **duas vezes**: no servidor, para escrever o HTML, e no navegador, para torná-lo interativo. É o modo padrão do Nuxt. A primeira parte também é chamada de **SSR** (*server-side rendering*, desenho no servidor).

> [!analogia] O prato que já vem montado
>
> Num restaurante, o prato chega à mesa **pronto para comer com os olhos**. Um segundo depois, o garçom entrega **os talheres**, e aí dá para mexer nele. O servidor manda o prato. O navegador traz os talheres. Sem SSR, você receberia os ingredientes crus e um fogareiro.

```animacao
prato-e-talheres-nuxtjs
```

## O que roda onde

```vue app/pages/index.vue
<script setup lang="ts">
const lado = import.meta.server ? 'servidor' : 'navegador'
console.log(`setup no ${lado}`)

const vagas = ref(3)

onMounted(() => {
  console.log('onMounted')
})

function reservar() {
  vagas.value--
}
</script>

<template>
  <main>
    <button @click="reservar">Vagas: {{ vagas }}</button>
  </main>
</template>
```

Numa visita, o terminal do servidor mostra `setup no servidor`. O console do navegador mostra `setup no navegador` e, depois, `onMounted`.

| Trecho | Servidor | Navegador |
| --- | --- | --- |
| `<script setup>` | Sim | Sim |
| O template | Sim, vira texto | Sim, é conferido |
| `onMounted` | Não | Sim |
| Função de clique | Não | Sim, no clique |

O pedido sem navegador mostra só a primeira metade:

```bash
curl -s http://localhost:3000/ | grep -o '<main>.*</main>'
```

```html Resposta
<main><button>Vagas: 3</button></main>
```

## A linha do tempo de uma visita

**Primeira visita**

```fluxo
O navegador pede a página
O servidor roda o componente e escreve o HTML
A pessoa já lê o conteúdo
O JavaScript chega e o Vue assume a página
Os botões respondem
```

A quarta etapa tem nome: [hidratação](/conceitos/hidratacao-no-nuxt). Nos cliques seguintes, em [`NuxtLink`](/conceitos/nuxtlink), o servidor não monta mais HTML: o navegador troca a página sozinho.

## O que não existe no servidor

`window`, `document` e `localStorage` são coisas do navegador. No servidor, usar qualquer uma no `setup` derruba a página com *window is not defined*:

```vue app/pages/errado.vue
<script setup lang="ts">
const largura = window.innerWidth
</script>
```

Três jeitos certos:

```vue app/pages/largura.vue
<script setup lang="ts">
const largura = ref<number>()

onMounted(() => {
  largura.value = window.innerWidth
})
</script>

<template>
  <main>Largura: {{ largura ?? 'medindo' }}</main>
</template>
```

- **`onMounted`**, para ler algo quando a página já está na tela.
- **`if (import.meta.client)`**, para um trecho que só faz sentido no navegador.
- **[`<ClientOnly>`](/conceitos/clientonly)**, para um componente inteiro.

O `import.meta.server` e o `import.meta.client` são resolvidos **no build**. O código do outro lado é removido do pacote.

## O que se ganha e o que se paga

> [!sim] Ganhos
>
> A pessoa lê antes. Buscadores e prévias de link recebem o texto. Celular fraco trabalha menos para mostrar a primeira tela.

> [!nao] Custos
>
> É preciso um servidor ligado, e o código tem de respeitar os dois mundos.

Para páginas em que o custo não compensa, há outros modos: [só no navegador](/conceitos/spa-com-nuxt), [gerado no build](/conceitos/geracao-estatica-no-nuxt) ou [misturado por rota](/conceitos/route-rules).

> [!atencao] Segredo não vai no setup
>
> Como o `setup` também roda no navegador, tudo o que está escrito nele chega ao visitante. O `if (import.meta.server)` remove o trecho do pacote, mas é uma proteção fácil de quebrar numa mudança. Chave e senha moram em [`server/`](/conceitos/rotas-de-api-no-nuxt).
