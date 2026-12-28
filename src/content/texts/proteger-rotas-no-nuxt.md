> [!definicao]
>
> Entrar na conta responde "quem é você". Falta "o que você pode". Isso é **autorização**, e no Nuxt acontece em dois lugares: na **página**, para levar ao login, e na **API**, para proteger os dados.

> [!analogia] A placa e a fechadura
>
> "Somente funcionários" na porta evita que hóspedes distraídos entrem. Quem quer entrar assim mesmo **não é parado por uma placa**. É preciso a fechadura. O middleware da página é a placa. A conferência na API é a fechadura.

```animacao
placa-e-fechadura-nuxtjs
```

Os exemplos usam o login do [artigo anterior](/conceitos/login-no-nuxt).

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-auth-utils'],
})
```

```ini .env
NUXT_APP_SECRET=troque-por-um-valor-longo-e-aleatorio-aqui
```

## Na página: a placa

```ts app/middleware/logado.ts
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo({ path: '/entrar', query: { voltar: to.fullPath } })
  }
})
```

```vue app/pages/reservas.vue
<script setup lang="ts">
definePageMeta({ middleware: 'logado' })
const { data: reservas } = await useFetch('/api/minhas-reservas')
</script>

<template>
  <ul>
    <li v-for="r in reservas" :key="r.id">{{ r.quarto }}</li>
  </ul>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/reservas
```

```text Resposta
302 http://localhost:3000/entrar?voltar=/reservas
```

> [!nao] Cuidado com o voltar
>
> Ao usar esse valor depois do login, aceite só caminhos do seu site: comece com `/`, e não com `//`. Senão, um link malicioso leva a pessoa para outro lugar logo após digitar a senha.

## Na API: a fechadura

Qualquer um chama a API sem passar pela página. Por isso, **cada rota** confere:

```ts server/utils/reservas.ts
export const reservas = [
  { id: 1, donoId: 1, quarto: 'Suíte Mar' },
  { id: 2, donoId: 2, quarto: 'Chalé Serra' },
]
```

```ts server/api/minhas-reservas.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event) // sem sessão, para aqui com 401
  return reservas.filter((r) => r.donoId === user.id)
})
```

## É dela mesmo?

O erro mais comum em sites reais: a rota confere que há **alguém** logado e esquece de conferir **de quem** é o dado. A Ana troca `/api/reservas/1` por `/2` no endereço e lê a reserva do Beto.

```ts server/api/reservas/[id].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const reserva = reservas.find((r) => r.id === Number(getRouterParam(event, 'id')))

  if (!reserva || (reserva.donoId !== user.id && user.papel !== 'equipe')) {
    throw createError({ status: 404, message: 'Reserva não encontrada' })
  }
  return reserva
})
```

Responder 404, e não 403, evita confirmar que a reserva 2 existe.

## Por papel

```ts server/utils/exigirEquipe.ts
import { createError } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'

export async function exigirEquipe(event: RequestEvent) {
  const { user } = await requireUserSession(event)
  if (user.papel !== 'equipe') throw createError({ status: 403, message: 'Área da equipe' })
  return user
}
```

```ts server/api/painel.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(async (event) => {
  await exigirEquipe(event)
  return { reservas: reservas.length }
})
```

O exemplo a seguir usa uma rota que abre a sessão da Ana, hóspede de número 1, só para o teste:

```ts server/api/teste-entrar.post.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(async (event) => {
  await setUserSession(event, { user: { id: 1, nome: 'Ana', papel: 'hospede' } })
  return { ok: true }
})
```

```ts shared/types/auth.d.ts
declare module '#auth-utils' {
  interface User { id: number, nome: string, papel: 'hospede' | 'equipe' }
}

export {}
```

```bash
curl -s -o /dev/null -w 'sem sessão: %{http_code}\n' http://localhost:3000/api/minhas-reservas
curl -s -o /dev/null -c /tmp/ana -X POST http://localhost:3000/api/teste-entrar
curl -s -w '\n' -b /tmp/ana http://localhost:3000/api/minhas-reservas
curl -s -o /dev/null -w 'reserva do Beto: %{http_code}\n' -b /tmp/ana http://localhost:3000/api/reservas/2
curl -s -o /dev/null -w 'painel: %{http_code}\n' -b /tmp/ana http://localhost:3000/api/painel
```

```text Resposta
sem sessão: 401
[{"id":1,"donoId":1,"quarto":"Suíte Mar"}]
reserva do Beto: 404
painel: 403
```

## Lista de conferência

> [!sim] Toda rota nova
>
> Pergunte: precisa de login? De quem é o dado? Qual papel pode?

> [!nao] Página privada em cache
>
> `swr` ou `prerender` em `/reservas` guardaria a página da Ana e a entregaria ao Beto. Deixe as áreas privadas fora das [routeRules](/conceitos/route-rules) de cache.

> [!nao] Esconder o botão não basta
>
> Um `v-if="user.papel === 'equipe'"` arruma a tela. A rota por trás do botão continua lá, para quem souber o endereço.
