> [!definicao]
>
> **`createApp`** cria a **aplicação**: o objeto que guarda o componente raiz e as configurações válidas para o projeto inteiro. O **`mount`** a coloca dentro de um elemento da página.

> [!analogia] Montar a barraca na feira
>
> Primeiro você escolhe **qual barraca** vai abrir. Depois instala o que ela precisa: a **balança**, a **maquininha**, a **lona**. Só então a arma **no lugar marcado**. Ninguém instala a balança com a fila já formada.

```animacao
barraca-da-feira-vuejs
```

## O arquivo main.ts, crescido

```ts main.ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
```

Em três tempos:

1. **`createApp(App)`** cria a aplicação com o componente raiz.
2. **`app.use(...)`** instala complementos. São os [plugins](/conceitos/plugins-do-vue).
3. **`app.mount('#app')`** procura o elemento com `id="app"` e desenha ali.

## O que a aplicação oferece

| Método | Serve para |
| --- | --- |
| `app.use(plugin)` | Instalar um complemento |
| `app.component('Nome', X)` | Deixar um componente disponível em todo lugar |
| `app.directive('nome', d)` | Registrar uma [diretiva própria](/conceitos/diretivas-personalizadas-no-vue) |
| `app.provide(chave, valor)` | [Oferecer um dado](/conceitos/provide-e-inject) a todos os componentes |
| `app.config.errorHandler` | Receber os [erros](/conceitos/erros-no-vue) que ninguém tratou |
| `app.unmount()` | Desmontar tudo |

Os quatro primeiros devolvem a própria aplicação, então podem ser encadeados:

```ts encadeado.ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

createApp(App).use(createPinia()).use(router).mount('#app')
```

## Dados para o componente raiz

O segundo argumento vira as props do componente raiz. É útil quando o servidor entrega a página e você quer passar algo para o Vue:

```ts pagina-antiga.ts
import { createApp } from 'vue'
import AvisoLoja from './AvisoLoja.vue'

createApp(AvisoLoja, { texto: 'Frete grátis hoje' }).mount('#aviso')
```

```vue AvisoLoja.vue
<script setup lang="ts">
defineProps<{ texto: string }>()
</script>

<template>
  <p class="aviso">{{ texto }}</p>
</template>
```

## Mais de uma na mesma página

Num site feito com outra tecnologia, você pode ter várias aplicações pequenas, cada uma no seu canto. Elas não se enxergam: plugins e componentes globais de uma **não valem** na outra.

## O erro mais comum

Chamar `mount` antes de `use`. A tela é desenhada na hora do `mount`, e nesse momento o Router ainda não existe.

> [!nao] Ordem errada
>
> `app.mount('#app')` e só depois `app.use(router)`.

> [!sim] Ordem certa
>
> Instale tudo e deixe o `mount` na **última linha**.

> [!atencao] O que mount devolve
>
> `app.mount()` **não** devolve a aplicação, e sim o componente raiz já montado. Por isso `const app = createApp(App).mount('#app')` guarda a coisa errada, e `app.use` deixa de existir.
