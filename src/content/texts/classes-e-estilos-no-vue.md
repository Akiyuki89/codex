> [!definicao]
>
> O Vue dá um tratamento especial a **`:class`** e **`:style`**: além de texto, eles aceitam **objetos** e **listas**. Assim você liga e desliga estilos conforme os dados.

> [!analogia] As luzes da mesa de som
>
> Cada canal da mesa tem uma luzinha. Microfone ligado, luz **acesa**. Microfone mudo, luz **apagada**. O objeto do `:class` é esse painel: à esquerda o nome da luz, à direita **se ela está acesa**.

```animacao
luzes-da-mesa-vuejs
```

## Objeto: esta classe, se…

```vue ItemDaLista.vue
<script setup lang="ts">
import { ref } from 'vue'

const regada = ref(true)
const urgente = ref(false)
</script>

<template>
  <li class="item" :class="{ regada: regada, urgente: urgente }">Jiboia</li>
</template>
```

```html Resultado
<li class="item regada">Jiboia</li>
```

- **`regada`** é verdadeiro: a classe entrou.
- **`urgente`** é falso: ficou de fora.
- **`item`**, do `class` comum, está sempre lá. Os dois se somam.

Se o nome da classe tem hífen, ponha aspas: `{ 'esta-seca': seca }`.

## Lista: escolher entre opções

```vue SeloDeEstoque.vue
<script setup lang="ts">
import { ref } from 'vue'

const estoque = ref(2)
</script>

<template>
  <span :class="['selo', estoque > 0 ? 'selo-ok' : 'selo-falta']">
    {{ estoque > 0 ? 'Disponível' : 'Esgotado' }}
  </span>
</template>
```

```html Selo
<span class="selo selo-ok">Disponível</span>
```

A lista também aceita objetos dentro dela: `['selo', { novo: ehNovo }]`.

## Muitas variações: um mapa

Quando há vários estados, um objeto no script fica mais legível que ternários em fila:

```vue AvisoDaLoja.vue
<script setup lang="ts">
import { ref } from 'vue'

type Tipo = 'info' | 'sucesso' | 'erro'

const classes: Record<Tipo, string> = {
  info: 'aviso-azul',
  sucesso: 'aviso-verde',
  erro: 'aviso-vermelho',
}

const tipo = ref<Tipo>('sucesso')
</script>

<template>
  <p :class="classes[tipo]">Pedido recebido</p>
</template>
```

Com o tipo, esquecer uma das cores vira erro no editor.

## :style, para valores que variam muito

Uma barra de umidade pode ter qualquer largura de 0 a 100. Não dá para criar cem classes:

```vue BarraDeUmidade.vue
<script setup lang="ts">
import { ref } from 'vue'

const umidade = ref(60)
</script>

<template>
  <div class="barra" :style="{ width: umidade + '%', backgroundColor: 'green' }"></div>
</template>
```

```html Barra
<div class="barra" style="width: 60%; background-color: green;"></div>
```

As propriedades vão em *camelCase*: `backgroundColor` no lugar de `background-color`.

## Qual usar

| Situação | Use |
| --- | --- |
| Ligado ou desligado | `:class` com objeto |
| Uma entre várias aparências | `:class` com mapa |
| Um número que varia sem parar | `:style` |
| Cor ou medida usada em muitos pontos do CSS | [v-bind no CSS](/conceitos/estilos-com-escopo-no-vue) |

> [!nao] Montar o nome da classe em pedaços
>
> `:class="'aviso-' + tipo"` funciona, mas ninguém acha essa classe com a busca do editor. E ferramentas como o Tailwind [não a enxergam](/conceitos/deteccao-de-classes-no-tailwind).

> [!atencao] Classe num componente
>
> Em `<CartaoPlanta class="destaque" />`, a classe vai para o elemento de fora do componente e se **soma** às que ele já tem. Veja [atributos herdados](/conceitos/atributos-herdados-no-vue).
