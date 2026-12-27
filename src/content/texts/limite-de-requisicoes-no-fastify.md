> [!definicao]
>
> O **@fastify/rate-limit** conta quantos pedidos cada cliente fez num período e recusa o que passar do combinado, com o status **429**. Isso segura robôs que testam senhas, programas com defeito que repetem sem parar e quem quer copiar o site inteiro.

> [!analogia] O brigadeiro da festa
>
> A mesa tem um bilhete: **dois por criança**. Quem chega pela terceira vez ouve "agora espera um pouco". Não é castigo. É para sobrar para todos. Sem o bilhete, os três primeiros comeriam a bandeja, e os outros vinte ficariam olhando.

```animacao
brigadeiro-da-festa-fastify
```

## Três por minuto

```bash
npm install @fastify/rate-limit
```

```ts servidor.ts
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'

const app = Fastify()
await app.register(rateLimit, { max: 100, timeWindow: '1 minute' })

app.get('/produtos', async () => ['Sonho'])

app.post('/login', {
  config: { rateLimit: { max: 2, timeWindow: '15 minutes' } },
}, async () => ({ ok: true }))

app.setNotFoundHandler({ preHandler: app.rateLimit() }, async (_request, reply) =>
  reply.code(404).send({ erro: 'Página não encontrada' }))

await app.listen({ port: 3000 })
```

O `/login` tem o próprio limite. O resto usa o geral, de cem por minuto.

```bash
for i in 1 2 3; do curl -X POST http://localhost:3000/login; done
```

```json
{"ok":true}
{"ok":true}
{"statusCode":429,"error":"Too Many Requests","message":"Rate limit exceeded, retry in 15 minutes"}
```

A terceira tentativa foi recusada antes de chegar à rota. Os cabeçalhos contam a situação ao cliente:

```bash
curl -i -X POST http://localhost:3000/login
```

```http
HTTP/1.1 429 Too Many Requests
x-ratelimit-limit: 2
x-ratelimit-remaining: 0
x-ratelimit-reset: 900
retry-after: 900
```

O `retry-after` diz quantos segundos esperar. Um cliente educado o respeita.

## O await que não pode faltar

O plugin prende o limite em cada rota **no momento em que ela é declarada**. Sem o `await`, as rotas nascem antes dele, e nada é limitado, sem nenhum aviso:

```ts sem-await.ts
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'

const app = Fastify()
app.register(rateLimit, { max: 1, timeWindow: '1 minute' })
app.get('/', async () => 'ok')

for (let i = 0; i < 3; i++) console.log((await app.inject('/')).statusCode)
```

```bash
node sem-await.ts
```

```text
200
200
200
```

Dois 200 a mais do que devia. Rotas declaradas **dentro de outro plugin** não têm esse problema, porque ele só carrega depois. É a [ordem de carregamento](/conceitos/ordem-de-carregamento-no-fastify) mais uma vez.

## Quem é "um cliente"

Por padrão, é o **endereço IP**. Duas situações atrapalham:

| Situação | O que acontece | Saída |
| --- | --- | --- |
| Há um proxy na frente | Todos têm o IP do proxy e dividem o limite | [trustProxy](/conceitos/proxy-reverso-no-fastify) |
| Uma escola com um IP só | Mil alunos contam como um | Contar por usuário logado |

A opção `keyGenerator` diz o que contar. Para o limite por usuário, ele precisa já estar identificado, então a contagem muda de momento:

```ts
await app.register(rateLimit, {
  max: 300,
  hook: 'preHandler',
  keyGenerator: (request) => request.usuario?.id ?? request.ip,
})
```

> [!nao] Não conte por um cabeçalho qualquer
>
> Um `keyGenerator` que lê `x-forwarded-for` direto deixa o cliente inventar um valor novo a cada pedido, e o limite deixa de existir.

## Mais de um servidor

A contagem fica na memória do processo. Com quatro processos, o limite real é quatro vezes maior, e zera a cada publicação. Passe uma conexão do `ioredis` na opção `redis`, e todos contam no mesmo lugar. Com `skipOnError: true`, uma queda do Redis deixa os pedidos passarem em vez de derrubar o site.

> [!sim] No login, dois limites
>
> Um por IP pega o robô que testa mil senhas. Um **por e-mail** pega o que testa a mesma conta a partir de mil endereços. O segundo se faz com `keyGenerator` lendo o e-mail do corpo, no `preHandler`.

> [!atencao] Não segura uma avalanche
>
> O pedido recusado já chegou ao Node e já custou algo. Contra um ataque de milhões de pedidos, a defesa fica antes: na CDN ou no serviço de proteção da hospedagem.
