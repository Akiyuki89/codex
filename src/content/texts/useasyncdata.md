> [!definicao]
>
> `useAsyncData` faz o papel do [useFetch](/conceitos/usefetch) para **qualquer função assíncrona**, e não apenas para uma URL. Ela roda no servidor, e o resultado viaja pronto para o navegador.

> [!analogia] A caixa de transporte
>
> O `useFetch` é um serviço que busca encomendas em um endereço. O `useAsyncData` é **a caixa com etiqueta**: você põe dentro o que quiser, vindo de onde for, escreve um nome por fora, e ela chega inteira do outro lado.

```animacao
caixa-com-etiqueta-nuxtjs
```

## Os dois lado a lado

```ts Quase a mesma coisa
await useFetch('/api/quartos')
await useAsyncData('quartos', () => $fetch('/api/quartos'))
```

O primeiro argumento é a **chave**, o nome dos dados. O segundo é a função, chamada de *handler*. O retorno é igual: `data`, `status`, `error`, `refresh` e `clear`.

## Juntar vários pedidos

Uma página que precisa de duas respostas pode pedir as duas ao mesmo tempo:

```ts server/api/quarto.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ nome: 'Suíte Mar', preco: 420 }))
```

```ts server/api/avaliacoes.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => [{ nota: 5 }, { nota: 4 }])
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data } = await useAsyncData('ficha-mar', async (_nuxtApp, { signal }) => {
  const [quarto, avaliacoes] = await Promise.all([
    $fetch('/api/quarto', { signal }),
    $fetch('/api/avaliacoes', { signal }),
  ])
  const media = avaliacoes.reduce((s, a) => s + a.nota, 0) / avaliacoes.length
  return { ...quarto, media }
})
</script>

<template>
  <p v-if="data">{{ data.nome }}, nota {{ data.media }}</p>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Suíte Mar, nota 4.5</p>
```

> [!sim] Promise.all
>
> Os dois pedidos correm juntos. Dois `await useFetch` seguidos fariam fila: o segundo só começa quando o primeiro termina.

> [!sim] signal
>
> É o aviso de cancelamento. Se a pessoa sair da página ou houver um `refresh`, o Nuxt cancela os pedidos antigos.

## Quando ele é a escolha certa

- a biblioteca do seu CMS ou banco tem funções próprias, como `cms.buscar('quartos')`;
- você quer juntar respostas ou fazer uma conta antes de guardar;
- os dados não vêm de HTTP.

## Cookies do visitante

No servidor, `useFetch` repassa os cookies da pessoa para as rotas do próprio site. O `$fetch` puro não repassa. Dentro de `useAsyncData`, use o `useRequestFetch`:

```vue app/pages/conta.vue
<script setup lang="ts">
const pedir = useRequestFetch()
const { data } = await useAsyncData('conta', () => pedir('/api/conta'))
</script>

<template>
  <p>Cidade guardada: {{ data?.cidade }}</p>
</template>
```

```ts server/api/conta.get.ts
import { defineHandler, getCookie } from 'nuxt/server'

export default defineHandler((event) => ({ cidade: getCookie(event, 'cidade') ?? 'nenhuma' }))
```

```bash
curl -s --cookie 'cidade=Paraty' http://localhost:3000/conta | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Cidade guardada: Paraty</p>
```

> [!nao] Só para endereços de confiança
>
> `useRequestFetch` manda os cookies para qualquer URL que você passar. Para uma API de terceiros, use `$fetch`.

## callOnce: fazer, e não buscar

O handler deve apenas devolver dados. Ele não é lugar para gravar numa loja do Pinia ou registrar uma visita, porque pode rodar de novo. Para executar algo **uma vez**, no servidor ou no navegador, existe o `callOnce`:

```vue app/pages/tarifas.vue
<script setup lang="ts">
const tarifas = useState<number[]>('tarifas', () => [])

await callOnce(async () => {
  tarifas.value = [310, 420]
})
</script>

<template>
  <p>{{ tarifas.length }} tarifas</p>
</template>
```

> [!atencao] Devolva sempre algo
>
> Se o handler devolver `undefined` ou `null`, o Nuxt pode entender que faltou o dado e pedir de novo no navegador. Sem resultado, devolva `[]` ou `{}`.
