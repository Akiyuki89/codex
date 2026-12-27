> [!definicao]
>
> Uma **rota de API** é uma função que recebe um pedido e devolve dados. No Nuxt, ela é um arquivo em `server/api/`. O **nome do arquivo** diz o endereço e o [método HTTP](/conceitos/http).

> [!analogia] Os guichês da recepção
>
> Cada guichê tem uma placa: "Consultar reservas", "Fazer reserva", "Cancelar". Você vai ao guichê do assunto, entrega o papel e recebe a resposta. A placa é o nome do arquivo, e a pessoa atrás dela é a função.

```animacao
guiches-da-recepcao-nuxtjs
```

## O nome do arquivo

| Arquivo | Atende |
|---|---|
| `server/api/reservas.get.ts` | `GET /api/reservas` |
| `server/api/reservas.post.ts` | `POST /api/reservas` |
| `server/api/reservas/[id].get.ts` | `GET /api/reservas/7` |
| `server/api/reservas/[id].delete.ts` | `DELETE /api/reservas/7` |
| `server/api/[...].ts` | Tudo em `/api` que não tenha rota |
| `server/routes/saude.get.ts` | `GET /saude`, sem o `/api` |

Sem o método no nome, o arquivo atende a todos. Prefira escrever: um `GET` nunca deveria apagar algo.

## Uma API completa

Os dados ficam em memória, para o exemplo caber aqui. Eles somem quando o servidor reinicia:

```ts server/utils/reservas.ts
export interface Reserva { id: number, nome: string, noites: number }

let proximo = 2
const lista: Reserva[] = [{ id: 1, nome: 'Ana', noites: 3 }]

export const reservas = {
  todas: () => lista,
  uma: (id: number) => lista.find((r) => r.id === id),
  criar(nome: string, noites: number) {
    const nova = { id: proximo++, nome, noites }
    lista.push(nova)
    return nova
  },
  apagar(id: number) {
    const i = lista.findIndex((r) => r.id === id)
    if (i < 0) return false
    lista.splice(i, 1)
    return true
  },
}
```

```ts server/api/reservas.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => reservas.todas())
```

```ts server/api/reservas.post.ts
import { defineHandler, readBody, setResponseStatus } from 'nuxt/server'

export default defineHandler(async (event) => {
  const corpo = await readBody<{ nome: string, noites: number }>(event)
  setResponseStatus(event, 201)
  return reservas.criar(corpo.nome, corpo.noites)
})
```

```ts server/api/reservas/[id].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => {
  const reserva = reservas.uma(Number(getRouterParam(event, 'id')))
  if (!reserva) throw createError({ status: 404, message: 'Reserva não encontrada' })
  return reserva
})
```

```ts server/api/reservas/[id].delete.ts
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server'

export default defineHandler((event) => {
  if (!reservas.apagar(Number(getRouterParam(event, 'id')))) {
    throw createError({ status: 404, message: 'Reserva não encontrada' })
  }
  setResponseStatus(event, 204)
  return null
})
```

`reservas` chega sem `import` porque está em `server/utils`.

## Experimentar no terminal

```bash
curl -s -w '\n' -X POST http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"nome":"Beto","noites":2}'
curl -s -w '\n' http://localhost:3000/api/reservas
curl -s -o /dev/null -w '%{http_code}\n' -X DELETE http://localhost:3000/api/reservas/1
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/reservas/1
```

```text Resposta
{"id":2,"nome":"Beto","noites":2}
[{"id":1,"nome":"Ana","noites":3},{"id":2,"nome":"Beto","noites":2}]
204
404
```

> [!nao] Falta conferir o que chega
>
> O `POST` acima aceita qualquer coisa, até uma reserva de menos dez noites. O próximo passo é a [validação](/conceitos/validacao-no-nuxt).

## O que devolver

| Você devolve | O navegador recebe |
|---|---|
| Objeto ou lista | JSON |
| Texto | Página de texto, tratada como HTML |
| `null` | Resposta vazia, status 204 |
| Um `Response` | Exatamente o que você montou |

Para mandar texto puro ou um arquivo, monte a resposta:

```ts server/routes/saude.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return new Response('ok', { headers: { 'content-type': 'text/plain' } })
})
```

```bash
curl -s -w '\n%{content_type}\n' http://localhost:3000/saude
```

```text Resposta
ok
text/plain
```

## Boas práticas

- Rota curta: ela lê o pedido, chama uma função de `server/utils` e responde.
- Use substantivos no plural no endereço, e deixe o verbo para o método.
- Devolva só os campos que a tela precisa. Um objeto inteiro do banco pode levar junto a senha.
