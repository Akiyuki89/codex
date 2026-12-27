> [!definicao]
>
> O **@fastify/auth** responde a uma pergunta comum: "esta rota aceita **token ou chave**, como faço?". Você escreve uma função para cada jeito de se identificar, e o plugin as combina com **ou** e com **e**.

> [!analogia] Duas fechaduras
>
> A porta do escritório abre com o crachá **ou** com a digital: qualquer uma basta. O cofre é outra história. Precisa da chave do gerente **e** da senha do dono, juntas. As fechaduras são as mesmas peças. O que muda é a **regra** da porta.

```animacao
duas-fechaduras-fastify
```

## Uma função para cada jeito

Cada função recebe o pedido e **lança um erro** se não aceitar. As pessoas da padaria entram com [JWT](/conceitos/jwt-no-fastify). O sistema do fornecedor usa uma chave fixa:

```ts servidor.ts
import { createHash, timingSafeEqual } from 'node:crypto'
import auth from '@fastify/auth'
import jwt from '@fastify/jwt'
import sensible from '@fastify/sensible'
import Fastify, { type FastifyRequest } from 'fastify'

const app = Fastify()
await app.register(sensible)
await app.register(jwt, { secret: process.env.JWT_SECRET ?? '' })
await app.register(auth)

const resumo = (texto: string) => createHash('sha256').update(texto).digest()
const chaveCerta = process.env.CHAVE_FORNECEDOR
if (!chaveCerta) throw new Error('Defina CHAVE_FORNECEDOR')

const comToken = async (request: FastifyRequest) => {
  await request.jwtVerify()
}
const comChave = async (request: FastifyRequest) => {
  const chave = String(request.headers['x-chave'] ?? '')
  if (!timingSafeEqual(resumo(chave), resumo(chaveCerta))) {
    throw app.httpErrors.unauthorized('Chave inválida')
  }
}
const naLoja = async (request: FastifyRequest) => {
  if (request.ip !== '127.0.0.1') throw app.httpErrors.forbidden('Só de dentro da loja')
}

app.get('/estoque', {
  onRequest: app.auth([comToken, comChave]),
}, async () => ({ farinha: 50 }))

app.get('/cofre', {
  onRequest: app.auth([comToken, naLoja], { relation: 'and' }),
}, async () => ({ caixa: 1200 }))

await app.listen({ port: 3000 })
```

Com um token válido na variável `TOKEN`:

```bash
curl -H 'x-chave: farinha-boa' http://localhost:3000/estoque
curl -H "authorization: Bearer $TOKEN" http://localhost:3000/estoque
curl http://localhost:3000/estoque
curl -H 'x-chave: farinha-boa' http://localhost:3000/cofre
curl -H "authorization: Bearer $TOKEN" http://localhost:3000/cofre
```

```json
{"farinha":50}
{"farinha":50}
{"statusCode":401,"error":"Unauthorized","message":"Chave inválida"}
{"statusCode":401,"code":"FST_JWT_NO_AUTHORIZATION_IN_HEADER","error":"Unauthorized","message":"No Authorization was found in request.headers"}
{"caixa":1200}
```

O `/estoque` abriu com qualquer uma das duas. Quando nenhuma aceita, o erro que volta é o da **última** da lista. O `/cofre` não se contentou com a chave do fornecedor.

## Misturar as regras

Uma lista dentro da lista usa a regra **contrária** à de fora:

| Escrito | Significa |
| --- | --- |
| `auth([a, b])` | a **ou** b |
| `auth([a, b], { relation: 'and' })` | a **e** b |
| `auth([[a, b], c])` | (a **e** b) **ou** c |
| `auth([a, [b, c]], { relation: 'and' })` | a **e** (b **ou** c) |

Na regra "ou", o plugin para na primeira que aceita. Com `run: 'all'`, ele roda todas, o que serve quando uma delas também preenche dados do pedido.

## Um grupo inteiro protegido

Com um [plugin sem fp](/conceitos/encapsulamento-no-fastify), a proteção vale para todas as rotas de dentro e só para elas:

```ts
app.register(async (admin) => {
  admin.addHook('onRequest', app.auth([comToken]))
  admin.get('/vendas', listarVendas)
  admin.get('/clientes', listarClientes)
}, { prefix: '/admin' })
```

É mais seguro do que repetir a opção em cada rota, porque não há como esquecer uma.

> [!nao] onRequest ou preHandler
>
> A documentação do plugin mostra muitos exemplos com `preHandler`. Nesse ponto, o corpo já foi lido. Use `onRequest` sempre que a prova estiver no cabeçalho ou no cookie. Deixe o `preHandler` para quando ela vier no corpo.

> [!sim] Por que o resumo antes de comparar
>
> O `timingSafeEqual` exige dois textos do mesmo tamanho. Passar os dois pelo SHA-256 iguala o tamanho e não revela o comprimento da chave. Aqui o hash rápido serve, porque a chave é longa e sorteada, e não uma senha escolhida por gente.

> [!atencao] Função de auth não é porteiro de regra
>
> Aqui se responde "quem é você?". "Você pode mexer **nesta** encomenda?" é outra pergunta, e depende dos dados. É o assunto da [autorização](/conceitos/autorizacao-no-fastify).
