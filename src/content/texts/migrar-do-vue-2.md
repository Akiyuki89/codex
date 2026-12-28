> [!definicao]
>
> Migrar é levar um projeto do **Vue 2** para o **Vue 3**. O Vue 2 chegou ao fim da vida em 31 de dezembro de 2023: não recebe mais **nem correções de segurança**.

> [!analogia] Trocar a fiação morando na casa
>
> Ninguém derruba a casa para trocar os fios. Desliga-se **um cômodo por vez**, testa-se a luz, passa-se ao próximo. E, antes de tudo, confere-se se a geladeira aceita a tomada nova. As bibliotecas são a geladeira.

```animacao
fiacao-por-comodo-vuejs
```

## A ordem que evita susto

**Um cômodo por vez**

```fluxo
Escrever testes dos caminhos principais
Conferir se cada biblioteca tem versão para Vue 3
Subir para o Vue 2.7
Trocar Vue CLI por Vite
Entrar no Vue 3 com o pacote de compatibilidade
Resolver aviso por aviso
Remover a compatibilidade
```

A **2.7** já traz a Composition API e o `<script setup>`. Dá para modernizar muita coisa **antes** do salto.

## O que mudou no código

| Vue 2 | Vue 3 |
| --- | --- |
| `new Vue({ render: h => h(App) })` | [`createApp(App)`](/conceitos/createapp-no-vue) |
| `Vue.use(x)`, para todos | `app.use(x)`, só naquela aplicação |
| `Vue.set(obj, 'a', 1)` | `obj.a = 1` |
| `v-model` com `value` e `input` | `modelValue` e `update:modelValue` |
| `:titulo.sync="t"` | [`v-model:titulo="t"`](/conceitos/v-model-em-componentes) |
| `beforeDestroy`, `destroyed` | `beforeUnmount`, `unmounted` |
| `@click.native` | `@click`: o que não é declarado em `emits` vai para o elemento |
| `$listeners` | Junto com `$attrs` |
| `{{ preco \| moeda }}` (filtros) | Uma função: `{{ moeda(preco) }}` |
| `this.$on`, barramento de eventos | [Pinia](/conceitos/pinia) ou [provide e inject](/conceitos/provide-e-inject) |
| Classe `.x-enter` | `.x-enter-from`, e `.x-leave` virou `.x-leave-from` |

## As mudanças silenciosas

Estas não dão erro, só se comportam diferente:

- **`v-if` com `v-for` no mesmo elemento**: antes, o `v-for` vinha primeiro. Agora é o `v-if`, que não enxerga a variável da lista. Filtre com [computed](/conceitos/computed-no-vue).
- **`watch` numa lista**: só dispara se a lista for **trocada**. Para um `push`, use `deep: true`.
- **Classe de transição** antiga: a animação some, sem aviso.

## O pacote de compatibilidade

O **`@vue/compat`** é o Vue 3 que ainda aceita boa parte dos hábitos do 2 e **avisa no console** cada um que você usa. Cada aviso tem um código, e você os zera um a um. É uma ponte: tire no fim.

## Os vizinhos

| Antes | Agora |
| --- | --- |
| Vuex | [Pinia](/conceitos/pinia) |
| Vue Router 3 | [Vue Router](/conceitos/vue-router) atual |
| Vue CLI | Vite, com o [create-vue](/conceitos/primeiro-projeto-vue) |
| Vetur, no editor | Extensão oficial *Vue* |
| Vue Test Utils 1 | Versão 2 |

O Vuex 4 funciona no Vue 3. Então a troca pelo Pinia pode ficar para **depois**.

## E se for grande demais?

> [!sim] Trecho por trecho
>
> Ponha o Vue 3 em páginas novas e o 2 nas antigas, cada um no seu endereço, até o antigo acabar.

> [!nao] Reescrever tudo em segredo
>
> Meses sem entregar nada, e o sistema antigo continua mudando enquanto isso.

> [!atencao] A biblioteca que parou
>
> Um componente visual sem versão para Vue 3 costuma ser o maior custo. Descubra isso na **primeira semana**, e não depois de converter duzentos arquivos.
