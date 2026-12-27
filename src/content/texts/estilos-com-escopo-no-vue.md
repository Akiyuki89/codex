> [!definicao]
>
> **`<style scoped>`** faz o CSS valer **só para os elementos daquele componente**. O Vue põe uma marca neles e acrescenta a mesma marca aos seletores.

> [!analogia] Os uniformes da escola
>
> Duas turmas têm camiseta azul, e o professor grita “azuis, sentem!”. Senta a escola inteira. Se cada turma tiver um **número nas costas**, ele grita “azuis **da 7**”, e só a turma certa obedece. O `scoped` costura esse número.

```animacao
numero-nas-costas-vuejs
```

## O que ele faz

```vue PrecoEmDestaque.vue
<template>
  <p class="preco">R$ 35</p>
</template>

<style scoped>
.preco {
  color: green;
}
</style>
```

No navegador, vira algo assim (o código muda em cada componente):

```html No navegador
<p class="preco" data-v-7ba5bd90>R$ 35</p>
```

```css No CSS final
.preco[data-v-7ba5bd90] {
  color: green;
}
```

Outro componente pode ter a própria classe `.preco`, vermelha, e os dois convivem.

## Sem scoped

Um `<style>` comum vale para a **página inteira**. Use em um lugar só: um arquivo de estilos gerais, importado no `main.ts`, com fontes, cores e ajustes de base. Um componente pode ter os dois blocos.

## A fronteira com o filho

O pai consegue estilizar o **elemento de fora** do filho, porque ele recebe as duas marcas. Isso serve para posicionar: margem, largura, lugar na grade. O que está **dentro** do filho fica fora do alcance.

Quando não há saída, por exemplo com um componente de outra biblioteca, use `:deep`:

```vue AreaDeTexto.vue
<script setup lang="ts">
const conteudo = '<p>Regue <a href="/dicas">pela manhã</a>.</p>'
</script>

<template>
  <div class="texto" v-html="conteudo"></div>
</template>

<style scoped>
.texto :deep(a) {
  text-decoration: underline;
}
</style>
```

O mesmo vale para o que entra por `v-html`: aquele HTML não passou pelo compilador, então não tem a marca.

| Seletor | Alcança |
| --- | --- |
| `:deep(a)` | Elementos dentro de um filho ou do `v-html` |
| `:slotted(p)` | O conteúdo que o pai pôs no [slot](/conceitos/slots-no-vue) |
| `:global(body)` | A página inteira, só para aquela regra |

> [!nao] :deep por todo lado
>
> Se o pai vive mexendo por dentro do filho, falta uma [prop](/conceitos/props-no-vue) de aparência ou uma [variável CSS](/conceitos/variaveis-css) no filho.

## Um dado do script dentro do CSS

```vue BarraDeLuz.vue
<script setup lang="ts">
import { ref } from 'vue'

const luz = ref(40)
</script>

<template>
  <input v-model="luz" type="range" aria-label="Luz" />
  <div class="barra"></div>
</template>

<style scoped>
.barra {
  height: 8px;
  width: v-bind("luz + '%'");
  background: gold;
}
</style>
```

O Vue cria uma [variável CSS](/conceitos/variaveis-css) no elemento e a atualiza quando `luz` muda. Expressões com conta vão entre aspas.

## CSS Modules

Outra forma de evitar choque de nomes: com `<style module>`, cada classe ganha um nome único, e você a usa pelo objeto `$style`:

```vue SeloModular.vue
<template>
  <span :class="$style.selo">Novo</span>
</template>

<style module>
.selo {
  font-weight: bold;
}
</style>
```

| | `scoped` | `module` |
| --- | --- | --- |
| No template | `class="selo"` | `:class="$style.selo"` |
| Isolamento | Por atributo | Pelo nome da classe |
| Atinge o elemento de fora do filho | Sim | Não |

Escolha um para o projeto. O `scoped` é o mais comum em Vue.

> [!atencao] Prefira classes a tags
>
> Em `scoped`, um seletor como `p` vira `p[data-v-…]`, mais lento de procurar que uma classe em páginas muito grandes. Além disso, a classe diz para que serve.
