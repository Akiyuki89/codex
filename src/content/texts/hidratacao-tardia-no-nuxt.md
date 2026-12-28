> [!definicao]
>
> Na **hidratação tardia**, o HTML do componente chega **pronto e visível**, mas o Vue só o torna interativo **quando um gatilho dispara**: quando ele aparece na tela, quando a pessoa o toca, quando o navegador está livre.

> [!analogia] As luzes do corredor
>
> Num hotel moderno, o corredor não fica com todas as lâmpadas acesas. O sensor **acende a luz quando você se aproxima**. As paredes e as portas já estavam lá. Só a energia esperou por alguém. Acender os vinte andares de uma vez, às seis da manhã, derrubaria o disjuntor.

```animacao
luz-com-sensor-nuxtjs
```

## O problema

Uma página de quarto tem foto, preço, botão de reserva e, bem mais embaixo, avaliações, mapa e perguntas. Na carga normal, o Vue assume **tudo ao mesmo tempo**. O botão de reserva, que importa, disputa o processador com as perguntas que ninguém rolou para ver.

## A solução: um atributo

```vue app/pages/index.vue
<template>
  <main>
    <button>Reservar</button>
    <div style="height: 3000px">Fotos</div>
    <LazyAvaliacoes hydrate-on-visible @hydrated="avisar" />
  </main>
</template>

<script setup lang="ts">
function avisar() {
  console.log('avaliações acordaram')
}
</script>
```

```vue app/components/Avaliacoes.vue
<script setup lang="ts">
const abertas = ref(false)
</script>

<template>
  <section>
    <button @click="abertas = !abertas">4,8 de 5</button>
    <p v-if="abertas">Vista linda</p>
  </section>
</template>
```

As avaliações **estão no HTML**, para quem lê e para o buscador:

```bash
curl -s http://localhost:3000/ | grep -o '<section>.*</section>'
```

```html Resposta
<section><button>4,8 de 5</button><!----></section>
```

O arquivo de JavaScript delas só é usado quando a seção entra na tela. Nesse momento, o console mostra `avaliações acordaram`.

## Os gatilhos

| Atributo | Acorda quando | Bom para |
| --- | --- | --- |
| `hydrate-on-visible` | Entra na tela | O que fica lá embaixo |
| `hydrate-on-idle` | O navegador fica livre | O que é útil, mas não urgente |
| `hydrate-on-interaction` | A pessoa passa o mouse, clica ou foca | Menus e abas |
| `hydrate-on-media-query="(max-width: 768px)"` | A tela tem aquele tamanho | Menu só do celular |
| `:hydrate-after="2000"` | Passam 2 segundos | Um atraso fixo |
| `:hydrate-when="pronto"` | A condição vira verdadeira | Controle total |
| `hydrate-never` | Nunca | Só texto, sem clique |

## As regras do jogo

- O nome precisa do prefixo **`Lazy`**, como `<LazyAvaliacoes>`.
- O atributo tem de estar **escrito no template**. Passar por `v-bind` com um objeto não funciona.
- Vale **um gatilho** por componente.
- Se uma prop mudar, ele acorda na hora.

## Quando não usar

> [!nao] No topo da página
>
> O botão de reserva deve funcionar já. Adiar o que a pessoa vê primeiro só cria um botão morto.

> [!nao] hydrate-never com botão dentro
>
> O botão aparece, e nada acontece no clique. Ninguém avisa.

## Lazy, tardia ou ilha?

| | O HTML vem do servidor? | O JavaScript vai para o navegador? |
| --- | --- | --- |
| Componente comum | Sim | Sim, já |
| [`<LazyX v-if>`](/conceitos/componentes-no-nuxt) | Só se a condição for verdadeira | Quando aparecer |
| `<LazyX hydrate-on-visible>` | Sim | Sim, depois |
| [Ilha `.server.vue`](/conceitos/server-components-no-nuxt) | Sim | Não |

> [!atencao] Meça antes
>
> Numa página leve, o ganho é invisível. Rode o Lighthouse antes e depois, como em [desempenho](/conceitos/desempenho-no-nuxt). Se o número não mudou, tire o atributo: cada exceção é uma coisa a mais para explicar a quem chega.
