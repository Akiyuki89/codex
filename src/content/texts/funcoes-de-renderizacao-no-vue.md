> [!definicao]
>
> Uma **função de renderização** faz à mão o que o compilador faz com o template: devolve a **descrição da tela**, montada com a função **`h`**.

> [!analogia] O GPS e o volante
>
> Com o GPS, você diz o destino, e ele cuida das ruas. Quase sempre é o melhor. Mas, para manobrar no quintal da sua avó, você **pega no volante**. O template é o GPS. A função `h` é o volante.

```animacao
volante-no-quintal-vuejs
```

## A função h

`h(tipo, atributos, filhos)`:

```ts exemplo.ts
import { h } from 'vue'

export const cartao = h('article', { class: 'planta' }, [
  h('h2', 'Jiboia'),
  h('button', { onClick: () => console.log('comprar') }, 'Comprar'),
])
```

Eventos viram atributos com `on`: `@click` é `onClick`. Os atributos podem ser omitidos, como no `h2`.

## Um caso em que compensa

Um título cujo nível, de `h1` a `h6`, vem numa prop e que mostra um link para si mesmo:

```ts TituloComLink.ts
import { h, type FunctionalComponent } from 'vue'

interface Props {
  nivel: 1 | 2 | 3
  ancora: string
}

export const TituloComLink: FunctionalComponent<Props> = (props, { slots }) =>
  h(`h${props.nivel}`, { id: props.ancora }, [
    h('a', { href: `#${props.ancora}` }, slots.default?.()),
  ])

TituloComLink.props = ['nivel', 'ancora']
```

É um **componente funcional**: uma função, sem estado próprio. Ele é usado como qualquer outro:

```vue PaginaDeAjuda.vue
<script setup lang="ts">
import { TituloComLink } from './TituloComLink'
</script>

<template>
  <TituloComLink :nivel="2" ancora="rega">Rega</TituloComLink>
</template>
```

```html Resultado
<h2 id="rega"><a href="#rega">Rega</a></h2>
```

## Com estado

O `setup` pode devolver **uma função** no lugar do template:

```ts ContadorDeMudas.ts
import { defineComponent, h, ref } from 'vue'

export default defineComponent({
  props: { nome: { type: String, required: true } },
  setup(props) {
    const quantidade = ref(0)
    return () =>
      h('button', { onClick: () => quantidade.value++ }, `${props.nome}: ${quantidade.value}`)
  },
})
```

> [!nao] Devolver o h direto
>
> `return h('button', …)` não desenha nada, e o console avisa: *setup() should not return VNodes directly*. O `setup` roda **uma vez só**. A **função** é que roda a cada mudança.

## Slots são funções

- **Receber**: `slots.default?.()` devolve o conteúdo que o pai mandou.
- **Entregar**: o terceiro argumento é um objeto de funções: `h(Cartao, props, { default: () => 'texto' })`.

## JSX

Com o plugin `@vitejs/plugin-vue-jsx`, dá para escrever `<button onClick={…}>` em arquivos `.tsx`. Parece o [JSX do React](/conceitos/jsx), mas é outra conversão: aqui se usa `class`, e não `className`, e o componente ainda roda uma vez só.

## Template ou função?

| Situação | Use |
| --- | --- |
| Telas em geral | Template |
| Escolher entre componentes | [`<component :is>`](/conceitos/componentes-dinamicos-no-vue) |
| Estrutura montada por uma regra (árvores, campos vindos de um JSON) | `h` ou JSX |
| Envolver ou filtrar o que veio num slot | `h` ou JSX |

> [!atencao] O que você perde
>
> Sem o template, somem os modificadores como `.prevent`, o `v-model` e as [marcas do compilador](/conceitos/como-o-vue-renderiza), que dizem ao Vue o que não precisa ser comparado. E nunca compile no navegador um template escrito por usuários: [é código](/conceitos/seguranca-no-vue).
