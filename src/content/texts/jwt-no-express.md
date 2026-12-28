> [!definicao]
>
> Um **JWT** (*JSON Web Token*) é um texto **assinado** que diz quem é a pessoa e até quando ele vale. O cliente o envia em cada pedido, e o servidor confere a **assinatura** sem consultar banco nenhum. A trilha de Node explica [as partes do token](/conceitos/seguranca-e-autenticacao-no-node).

> [!analogia] O ingresso com holograma
>
> O porteiro não liga para a bilheteria a cada pessoa. Ele olha o **holograma**, a **data** e o **nome do show**. Está certo? Entra. A vantagem é a rapidez. A desvantagem: se um ingresso for roubado, ele **vale até o fim da noite**, porque o porteiro não consulta ninguém.

```animacao
ingresso-com-holograma-express
```

## Emitir e conferir

Usamos o **`jose`**, que tem tipos próprios e funciona com promessas:

```bash
npm install jose
```

```ts tokens.ts
import { jwtVerify, SignJWT } from 'jose'

const segredo = process.env.JWT_SEGREDO
if (!segredo || segredo.length < 32) {
  throw new Error('Defina JWT_SEGREDO com ao menos 32 caracteres')
}
const chave = new TextEncoder().encode(segredo)

const EMISSOR = 'biblioteca'
const PUBLICO = 'biblioteca-api'

export function emitirToken(usuarioId: number, papel: string): Promise<string> {
  return new SignJWT({ papel })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(usuarioId))
    .setIssuer(EMISSOR)
    .setAudience(PUBLICO)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(chave)
}

export async function conferirToken(token: string) {
  const { payload } = await jwtVerify(token, chave, {
    algorithms: ['HS256'],
    issuer: EMISSOR,
    audience: PUBLICO,
    requiredClaims: ['sub', 'exp'],
  })
  return { usuarioId: Number(payload.sub), papel: String(payload.papel) }
}
```

- **`sub`** (*subject*) é de quem é o token, e **`exp`** é o prazo.
- **`iss`** e **`aud`** dizem quem emitiu e para qual serviço. Um token feito para outro sistema seu não serve aqui.
- **`algorithms`** fixa o algoritmo aceito. Nunca deixe o token escolher como quer ser conferido.

## O middleware

```ts exigir-token.ts
import type { RequestHandler } from 'express'
import { conferirToken } from './tokens.ts'

declare global {
  namespace Express {
    interface Locals {
      usuario?: { usuarioId: number; papel: string }
    }
  }
}

export const exigirToken: RequestHandler = async (req, res, next) => {
  const [tipo, token] = (req.get('Authorization') ?? '').split(' ')

  if (tipo === 'Bearer' && token) {
    const usuario = await conferirToken(token).catch(() => null)
    if (usuario) {
      res.locals.usuario = usuario
      next()
      return
    }
  }
  res.status(401).set('WWW-Authenticate', 'Bearer').json({ erro: 'Token ausente ou inválido' })
}
```

O `.catch(() => null)` está certo aqui: token vencido, adulterado ou malfeito são a **mesma** resposta para o cliente.

```ts app.ts
app.post('/login', async (req, res) => {
  // aqui entra a conferência da senha
  res.json({ token: await emitirToken(7, 'leitor') })
})

app.get('/perfil', exigirToken, (req, res) => {
  res.json(res.locals.usuario)
})
```

```bash
TOKEN=$(curl -X POST http://localhost:3000/login | jq -r .token)

curl http://localhost:3000/perfil -H "Authorization: Bearer $TOKEN"
curl http://localhost:3000/perfil -H "Authorization: Bearer ${TOKEN}x"
```

```json Resposta
{"usuarioId":7,"papel":"leitor"}
{"erro":"Token ausente ou inválido"}
```

Uma letra a mais, e a assinatura não bate.

## O conteúdo não é segredo

O meio do token é só texto codificado. Qualquer um lê:

```bash
echo "$TOKEN" | node -p "JSON.parse(Buffer.from(fs.readFileSync(0,'utf8').split('.')[1], 'base64url'))"
```

```text Resposta
{
  papel: 'leitor',
  sub: '7',
  iss: 'biblioteca',
  aud: 'biblioteca-api',
  iat: 1798407790,
  exp: 1798408690
}
```

Nada de senha, documento ou dado pessoal ali dentro.

## Sessão ou JWT?

| | [Sessão](/conceitos/sessoes-no-express) | JWT |
| --- | --- | --- |
| Quem lembra | O servidor | O próprio token |
| Deslogar na hora | Sim | Não, só quando vence |
| Consulta por pedido | Uma | Nenhuma |
| Combina com | Site e servidor do mesmo dono | Aplicativo de celular, vários serviços |

> [!sim] Site com um back-end
>
> Prefira a sessão. É mais curta de escrever, e deslogar funciona.

> [!nao] JWT no localStorage
>
> Todo script da página lê o `localStorage`, inclusive o malicioso. No navegador, o lugar é um [cookie `httpOnly`](/conceitos/cookies-no-express).

> [!atencao] Vários serviços, chave dupla
>
> Com `HS256`, quem confere também consegue **emitir**. Se outros serviços só precisam conferir, assine com uma chave **privada** (`EdDSA` ou `ES256`) e entregue a eles a **pública**.
