> [!definicao]
>
> O **`<ClientOnly>`** marca um pedaço da página que **só será desenhado no navegador**. O servidor pula esse trecho e, se você quiser, deixa um aviso no lugar.

> [!analogia] A placa "obra em andamento"
>
> O shopping abre com uma loja ainda fechada. Há um **tapume bonito** com "em breve". Ninguém tropeça em entulho, e o corredor já tem o tamanho certo. Quando a loja fica pronta, o tapume sai. O `fallback` é o tapume.

```animacao
tapume-da-loja-nuxtjs
```

## O problema

Muitas bibliotecas de mapa, gráfico e editor usam `window` assim que são carregadas. No servidor não existe `window`, e a página inteira cai por causa de um enfeite.

## A solução

```vue app/pages/index.vue
<template>
  <main>
    <h1>Como chegar</h1>
    <ClientOnly>
      <MapaDaPousada />
      <template #fallback>
        <p class="mapa">Carregando o mapa</p>
      </template>
    </ClientOnly>
  </main>
</template>

<style scoped>
.mapa {
  height: 300px;
}
</style>
```

```vue app/components/MapaDaPousada.vue
<script setup lang="ts">
const largura = window.innerWidth
</script>

<template>
  <section class="mapa">Mapa com {{ largura }} pixels</section>
</template>

<style scoped>
.mapa {
  height: 300px;
}
</style>
```

O servidor manda o título e o tapume:

```bash
curl -s http://localhost:3000/ | grep -o '<h1.*</p>' | sed 's/ data-v-[a-z0-9]*//g'
```

```html Resposta
<h1>Como chegar</h1><!--[--><p class="mapa">Carregando o mapa</p>
```

No navegador, depois da hidratação, o mapa toma o lugar.

> [!sim] Reserve a altura
>
> O tapume e o mapa têm os mesmos 300 pixels. Sem isso, o texto abaixo daria um pulo quando o mapa chegasse.

## No arquivo inteiro: `.client.vue`

Se o componente **nunca** faz sentido no servidor, ponha isso no nome. Quem o usa não precisa lembrar:

```vue app/components/Relogio.client.vue
<script setup lang="ts">
const agora = ref(new Date().toLocaleTimeString('pt-BR'))
</script>

<template>
  <time>{{ agora }}</time>
</template>
```

```vue app/pages/horario.vue
<template>
  <main>
    <Relogio />
  </main>
</template>
```

O sufixo também vale para páginas: `editor.client.vue` é uma página que só existe no navegador.

> [!nao] Importar pelo caminho
>
> O sufixo só funciona com o auto-import ou com `#components`. Escrever `import Relogio from '~/components/Relogio.client.vue'` traz o componente comum, sem o cercado.

## Qual ferramenta?

| Situação | Use |
| --- | --- |
| Um valor do navegador num componente comum | `onMounted` |
| Uma biblioteca que quebra no servidor | `.client.vue` ou `<ClientOnly>` |
| Uma seção inteira do site, como o painel | [`ssr: false` na regra de rota](/conceitos/spa-com-nuxt) |
| Algo só para quem programa | `<DevOnly>`, que some na produção |

## Não use como borracha

> [!nao] Embrulhar tudo para calar um aviso
>
> O `ClientOnly` faz o [erro de hidratação](/conceitos/hidratacao-no-nuxt) sumir porque tira o trecho do HTML. Buscadores deixam de vê-lo, e quem visita espera mais. Ache a causa primeiro.

> [!atencao] O elemento demora a existir
>
> Dentro de um `ClientOnly`, uma [ref de template](/conceitos/refs-de-template-no-vue) ainda está vazia no `onMounted` da página. Observe a ref com `watch`, ou ponha a lógica no `onMounted` do próprio componente de dentro.
