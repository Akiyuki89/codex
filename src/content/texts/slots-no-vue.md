> [!definicao]
>
> Um **slot** é um **espaço vazio** no template do filho, onde o pai encaixa o que quiser: texto, imagens, outros componentes. [Props](/conceitos/props-no-vue) passam dados. Slots passam **pedaços de tela**.

> [!analogia] O porta-retratos
>
> A loja vende a **moldura**, com vidro, borda e pezinho. A **foto** é você quem põe. A mesma moldura serve para o cachorro, a formatura ou a praia. E o papelão com uma foto de modelo, que já vem dentro, é o **conteúdo padrão**.

```animacao
moldura-e-foto-vuejs
```

## Um encaixe

```vue CaixaDeAviso.vue
<template>
  <section class="aviso">
    <strong>Atenção</strong>
    <p><slot>Nada a informar.</slot></p>
  </section>
</template>
```

```vue PaginaComAvisos.vue
<script setup lang="ts">
import CaixaDeAviso from './CaixaDeAviso.vue'

const dias = 3
</script>

<template>
  <CaixaDeAviso>Entregas atrasadas em <b>{{ dias }} dias</b>.</CaixaDeAviso>
  <CaixaDeAviso />
</template>
```

```html Resultado
<section class="aviso"><strong>Atenção</strong>
  <p>Entregas atrasadas em <b>3 dias</b>.</p>
</section>
<section class="aviso"><strong>Atenção</strong>
  <p>Nada a informar.</p>
</section>
```

O que o pai escreveu **entre as tags** foi parar no lugar do `<slot>`. Na segunda caixa, sem conteúdo, apareceu o texto padrão.

## Vários encaixes, com nome

```vue CartaoComPartes.vue
<template>
  <article>
    <header><slot name="titulo" /></header>
    <slot />
    <footer v-if="$slots.rodape"><slot name="rodape" /></footer>
  </article>
</template>
```

```vue CartaoMontado.vue
<script setup lang="ts">
import CartaoComPartes from './CartaoComPartes.vue'
</script>

<template>
  <CartaoComPartes>
    <template #titulo><h2>Jiboia</h2></template>
    <p>Gosta de luz indireta.</p>
    <template #rodape><button>Comprar</button></template>
  </CartaoComPartes>
</template>
```

- **`#titulo`** é a forma curta de `v-slot:titulo`.
- O que fica **solto** vai para o slot sem nome, chamado `default`.
- **`$slots.rodape`** diz se o pai preencheu aquele espaço. Assim, a moldura do rodapé some quando não há rodapé.

## De quem são os dados

O conteúdo é escrito no arquivo do **pai**, então enxerga os dados do **pai**. No primeiro exemplo, `dias` veio da página, e não da caixa. Quando o conteúdo precisa de algo que só o filho sabe, entra o [slot com escopo](/conceitos/slots-com-escopo-no-vue).

## Prop ou slot?

| Você vai passar | Use |
| --- | --- |
| Um texto curto, um número, um sim ou não | Prop |
| Texto com negrito, link, ícone, botão | Slot |
| Algo com formato diferente a cada uso | Slot |

> [!nao] Uma prop para cada enfeite
>
> `iconeEsquerda`, `iconeDireita`, `corDoIcone`, `textoDoBotao`… Quando a lista de props cresce para desenhar coisas, um slot resolve com menos.

> [!sim] Componentes de moldura
>
> Janela, cartão, aba, layout de página. Eles cuidam da estrutura, e quem usa cuida do recheio.

> [!atencao] O slot só desenha se o filho deixar
>
> Com `<slot v-if="aberto" />`, os componentes que o pai escreveu ali dentro só são criados quando `aberto` fica verdadeiro. Uma janela fechada não gasta nada com o conteúdo dela.
