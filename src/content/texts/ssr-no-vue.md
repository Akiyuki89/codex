> [!definicao]
>
> Numa aplicação Vue comum, o navegador recebe uma página **vazia** e o JavaScript a preenche. No **SSR** (*server-side rendering*, desenho no servidor), o HTML já chega **com o conteúdo**, e o Vue assume em seguida.

> [!analogia] A vitrine acesa
>
> A loja ainda está fechada, mas a vitrine já está **montada e iluminada**. Você olha os preços, escolhe. Minutos depois a porta destranca, e aí dá para **entrar e comprar**. O HTML do servidor é a vitrine. Destrancar a porta é a **hidratação**.

```animacao
vitrine-acesa-vuejs
```

## O que muda para quem visita

| | Só no navegador (SPA) | SSR |
| --- | --- | --- |
| Primeira imagem | Depois de baixar e rodar o JavaScript | Assim que o HTML chega |
| Buscadores e prévias em redes | Dependem de quem lê rodar JavaScript | Leem direto |
| Hospedagem | Pasta de arquivos | Um servidor sempre ligado |
| Complexidade | Menor | Maior |

## Por dentro, em miniatura

```ts aplicacao.ts
import { createSSRApp, defineComponent, h, ref } from 'vue'

const Vitrine = defineComponent({
  setup() {
    const vasos = ref(2)
    return () => h('button', { onClick: () => vasos.value++ }, `Vasos: ${vasos.value}`)
  },
})

export function criarAplicacao() {
  return createSSRApp(Vitrine)
}
```

```ts servidor.ts
import { renderToString } from 'vue/server-renderer'
import { criarAplicacao } from './aplicacao'

console.log(await renderToString(criarAplicacao()))
```

```text Saída
<button>Vasos: 2</button>
```

No servidor, o componente vira **texto**. O clique não aparece, porque texto não tem eventos. No navegador, a mesma aplicação faz `criarAplicacao().mount('#app')`: ela acha o botão pronto e só **liga o clique**.

## A regra de ouro: os dois iguais

Se o servidor desenhou uma coisa e o navegador outra, o Vue avisa em desenvolvimento: *Hydration node mismatch*. As causas comuns:

- **Hora e sorteio**: `new Date()` e `Math.random()` dão valores diferentes em cada lado.
- **`window` e `localStorage`**: não existem no servidor. Leia-os no [`onMounted`](/conceitos/ciclo-de-vida-no-vue), que só roda no navegador.
- **HTML inválido**: um `<div>` dentro de `<p>` é rearrumado pelo navegador antes de o Vue chegar.

Para um `id` igual nos dois lados, use o `useId`.

## O perigo do estado dividido

Num navegador, há uma pessoa. No servidor, o mesmo processo atende **todas**. Um `ref` no topo de um arquivo seria o mesmo para todo mundo, e o carrinho de uma pessoa apareceria para outra. Por isso a aplicação, o Router e o Pinia são criados **dentro de uma função**, um por visita.

## Hidratar aos poucos

Um [componente assíncrono](/conceitos/componentes-assincronos-no-vue) pode ligar mais tarde, só quando aparecer na tela:

```ts Comentarios.ts
import { defineAsyncComponent, hydrateOnVisible } from 'vue'

export const Comentarios = defineAsyncComponent({
  loader: () => import('./ListaDeComentarios.vue'),
  hydrate: hydrateOnVisible(),
})
```

```vue ListaDeComentarios.vue
<template>
  <p>Nenhum comentário ainda.</p>
</template>
```

## Quando escolher o quê

> [!sim] SSR ou páginas geradas no build
>
> Lojas, notícias, blogs, páginas que precisam ser achadas nos buscadores.

> [!nao] SSR num painel interno
>
> Ninguém busca no Google a tela de estoque da empresa. A SPA é mais barata de manter.

Se o conteúdo muda pouco, gere o HTML **no build** (*SSG*, geração estática): a vantagem do conteúdo pronto, sem servidor ligado. O VitePress faz isso para documentação.

> [!atencao] Não monte à mão
>
> Rotas, busca de dados, repasse do estado, divisão de arquivos: é muita peça para encaixar. O **[Nuxt](/tecnologias/nuxtjs)** faz isso e é o caminho que a própria documentação do Vue recomenda.
