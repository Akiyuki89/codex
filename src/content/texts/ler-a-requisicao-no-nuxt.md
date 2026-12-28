> [!definicao]
>
> Todo handler recebe um **`event`**, o objeto que representa aquele pedido. Dele saem o endereço, os parâmetros, o corpo, os cabeçalhos e os cookies. Cada parte tem uma função em `'nuxt/server'`.

> [!analogia] A carta
>
> Um pedido HTTP é uma carta. O **endereço** está no envelope, com o número da casa (parâmetro) e um bilhete ao lado (*query*). Os **selos e carimbos** são os cabeçalhos. O **papel de dentro** é o corpo, e é preciso abrir o envelope para ler. Por isso só ele pede `await`.

```animacao
carta-aberta-nuxtjs
```

## Onde está cada parte

| Parte | Exemplo | Como ler |
|---|---|---|
| Parâmetro do caminho | `/api/quartos/mar` | `getRouterParam(event, 'id')` |
| Query | `?max=400` | `getQuery(event)` |
| Corpo | JSON do `POST` | `await readBody(event)` |
| Cabeçalho | `accept-language` | `getRequestHeader(event, 'accept-language')` |
| Cookie | `moeda=USD` | `getCookie(event, 'moeda')` |
| Método | `POST` | `event.req.method` |
| Endereço inteiro | | `event.url` |

## Tudo de uma vez

```ts server/api/quartos/[id].post.ts
import {
  defineHandler, getCookie, getQuery, getRequestHeader, getRouterParam, readBody,
} from 'nuxt/server'

export default defineHandler(async (event) => {
  const corpo = await readBody<{ noites: number }>(event)
  return {
    id: getRouterParam(event, 'id'),
    query: getQuery(event),
    idioma: getRequestHeader(event, 'accept-language'),
    moeda: getCookie(event, 'moeda'),
    noites: corpo.noites,
    caminho: event.url.pathname,
  }
})
```

```bash
curl -s -w '\n' 'http://localhost:3000/api/quartos/mar?max=400&vista=mar&vista=serra' \
  -H 'accept-language: pt-BR' -H 'content-type: application/json' \
  --cookie 'moeda=USD' -d '{"noites":3}'
```

```text Resposta
{"id":"mar","query":{"max":"400","vista":["mar","serra"]},"idioma":"pt-BR","moeda":"USD","noites":3,"caminho":"/api/quartos/mar"}
```

Dois detalhes nessa resposta:

- `max` veio como `"400"`, com aspas. Query e parâmetro são **sempre texto**.
- `vista`, repetida, virou lista. Quem espera um texto precisa estar pronto para uma lista.

## Acentos no caminho

O navegador manda `/quartos/su%C3%ADte`. Peça já decodificado:

```ts server/api/nome/[nome].get.ts
import { defineHandler, getRouterParam } from 'nuxt/server'

export default defineHandler((event) => ({
  nome: getRouterParam(event, 'nome', { decode: true }),
}))
```

```bash
curl -s -w '\n' http://localhost:3000/api/nome/su%C3%ADte
```

```text Resposta
{"nome":"suíte"}
```

## Corpo: o formato importa

`readBody` lê JSON e formulário simples. Ele olha o cabeçalho `content-type`, então envie o certo. O `$fetch` já faz isso quando você passa um objeto em `body`. Para arquivos, há [outro caminho](/conceitos/upload-de-arquivos-no-nuxt).

## Responder com cabeçalho e cookie

```ts server/api/moeda.post.ts
import { defineHandler, setCookie } from 'nuxt/server'

export default defineHandler((event) => {
  event.res.headers.set('cache-control', 'no-store')
  setCookie(event, 'moeda', 'BRL', { path: '/', sameSite: 'lax', maxAge: 31536000 })
  return { ok: true }
})
```

A entrada está em `event.req`, e a saída, em `event.res`.

## Passar dados adiante

`event.context` é um objeto livre, que dura o pedido. Um [middleware](/conceitos/middleware-de-servidor-no-nuxt) descobre quem é a pessoa e deixa ali. A rota só lê.

> [!nao] Não confie no IP nem no host
>
> Com um proxy na frente, `getRequestIP` devolve o endereço do proxy. Há a opção `xForwardedFor: true`, mas ela lê um cabeçalho que qualquer cliente pode inventar. Ligue só se o seu proxy **sobrescrever** esse cabeçalho.

> [!nao] Nada do que chega é seguro
>
> Todo dado do pedido foi escrito por alguém de fora. Antes de usar, [valide](/conceitos/validacao-no-nuxt).
