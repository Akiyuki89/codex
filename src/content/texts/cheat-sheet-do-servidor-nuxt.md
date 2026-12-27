> [!definicao]
>
> A cola do lado do **servidor**: o que fica em `server/`, no `nuxt.config.ts` e na publicação. Vale para o Nuxt 4.7 com o Nitro 2.

## Do arquivo à rota

| Arquivo | Responde a |
|---|---|
| `server/api/quartos.get.ts` | `GET /api/quartos` |
| `server/api/quartos.post.ts` | `POST /api/quartos` |
| `server/api/quartos/[id].delete.ts` | `DELETE /api/quartos/7` |
| `server/api/[...].ts` | qualquer outro em `/api` |
| `server/routes/saude.get.ts` | `GET /saude`, sem o `/api` |
| `server/middleware/*.ts` | roda [antes de todas](/conceitos/middleware-de-servidor-no-nuxt) |
| `server/plugins/*.ts` | roda [ao ligar](/conceitos/plugins-do-nitro) |
| `server/tasks/*.ts` | [tarefas](/conceitos/tarefas-no-nitro) |
| `server/utils/*.ts` | funções importadas sozinhas |

## Uma rota completa

```ts server/api/quartos/[id]/reservas.post.ts
import { z } from 'zod'
import {
  createError, defineHandler, getRouterParam, getValidatedQuery,
  readValidatedBody, setResponseStatus,
} from 'nuxt/server'

const Corpo = z.object({ nome: z.string().min(2), noites: z.number().int().positive() })
const Busca = z.object({ cupom: z.string().optional() })

export default defineHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const { cupom } = await getValidatedQuery(event, Busca)
  const corpo = await readValidatedBody(event, Corpo)

  if (id !== 7) throw createError({ status: 404, message: 'Quarto não encontrado' })

  event.res.headers.set('cache-control', 'no-store')
  setResponseStatus(event, 201)
  return { id, cupom, ...corpo }
})
```

```bash
curl -s -w ' %{http_code}\n' 'http://localhost:3000/api/quartos/7/reservas?cupom=mar' -H 'content-type: application/json' -d '{"nome":"Ana","noites":3}'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/quartos/7/reservas -H 'content-type: application/json' -d '{"nome":"A"}'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/quartos/9/reservas -H 'content-type: application/json' -d '{"nome":"Ana","noites":3}'
```

```text Resposta
{"id":7,"cupom":"mar","nome":"Ana","noites":3} 201
400
404
```

## De onde vem cada função

| De `nuxt/server` | Faz |
|---|---|
| `getRouterParam(event, 'id')` | parte do endereço |
| `getQuery`, `getValidatedQuery` | o que vem depois do `?` |
| `readBody`, `readValidatedBody` | o [corpo](/conceitos/ler-a-requisicao-no-nuxt) do pedido |
| `event.req.headers.get('x')` | cabeçalho recebido |
| `event.req.formData()` | [arquivos](/conceitos/upload-de-arquivos-no-nuxt) enviados |
| `getCookie`, `setCookie`, `deleteCookie` | cookies |
| `setResponseStatus`, `event.res.headers.set` | status e cabeçalho da resposta |
| `sendRedirect(event, '/x', 302)` | desvio, com `return` |
| `createError({ status, message, data })` | [erro](/conceitos/erros-na-api-do-nuxt), com `throw` |
| `useSession(event)` | [sessão](/conceitos/sessoes-no-nuxt) em cookie selado |
| `useRuntimeConfig()` | [configuração](/conceitos/runtime-config) |

| De `nitropack/runtime` | Faz |
|---|---|
| `useStorage('data')` | [guardar chave e valor](/conceitos/storage-no-nitro) |
| `useDatabase()` | [SQL](/conceitos/banco-de-dados-no-nuxt), experimental |
| `defineCachedEventHandler`, `defineCachedFunction` | [cache](/conceitos/cache-no-nitro) |
| `defineNitroPlugin` | plugin do servidor |
| `defineTask`, `runTask` | tarefas |

| De `h3` | Faz |
|---|---|
| `defineWebSocketHandler` | [WebSocket](/conceitos/tempo-real-no-nuxt) |
| `createEventStream(event)` | envio contínuo do servidor |

## Os status que mais aparecem

| Código | Quando |
|---|---|
| 200, 201, 204 | deu certo, criou, deu certo sem corpo |
| 400 | dado inválido |
| 401 | não entrou na conta |
| 403 | entrou, mas não pode |
| 404 | não existe, ou não é da pessoa |
| 409 | conflito, como data já reservada |
| 429 | pedidos demais |
| 500 | erro nosso |

## Configuração e segredos

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    chaveDoEmail: '',
    public: { nomeDoSite: 'Vento Sul' },
  },
  nitro: {
    experimental: { tasks: true },
  },
})
```

| Chave | Variável | Quem lê |
|---|---|---|
| `chaveDoEmail` | `NUXT_CHAVE_DO_EMAIL` | só o servidor |
| `public.nomeDoSite` | `NUXT_PUBLIC_NOME_DO_SITE` | todos |
| segredo das sessões | `NUXT_APP_SECRET` | só o servidor |

## Cache de função

```ts server/utils/cambio.ts
import { defineCachedFunction } from 'nitropack/runtime'

export const cotacao = defineCachedFunction(async (moeda: string) => {
  return { moeda, em: Date.now() }
}, {
  name: 'cotacao',
  maxAge: 60 * 10,
  getKey: (moeda: string) => moeda,
})
```

```ts server/api/cotacao.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => cotacao('EUR'))
```

## Publicar

```bash
npx nuxt build
NODE_ENV=production PORT=3000 node --env-file=/etc/loja.env .output/server/index.mjs
```

| Destino | Comando |
|---|---|
| [Servidor Node](/conceitos/deploy-do-nuxt-em-servidor-node) | `nuxt build` |
| Vários núcleos | `nuxt build --target=node-cluster` |
| [Só arquivos](/conceitos/geracao-estatica-no-nuxt) | `nuxt generate` |
| [Borda](/conceitos/deploy-do-nuxt-na-borda) | `nuxt build --target=cloudflare-module` |

## Antes de publicar

- [ ] Toda entrada passa por validação.
- [ ] Toda rota privada confere sessão e dono do dado.
- [ ] Nenhum segredo dentro de `public`.
- [ ] Página privada fora das regras de cache.
- [ ] [Segurança](/conceitos/seguranca-no-nuxt): cabeçalhos e limite de pedidos.
- [ ] [Registro de erros](/conceitos/observabilidade-no-nuxt) ligado.
