> [!definicao]
>
> O Nuxt traz três formas de buscar dados. **`$fetch`** faz o pedido e pronto. **`useFetch`** faz o pedido e leva a resposta do servidor para o navegador, sem repetir. **`useAsyncData`** faz o mesmo que o `useFetch` com qualquer função sua.

> [!analogia] A compra da semana
>
> Antes de abrir a pousada, alguém vai à feira e deixa tudo na cozinha: é o `useFetch`, a compra do que a casa **precisa para abrir**. Se um hóspede pede um limão às dez da noite, alguém vai buscar na hora: é o `$fetch`. Ir à feira de manhã e, ao abrir a porta, ir de novo comprar as mesmas coisas seria trabalho jogado fora. É isso que acontece com `$fetch` no lugar errado.

```animacao
compra-da-semana-nuxtjs
```

## O problema: o pedido em dobro

O código do `setup` roda no servidor e depois roda de novo no navegador ([renderização universal](/conceitos/renderizacao-universal)). Um pedido solto ali acontece **duas vezes**. Para ver isso, uma rota que conta as visitas:

```ts server/api/contador.get.ts
import { defineHandler } from 'nuxt/server'

let pedidos = 0

export default defineHandler(() => {
  pedidos++
  return { pedidos }
})
```

```vue app/pages/errado.vue
<script setup lang="ts">
// roda no servidor E no navegador
const contador = await $fetch('/api/contador')
</script>

<template>
  <p>Pedidos: {{ contador.pedidos }}</p>
</template>
```

O servidor escreve "Pedidos: 1" no HTML. O navegador pede outra vez, recebe 2 e troca o número. São dois pedidos e um [erro de hidratação](/conceitos/hidratacao-no-nuxt).

## A solução

```vue app/pages/certo.vue
<script setup lang="ts">
const { data: contador } = await useFetch('/api/contador')
</script>

<template>
  <p>Pedidos: {{ contador?.pedidos }}</p>
</template>
```

O servidor busca uma vez e guarda a resposta no [payload](/conceitos/payload-do-nuxt). O navegador lê de lá.

## Qual usar

```ramos
Quando o pedido acontece?
- Ao abrir a página, para uma URL -> useFetch
- Ao abrir a página, com uma função sua -> useAsyncData
- Depois de um clique ou envio -> $fetch
```

| Situação | Ferramenta |
|---|---|
| Lista de quartos na página inicial | `useFetch('/api/quartos')` |
| Quartos e avaliações juntos | `useAsyncData` com `Promise.all` |
| Biblioteca de um CMS, que não aceita URL | `useAsyncData` |
| Botão "Reservar" | `$fetch` com `method: 'POST'` |
| Rota do servidor chamando outra API | `$fetch` |

## O $fetch em uma ação

```vue app/pages/index.vue
<script setup lang="ts">
const aviso = ref('')

async function contar() {
  const r = await $fetch('/api/contador')
  aviso.value = `Foram ${r.pedidos} pedidos`
}
</script>

<template>
  <button @click="contar">Contar</button>
  <p>{{ aviso }}</p>
</template>
```

Aqui não há risco de repetir: a função só roda quando a pessoa clica, e clique só existe no navegador.

## O que o $fetch faz a mais que o fetch

- já devolve o JSON convertido, sem `await resposta.json()`;
- lança um erro quando o status é 4xx ou 5xx, o que o `fetch` não faz;
- aceita um objeto em `body` e o transforma em JSON;
- conhece as rotas de `server/api` e completa o tipo da resposta;
- no servidor, chama a rota interna direto, sem passar pela rede.

> [!atencao] Aprenda na ordem
>
> Comece por [useFetch](/conceitos/usefetch), que resolve a maior parte dos casos. Vá para [useAsyncData](/conceitos/useasyncdata) quando ele não couber.
