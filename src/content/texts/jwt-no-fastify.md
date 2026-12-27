> [!definicao]
>
> Um **JWT** (*JSON Web Token*) é um texto que carrega dados e uma **assinatura**. O servidor entrega no login, e o cliente o apresenta em cada pedido. Quem tem a chave confere a assinatura sem consultar banco nenhum. No Fastify, quem faz isso é o `@fastify/jwt`.

> [!analogia] A pulseira do parque
>
> Na bilheteria, conferem o seu ingresso e colocam uma **pulseira**. Em cada brinquedo, o funcionário só olha a pulseira, sem ligar para a bilheteria. Ela é difícil de falsificar e vale até o fim do dia. O lado ruim: perdida a pulseira, quem achar entra, e ninguém consegue desligá-la de longe.

```animacao
pulseira-do-parque-fastify
```

## Criar e conferir

```bash
npm install @fastify/jwt
```

```ts servidor.ts
import jwt from '@fastify/jwt'
import Fastify, { type FastifyRequest } from 'fastify'

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string; papel: string }
    user: { sub: string; papel: string; exp: number }
  }
}

const app = Fastify()
await app.register(jwt, {
  secret: process.env.JWT_SECRET ?? '',
  sign: { expiresIn: '15m' },
})

const autenticar = async (request: FastifyRequest) => {
  await request.jwtVerify()
}

app.post('/login', async (_request, reply) => {
  // aqui entra a conferência de e-mail e senha
  return { token: await reply.jwtSign({ sub: '1', papel: 'atendente' }) }
})

app.get('/eu', { onRequest: autenticar }, async (request) => request.user)

await app.listen({ port: 3000 })
```

A conferência da senha está na [página de login](/conceitos/login-no-fastify). O `sub` (*subject*) é o nome combinado para "de quem é o token".

```bash
curl http://localhost:3000/eu
TOKEN=$(curl -s -X POST http://localhost:3000/login | node -pe 'JSON.parse(fs.readFileSync(0)).token')
curl -H "authorization: Bearer $TOKEN" http://localhost:3000/eu
```

```json
{"statusCode":401,"code":"FST_JWT_NO_AUTHORIZATION_IN_HEADER","error":"Unauthorized","message":"No Authorization was found in request.headers"}
{"sub":"1","papel":"atendente","iat":1798408270,"exp":1798409170}
```

Sem token, 401. Com ele, o `request.user` traz os dados e o plugin acrescentou `iat` (criado em) e `exp` (vence em), em segundos.

A conferência está no [onRequest](/conceitos/hooks-do-fastify), antes de ler o corpo. Quem não entrou não gasta a memória do servidor.

## Assinado não é escondido

O token tem três partes separadas por ponto: cabeçalho, dados e assinatura. A do meio é só texto codificado:

```bash
echo $TOKEN | cut -d. -f2 | base64 -d 2>/dev/null
```

```text
{"sub":"1","papel":"atendente","iat":1798408270,"exp":1798409170}
```

Ninguém precisou da chave para **ler**. Precisa dela para **mudar**: se alguém trocar `atendente` por `admin`, a assinatura não bate mais.

```bash
FALSO=$(echo $TOKEN | cut -d. -f1).$(echo -n '{"sub":"1","papel":"admin"}' | base64 | tr -d '=').$(echo $TOKEN | cut -d. -f3)
curl -H "authorization: Bearer $FALSO" http://localhost:3000/eu
```

```json
{"statusCode":401,"code":"FST_JWT_AUTHORIZATION_TOKEN_INVALID","error":"Unauthorized","message":"Authorization token is invalid: The token signature is invalid."}
```

Nunca ponha senha, CPF ou segredo dentro de um JWT.

## O problema de sair

O servidor não guarda os tokens, então não tem o que apagar no *logout*. O usual é combinar dois:

| | Token de acesso | Token de renovação |
| --- | --- | --- |
| Dura | Minutos | Dias |
| Vai em | Cada pedido | Só no pedido de renovar |
| Fica no banco | Não | **Sim**, e pode ser apagado |

Ao sair, apaga-se o de renovação, e o de acesso morre sozinho em minutos. Se precisar de corte imediato, a opção `trusted` do plugin deixa consultar uma lista de tokens cancelados, a cada pedido.

> [!nao] Onde o navegador guarda
>
> O `localStorage` é lido por qualquer script da página, inclusive um malicioso. Prefira um cookie `httpOnly`: o plugin lê de lá com a opção `cookie: { cookieName: 'token' }`. Aí volta a valer o cuidado com [CSRF](/conceitos/csrf-no-fastify).

> [!sim] Vários serviços
>
> Com uma chave só, quem confere também consegue criar tokens. Entre serviços diferentes, use um **par de chaves**: a privada assina num lugar, e a pública só confere nos outros. O plugin aceita `secret: { private, public }` com `algorithm: 'ES256'`.

> [!atencao] JWT ou sessão
>
> Para um site com o próprio servidor, a [sessão](/conceitos/cookies-e-sessoes-no-fastify) é mais curta e encerra na hora. O JWT compensa quando vários serviços precisam reconhecer a pessoa, ou quando o cliente é outro sistema.
