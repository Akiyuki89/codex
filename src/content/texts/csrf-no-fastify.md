> [!definicao]
>
> No **CSRF**, a pessoa está logada no seu site e visita uma página maliciosa. Essa página envia um formulário para o **seu** servidor, e o navegador anexa o cookie sozinho. O servidor vê um cookie válido e obedece. A defesa é exigir algo que só o seu próprio site sabe.

> [!analogia] A palavra-senha da escola
>
> Um desconhecido chega à escola e diz: "a mãe mandou buscar o João". Ele sabe o nome e a turma. Mas a família combinou uma **palavra-senha**, e ele não a conhece. Saber quem é o João não basta. O cookie é o nome do João, e o token é a palavra.

```animacao
palavra-senha-da-escola-fastify
```

## Primeira defesa: SameSite

Um cookie com `sameSite: 'lax'` não acompanha um `POST` que partiu de outro site. É uma palavra na [configuração da sessão](/conceitos/cookies-e-sessoes-no-fastify), e já resolve o caso comum.

Ela não basta quando:

- uma rota `GET` **muda** alguma coisa, porque o `lax` deixa passar links;
- um subdomínio seu, como `blog.padaria.test`, é invadido, pois conta como o mesmo site;
- o cookie precisa ser `none`, para funcionar dentro de outro site.

A primeira se resolve por princípio: `GET` só lê, sempre.

## Segunda defesa: o token

```bash
npm install @fastify/csrf-protection @fastify/cookie
```

```ts servidor.ts
import cookie from '@fastify/cookie'
import csrf from '@fastify/csrf-protection'
import Fastify, { type FastifyRequest } from 'fastify'

const app = Fastify()
await app.register(cookie)
await app.register(csrf, {
  cookieOpts: { path: '/', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
  getToken: (request: FastifyRequest) => request.headers['x-csrf-token'] as string,
})

app.get('/csrf', async (_request, reply) => ({ token: reply.generateCsrf() }))

app.post('/encomendas', { onRequest: app.csrfProtection }, async () => ({ ok: true }))

await app.listen({ port: 3000 })
```

O servidor guarda um segredo num cookie e entrega à página um **token** calculado a partir dele. Ao enviar, a página devolve o token num cabeçalho.

```bash
TOKEN=$(curl -s -c ana.txt http://localhost:3000/csrf | node -pe 'JSON.parse(fs.readFileSync(0)).token')
curl -b ana.txt -X POST http://localhost:3000/encomendas
curl -b ana.txt -X POST -H "x-csrf-token: $TOKEN" http://localhost:3000/encomendas
```

```json
{"statusCode":403,"code":"FST_CSRF_INVALID_TOKEN","error":"Forbidden","message":"Invalid csrf token"}
{"ok":true}
```

O primeiro pedido é o do site malicioso: o cookie foi junto, sem o token. Ele não consegue o token porque o navegador não o deixa **ler** a resposta de `/csrf`. Essa é a parte do [CORS](/conceitos/cors-no-fastify) a seu favor, e por isso a lista de origens importa.

## Na página

```js
const { token } = await fetch('/csrf').then((r) => r.json())

await fetch('/encomendas', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-csrf-token': token },
  body: JSON.stringify({ item: 'Bolo' }),
})
```

Num formulário HTML comum, sem JavaScript, o token vai num campo escondido. Nesse caso, leia `request.body._csrf` no `getToken` e use `preValidation` em vez de `onRequest`, porque o corpo ainda não foi lido no começo.

## Preciso disso?

| Como o cliente se identifica | Precisa de defesa? |
| --- | --- |
| Cookie de sessão | **Sim** |
| JWT dentro de cookie | **Sim** |
| JWT no cabeçalho `Authorization` | Não: o navegador não o envia sozinho |
| Outro servidor, com chave de API | Não |

> [!nao] Com sessão, guarde o segredo nela
>
> Se você já usa o `@fastify/session`, passe `sessionPlugin: '@fastify/session'`. O segredo fica preso à sessão da pessoa, e não num cookie solto que um subdomínio invadido poderia trocar.

> [!sim] Todas as rotas de uma vez
>
> O `app.addHook('onRequest', app.csrfProtection)` protege o plugin inteiro, inclusive os `GET`. Separe as rotas que mudam dados num [plugin próprio](/conceitos/encapsulamento-no-fastify) e ponha o hook só nele.

> [!atencao] JSON ajuda, e não basta
>
> Um formulário de outro site não consegue enviar `application/json` sem passar pelo preflight. Mas, se o seu servidor também aceita formulário ou texto puro, a porta continua aberta. Exija o token e durma melhor.
