> [!definicao]
>
> Um **componente** é um pedaço da interface com **marcação, lógica e estilo próprios**, usado como se fosse uma tag nova do HTML. Telas são montadas encaixando uns nos outros.

> [!analogia] Os carimbos da professora
>
> A professora tem um carimbo de estrela. Ela o fez **uma vez** e carimba em trinta cadernos. Cada estrela é independente: se um aluno pinta a dele de azul, as outras não mudam. O componente é o carimbo. Cada uso na tela é uma marca.

```animacao
carimbo-de-estrela-vuejs
```

## Criar

```vue ContadorDeRegas.vue
<script setup lang="ts">
import { ref } from 'vue'

const regas = ref(0)
</script>

<template>
  <button @click="regas++">Regas: {{ regas }}</button>
</template>
```

## Usar

```vue PaginaInicial.vue
<script setup lang="ts">
import ContadorDeRegas from './ContadorDeRegas.vue'
</script>

<template>
  <h1>Minhas plantas</h1>
  <ContadorDeRegas />
  <ContadorDeRegas />
</template>
```

Clique duas vezes no primeiro botão. Ele mostra **2**, e o segundo continua em **0**. Cada uso é uma cópia com a própria memória.

## A árvore

Componentes usam componentes, e isso forma uma árvore:

```ramos
PaginaInicial (pai)
CabecalhoDaLoja (filho)
ListaDePlantas (filho)
RodapeDaLoja (filho)
```

A conversa segue duas mãos:

| Sentido | Caminho | Assunto |
| --- | --- | --- |
| De pai para filho | Dados | [Props](/conceitos/props-no-vue) |
| De filho para pai | Avisos | [Emits](/conceitos/emits-no-vue) |
| De pai para filho | Pedaços de tela | [Slots](/conceitos/slots-no-vue) |

## Quando separar um pedaço

> [!sim] Separe
>
> Quando ele se **repete**, quando tem um nome óbvio (“cartão da planta”) ou quando o arquivo ficou grande demais para caber na cabeça.

> [!nao] Não separe ainda
>
> Um parágrafo usado uma vez só, que precisaria de oito props para funcionar. Dividir cedo demais também atrapalha.

## Global ou local

O jeito acima é o **local**: cada arquivo importa o que usa. Existe também o registro **global**, no `main.ts`:

```ts main.ts
import { createApp } from 'vue'
import PaginaInicial from './PaginaInicial.vue'
import ContadorDeRegas from './ContadorDeRegas.vue'

const app = createApp(PaginaInicial)
app.component('ContadorDeRegas', ContadorDeRegas)
app.mount('#app')
```

Depois disso, `<ContadorDeRegas />` funciona em qualquer template, sem import.

| | Local | Global |
| --- | --- | --- |
| De onde veio a tag? | O `import` responde | É preciso procurar |
| Se ninguém usa | Sai do pacote final | Vai junto do mesmo jeito |
| Tipos no editor | Automáticos | Pedem configuração |

Prefira o local. Deixe o global para uma ou duas peças de base, se deixar.

## Nomes

- **Duas palavras**, cada uma com maiúscula: `CartaoPlanta`.
- No template, a mesma escrita: `<CartaoPlanta />`.
- Sem conteúdo dentro, feche na própria tag, com a barra.

> [!atencao] Um componente pode ter várias raízes
>
> No Vue 3, o template não precisa de uma `<div>` em volta de tudo. O `PaginaInicial` acima tem três elementos soltos. No Vue 2 isso era erro, e daí vêm as divs sem função em código antigo.
