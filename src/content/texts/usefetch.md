> [!definicao]
>
> `useFetch` é a função do Nuxt para **buscar os dados que a página precisa ao abrir**. Você passa a URL. Ela pede no servidor, entrega o resultado ao navegador e devolve tudo pronto para usar no template.

> [!analogia] O garçom que acompanha a mesa
>
> Você pede um prato. O garçom não some: ele avisa que "está no fogo" (`status`), traz a comida (`data`), conta se o forno quebrou (`error`) e, se você pedir, **traz outra rodada** (`refresh`).

```animacao
garcom-da-mesa-nuxtjs
```

## O primeiro useFetch

```ts server/api/quartos.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

const quartos = [
  { id: 'mar', nome: 'Suíte Mar', preco: 420 },
  { id: 'serra', nome: 'Chalé Serra', preco: 310 },
]

export default defineHandler((event) => {
  const max = Number(getQuery(event).max ?? Infinity)
  return quartos.filter((q) => q.preco <= max)
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data: quartos, status, error, refresh } = await useFetch('/api/quartos')
</script>

<template>
  <p v-if="error">Não deu para carregar.</p>
  <ul v-else>
    <li v-for="q in quartos" :key="q.id">{{ q.nome }}: R$ {{ q.preco }}</li>
  </ul>
  <button :disabled="status === 'pending'" @click="refresh()">Atualizar</button>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<li>[^<]*</li>'
```

```text Resposta
<li>Suíte Mar: R$ 420</li>
<li>Chalé Serra: R$ 310</li>
```

Os quartos já saem no HTML. E `quartos` tem tipo: o Nuxt lê o que a rota devolve.

## O que ele devolve

| Nome | O que é |
|---|---|
| `data` | A resposta. Começa `undefined` |
| `status` | `idle`, `pending`, `success` ou `error` |
| `error` | O erro, se houve |
| `refresh()` | Pede de novo. `execute()` é a mesma função |
| `clear()` | Limpa os dados e cancela o pedido em andamento |

No `<script>`, os três primeiros são refs: use `quartos.value`. No template, o `.value` some, como em [toda ref](/conceitos/ref-no-vue).

## Parâmetros que reagem

```vue app/pages/filtro.vue
<script setup lang="ts">
const max = ref(400)
const { data: quartos } = await useFetch('/api/quartos', { query: { max } })
</script>

<template>
  <input v-model.number="max" type="number" aria-label="Preço máximo">
  <p>{{ quartos?.length }} quarto(s) até R$ {{ max }}</p>
</template>
```

Repare: vai a ref `max`, e não `max.value`. Assim o Nuxt percebe a troca e **refaz o pedido sozinho**. Com `max.value`, iria só o número 400, para sempre.

Quando o valor faz parte do caminho, passe uma função:

```vue app/pages/quartos/[id].vue
<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch(() => `/api/quartos/${route.params.id}`)
</script>

<template>
  <h1>{{ data?.nome }}</h1>
</template>
```

```ts server/api/quartos/[id].get.ts
import { defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => {
  return { nome: `Quarto ${getRouterParam(event, 'id')}` }
})
```

## Opções mais usadas

| Opção | Para que serve |
|---|---|
| `query` | Parâmetros da URL |
| `method`, `body`, `headers` | O resto do pedido |
| `key` | Nome dos dados, para [compartilhar](/conceitos/chaves-de-dados-no-nuxt) |
| `lazy: true` | Não segura a navegação. `useLazyFetch` já vem com ela |
| `server: false` | Busca só no navegador |
| `immediate: false` | Só busca quando você chamar `execute()` |
| `default` | Valor inicial de `data` |
| `timeout` | Desiste depois de tantos milissegundos |

## Erros comuns

> [!nao] Chamar no clique
>
> `useFetch` prepara dados da página e precisa estar no `setup`. Em um clique, use [$fetch](/conceitos/buscar-dados-no-nuxt).

> [!nao] Mudar um item por dentro
>
> `data` é uma ref rasa. `quartos.value[0].preco = 1` não redesenha a tela. Troque a lista inteira ou use `deep: true`.

> [!nao] Importar outro useFetch
>
> A biblioteca VueUse tem uma função com o mesmo nome. Se `data` vier como texto, confira se há um `import` dela.
