> [!definicao]
>
> Este artigo reúne os tropeços mais frequentes de quem começa no Nuxt: a **mensagem**, a **causa** e o **conserto**.

> [!analogia] Os sintomas no consultório
>
> Febre não é a doença, é o sinal. O médico experiente ouve "dói aqui quando faço isto" e já sabe onde procurar. Com as mensagens do Nuxt é igual: poucas causas explicam quase todas elas.

```animacao
consultorio-nuxtjs
```

## A primeira pergunta

```ramos
Onde a mensagem apareceu?
No terminal: rodou no servidor
No console do navegador: rodou no navegador
Nos dois: a página foi montada nos dois lugares e eles discordam
```

## O servidor e o navegador discordam

```text Console
Hydration text content mismatch
  - rendered on server: 0.302300280037325
  - expected on client: 0.35627532379165205
Hydration completed but contains mismatches.
```

O HTML veio com um valor e o navegador calculou outro. Causas comuns: sorteio, hora atual, `localStorage`, tamanho da janela.

```vue app/pages/index.vue
<script setup lang="ts">
const sorteio = useState('sorteio', () => Math.floor(Math.random() * 100))
const largura = ref<number>()

onMounted(() => {
  largura.value = window.innerWidth
})
</script>

<template>
  <main>
    <p>Número da sorte: {{ sorteio }}</p>
    <p>{{ largura ? `Janela com ${largura} pixels` : 'Medindo a janela' }}</p>
  </main>
</template>
```

- O que é **sorteado uma vez** vai em [useState](/conceitos/usestate-no-nuxt): o servidor sorteia e o navegador recebe pronto.
- O que **só existe no navegador** espera o `onMounted` ou fica dentro de [ClientOnly](/conceitos/clientonly).

## Usou o navegador no servidor

```text Terminal
TypeError (500): Cannot read properties of undefined (reading 'innerWidth')
  › 2 │ const l = window.innerWidth
```

No servidor não há `window`, `document` nem `localStorage`. A solução é a mesma: `onMounted`. Quando é uma biblioteca que faz isso, carregue-a em um plugin com final `.client.ts`.

## Chamou fora de hora

```text Terminal
[NUXT_E1001] A composable that requires access to the Nuxt instance was called
outside of a plugin, Nuxt hook, Nuxt middleware, or Vue setup function.
```

`useState`, `useRoute`, `useFetch` e outros precisam saber **de qual visita** se trata. Depois de um `await` dentro de uma função sua, essa ligação se perde:

```ts app/composables/useSaudacao.ts
export async function useSaudacao() {
  const nome = useState('nome', () => 'visitante')
  await new Promise(resolve => setTimeout(resolve, 10))
  return `Olá, ${nome.value}`
}
```

A regra: chame os composables **primeiro**, guarde em variáveis e só depois espere. Também não os chame no topo de um arquivo `.ts`, fora de qualquer função.

> [!nao] No setup pode
>
> Direto no `<script setup>`, o Nuxt refaz a ligação depois de cada `await`. A perda acontece em funções comuns.

## useFetch no clique

```text Console
[NUXT_E3003] `useAsyncData`/`useFetch` was called after the component had already mounted
fix: Use `$fetch()` for requests triggered after mount (e.g. in event handlers)
```

O `useFetch` é para os dados **da página**. Em clique e envio de formulário, use `$fetch`:

```vue app/pages/reservar.vue
<script setup lang="ts">
const recado = ref('')

async function reservar() {
  recado.value = await $fetch<string>('/api/reservas', { method: 'POST' })
}
</script>

<template>
  <button @click="reservar">{{ recado || 'Reservar' }}</button>
</template>
```

```ts server/api/reservas.post.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => 'Reserva feita')
```

O contrário também é erro: `$fetch` solto no `setup` pede duas vezes, uma no servidor e outra no navegador.

## O componente não apareceu

```text Console
[Vue warn]: Failed to resolve component: Cartao
```

O arquivo está em `components/quarto/Cartao.vue`, e a pasta entra no nome: `<QuartoCartao />`. Veja as regras em [componentes no Nuxt](/conceitos/componentes-no-nuxt).

## A rota da API deu 500 com E8012

```text Resposta da API
[NUXT_E8012] `getValidatedQuery` from `nuxt/server` was called with an h3 event.
```

A rota misturou dois jeitos: usou `defineEventHandler` sem importar e um ajudante vindo de `nuxt/server`. Importe tudo do mesmo lugar:

```ts server/api/quartos.get.ts
import { z } from 'zod'
import { defineHandler, getValidatedQuery } from 'nuxt/server'

const Filtro = z.object({ limite: z.coerce.number().default(10) })

export default defineHandler(async (event) => {
  const { limite } = await getValidatedQuery(event, Filtro)
  return { limite }
})
```

```bash
curl -s 'http://localhost:3000/api/quartos?limite=3'
```

```text Resposta
{"limite":3}
```

## Sem mensagem nenhuma

| Sintoma | Causa provável |
|---|---|
| Só aparece a tela inicial do Nuxt | o `app.vue` não tem `<NuxtPage />` |
| A tela não atualiza ao mudar um campo de `data` | `data` só reage à [troca do objeto](/conceitos/migrar-do-nuxt-3-para-o-4) |
| Um visitante vê o dado de outro | `ref` fora de função em um arquivo `.ts` |
| A chave chega vazia em produção | o servidor pronto [não lê o .env](/conceitos/deploy-do-nuxt-em-servidor-node) |
| A página filha não aparece | falta `<NuxtPage />` na [página mãe](/conceitos/rotas-aninhadas-no-nuxt) |
| Mudou o dado e o site mostra o antigo | regra de cache no [routeRules](/conceitos/route-rules) |
| O tipo não existe no editor | rode `npx nuxt prepare` |

> [!sim] O terceiro é grave
>
> Uma variável fora de função vive na memória do servidor e é **de todos**. Um nome ou um carrinho guardado ali vaza de uma pessoa para outra.

## Quando nada explica

1. Leia a mensagem inteira. A linha `fix:` já traz o conserto.
2. Confira onde rodou: terminal ou navegador.
3. Limpe o que foi gerado com `npx nuxt cleanup` e ligue de novo.
4. Tire pedaços da página até o erro sumir. O último retirado é o suspeito.
5. Desligue os módulos, um por vez.

> [!atencao] Peça ajuda bem
>
> Rode `npx nuxt info` e copie o resultado junto com a mensagem. Ele traz as versões, e é a primeira coisa que alguém vai perguntar.
