> [!definicao]
>
> Um **cookie** é um texto pequeno que o servidor entrega e o navegador devolve em todo pedido seguinte. Uma **sessão** usa isso para lembrar da pessoa: os dados ficam no servidor, e o cookie carrega apenas o **número** que leva até eles.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe uma **ficha com um número**. O casaco fica lá dentro. Na saída, mostra a ficha e o recebe de volta. Quem olhar a sua ficha não descobre nada sobre o casaco. Mas quem **roubar** a ficha leva o casaco embora, e por isso ela merece cuidado.

```animacao
chapelaria-do-teatro-fastify
```

## Uma sessão funcionando

```bash
npm install @fastify/cookie @fastify/session
```

```ts servidor.ts
import cookie from '@fastify/cookie'
import session from '@fastify/session'
import Fastify from 'fastify'

declare module 'fastify' {
  interface Session {
    carrinho?: string[]
  }
}

const app = Fastify()
app.register(cookie)
app.register(session, {
  secret: process.env.SESSION_SECRET ?? '',
  cookieName: 'sessao',
  saveUninitialized: false,
  cookie: { secure: 'auto', sameSite: 'lax', maxAge: 60 * 60 * 1000 },
})

app.post<{ Params: { item: string } }>('/carrinho/:item', async (request) => {
  const carrinho = [...(request.session.carrinho ?? []), request.params.item]
  request.session.carrinho = carrinho
  return carrinho
})

app.get('/carrinho', async (request) => request.session.carrinho ?? [])

app.delete('/carrinho', async (request) => {
  await request.session.destroy()
  return { ok: true }
})

await app.listen({ port: 3000 })
```

O `curl` só lembra de cookies se você pedir: `-c` guarda num arquivo e `-b` devolve.

```bash
curl -c ana.txt -X POST http://localhost:3000/carrinho/sonho
curl -b ana.txt -X POST http://localhost:3000/carrinho/broa
curl -b ana.txt http://localhost:3000/carrinho
curl http://localhost:3000/carrinho
```

```json
["sonho"]
["sonho","broa"]
["sonho","broa"]
[]
```

O último pedido foi sem a ficha, e para o servidor é outra pessoa. O `secret` tem de ter ao menos 32 letras e vem do [ambiente](/conceitos/configuracao-no-fastify). Sem ele, o servidor não sobe.

## O que protege o cookie

```bash
curl -i -X POST http://localhost:3000/carrinho/sonho
```

```http
set-cookie: sessao=@fastify/session:v1.WyJ2WDdxcE82cTRHcEtqZm5NZEhib2tmX0hEMk5SMHRYcCIsInZYN3FwTzZxNEdwS2pmbk1kSGJva2ZfSEQyTlIwdFhwIl0.C6Xe6H2L70tHlqAd73+UnnGJKS/nakNMKn5S2kqpIK0; Path=/; Expires=Sun, 27 Dec 2026 22:51:08 GMT; HttpOnly; SameSite=Lax
```

| Atributo | O que faz |
| --- | --- |
| `HttpOnly` | O JavaScript da página não consegue ler. Já vem ligado |
| `Secure` | Só viaja por HTTPS. Com `'auto'`, vale quando o pedido é HTTPS |
| `SameSite=Lax` | Não vai em `POST` feito por outro site |
| `Expires` | Quando o navegador joga fora |

O valor vai **assinado** com o `secret`. Trocar uma letra nele faz a sessão não ser encontrada. E o `saveUninitialized: false` evita criar sessão para quem só passou olhando.

> [!nao] O cookie não aparece em produção
>
> Atrás de um proxy, o Fastify recebe HTTP comum e acha que a conexão não é segura. Com `secure: true`, ele não manda o cookie. A saída é o [trustProxy](/conceitos/proxy-reverso-no-fastify).

## Onde os casacos ficam

A loja padrão é a **memória do processo**. Ela some a cada reinício, cresce sem parar e não é vista por um segundo servidor. A documentação do plugin avisa: não use em produção.

O usual é o [Redis](/conceitos/redis-com-nodejs), por meio da opção `store`. Um detalhe pega muita gente: as lojas feitas para o Express não encaixam direto. Além de `get`, `set` e `destroy`, este plugin exige o método `compareAndSet`, que impede um pedido atrasado de ressuscitar uma sessão encerrada.

## Três jeitos de lembrar

| | Onde ficam os dados | Encerrar na hora |
| --- | --- | --- |
| `@fastify/session` | Na loja do servidor | Sim, basta apagar |
| `@fastify/secure-session` | No cookie, **cifrados** | Não, sem guardar algo à parte |
| [JWT](/conceitos/jwt-no-fastify) | No token, à vista e assinados | Não, sem guardar algo à parte |

Para um site com login, a primeira costuma ser a melhor escolha: o cookie é curto, e sair é sair de verdade.

> [!sim] Um cookie comum
>
> Para guardar o tema escuro, não é preciso sessão. O `reply.setCookie('tema', 'escuro', { path: '/' })` cria, e o `request.cookies.tema` lê. Ele pode ser mudado pelo visitante, então não guarde ali nada que dê permissão.

> [!atencao] maxAge em duas medidas
>
> Na opção `cookie` do `@fastify/session`, o `maxAge` é em **milissegundos**. No `setCookie` do `@fastify/cookie`, é em **segundos**. Trocar um pelo outro dá um cookie que dura mil vezes mais, ou mil vezes menos.
