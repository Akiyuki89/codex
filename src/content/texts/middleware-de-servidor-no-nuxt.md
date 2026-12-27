> [!definicao]
>
> O **middleware de servidor** é uma função que roda em **todo pedido** que chega ao Nuxt, antes da página ou da rota de API. Serve para registrar, acrescentar cabeçalhos ou descobrir quem está pedindo.

> [!analogia] O portão da pousada
>
> Todo carro passa pelo portão, vá para o quarto, para o restaurante ou para a lavanderia. O porteiro anota a placa e põe um adesivo no vidro. **Ele não resolve o assunto da visita.** Quem atende é o balcão de cada setor, que olha o adesivo.

```animacao
portao-da-pousada-nuxtjs
```

## Dois middlewares, dois lugares

| | `app/middleware` | `server/middleware` |
|---|---|---|
| Roda quando | A pessoa troca de página | Chega qualquer pedido HTTP |
| Vê a API | Não | Sim |
| Onde roda | Servidor e navegador | Só no servidor |
| Serve para | Mandar para o login, escolher layout | Registro, cabeçalhos, identificar a pessoa |

O primeiro tem o [seu artigo](/conceitos/middleware-de-rota-no-nuxt).

## Medir e marcar cada pedido

```ts server/middleware/01.pedido.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  const id = crypto.randomUUID().slice(0, 8)
  event.context.pedidoId = id
  event.res.headers.set('x-pedido', id)
})
```

```ts server/api/quem.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => ({ pedido: event.context.pedidoId }))
```

A rota leu o que o middleware deixou em `event.context`, e a resposta leva o mesmo número no cabeçalho. Quando um hóspede reclamar de um erro, esse número acha a linha certa no [registro](/conceitos/observabilidade-no-nuxt).

> [!atencao] Diga o tipo
>
> Para o TypeScript conhecer o campo novo, declare-o uma vez:

```ts server/types/contexto.d.ts
declare module 'h3' {
  interface H3EventContext {
    pedidoId?: string
  }
}

export {}
```

## A ordem é a do nome

```arvore
server/middleware/
  01.pedido.ts      # primeiro
  02.cabecalhos.ts  # depois
```

Numere com dois dígitos. Os nomes são comparados como texto, então `10` viria antes de `2`.

## Agir só em parte do site

```ts server/middleware/02.cabecalhos.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  if (!event.url.pathname.startsWith('/api/')) return
  event.res.headers.set('cache-control', 'no-store')
})
```

```bash
curl -s -o /dev/null -D - http://localhost:3000/api/quem | grep -i 'cache-control'
```

```text Resposta
cache-control: no-store
```

## Dois cuidados que evitam dor de cabeça

> [!nao] Não devolva valor
>
> Um `return 'ok'` no middleware **vira a resposta**, e a página nunca é montada. Para barrar, lance um erro com `createError`.

> [!nao] Não proteja só pelo endereço
>
> Um `if (caminho.startsWith('/api/admin'))` parece bastar, mas o caminho que chega pode ser escrito de formas diferentes do que você previu. A conferência de permissão vai **dentro da rota**:

```ts server/utils/exigirAdmin.ts
import { createError, getRequestHeader, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'

export function exigirAdmin(event: RequestEvent) {
  const { adminToken } = useRuntimeConfig()
  if (!adminToken || getRequestHeader(event, 'authorization') !== `Bearer ${adminToken}`) {
    throw createError({ status: 401, statusText: 'Unauthorized' })
  }
}
```

```ts server/api/admin/resumo.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  exigirAdmin(event)
  return { reservas: 42 }
})
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: { adminToken: '' }, // vem de NUXT_ADMIN_TOKEN
})
```

```ini .env
NUXT_ADMIN_TOKEN=segredo-de-teste
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/admin/resumo
curl -s -w '\n' http://localhost:3000/api/admin/resumo -H 'authorization: Bearer segredo-de-teste'
```

```text Resposta
401
{"reservas":42}
```

Uma linha no começo da rota, visível para quem lê o arquivo. Para pessoas com conta, troque o token por uma [sessão](/conceitos/sessoes-no-nuxt).

> [!atencao] Quem não passa por aqui
>
> Arquivos de `public/`, redirecionamentos de [routeRules](/conceitos/route-rules) e a abertura de um WebSocket podem ser atendidos antes do middleware.
