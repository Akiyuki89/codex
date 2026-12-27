> [!definicao]
>
> **Autenticar** é conferir quem a pessoa é. No login com senha, o servidor nunca guarda a senha. Guarda um **hash**: o resultado de uma conta que só anda para a frente. Para conferir, refaz a conta com o que foi digitado e compara.

> [!analogia] O liquidificador
>
> Bata morango, banana e leite. Do copo de vitamina ninguém tira o morango de volta. Mas, se você bater **a mesma receita**, sai a mesma vitamina, e dá para comparar os copos. O hash é a vitamina da senha. E o **sal** é uma pitada diferente em cada copo: duas pessoas com a mesma senha têm copos diferentes.

```animacao
liquidificador-de-senha-fastify
```

## O hash

O Node já traz o **scrypt**, feito para senhas:

```ts senha.ts
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const custo = { N: 2 ** 14, r: 8, p: 5 }

function calcular(senha: string, sal: Buffer) {
  return new Promise<Buffer>((ok, falha) =>
    scrypt(senha, sal, 32, custo, (erro, hash) => (erro ? falha(erro) : ok(hash))))
}

export async function criarHash(senha: string) {
  const sal = randomBytes(16)
  const hash = await calcular(senha, sal)
  return `${sal.toString('base64')}.${hash.toString('base64')}`
}

export async function conferir(senha: string, guardado: string) {
  const [sal, hash] = guardado.split('.').map((parte) => Buffer.from(parte, 'base64'))
  return timingSafeEqual(await calcular(senha, sal), hash)
}
```

```ts ver.ts
import { conferir, criarHash } from './senha.ts'

const a = await criarHash('pao-de-queijo-42')
console.log(a)
console.log(await criarHash('pao-de-queijo-42'))
console.log(await conferir('pao-de-queijo-42', a), await conferir('chute', a))
```

```bash
node ver.ts
```

```text
jB09VvHd0Hu1riQq8R+lGg==.V+lFAjatRIzz4ozfwgUjlLIMbTVP/ayR99D3WKRqdH4=
Aum89s/5xGJWP3ekQykYJw==.gwcDLs+xoaPSu0/zPjs+WxU0yg5lzhfa9FcT/qG7n3Q=
true false
```

A mesma senha deu dois textos diferentes, por causa do sal. Ele não é segredo e fica junto. Se o banco vazar, o atacante precisa testar senha por senha, e o `custo` torna **cada teste lento**. Por isso SHA-256 e MD5 não servem aqui: são rápidos demais.

## Entrar e sair

Com o [plugin de sessão](/conceitos/cookies-e-sessoes-no-fastify) já registrado:

```ts servidor.ts
import cookie from '@fastify/cookie'
import session from '@fastify/session'
import Fastify from 'fastify'
import { conferir, criarHash } from './senha.ts'

declare module 'fastify' {
  interface Session {
    usuarioId?: number
  }
}

const usuarios = [{ id: 1, email: 'ana@padaria.test', hash: await criarHash('pao-de-queijo-42') }]
const hashFalso = await criarHash('ninguem')

const app = Fastify()
app.register(cookie)
app.register(session, {
  secret: process.env.SESSION_SECRET ?? '',
  saveUninitialized: false,
  cookie: { secure: 'auto', sameSite: 'lax' },
})

app.post<{ Body: { email: string; senha: string } }>('/login', {
  schema: {
    body: {
      type: 'object',
      required: ['email', 'senha'],
      properties: { email: { type: 'string' }, senha: { type: 'string', maxLength: 200 } },
    },
  },
}, async (request, reply) => {
  const { email, senha } = request.body
  const usuario = usuarios.find((u) => u.email === email)
  const certa = await conferir(senha, usuario?.hash ?? hashFalso)
  if (!usuario || !certa) return reply.code(401).send({ erro: 'E-mail ou senha incorretos' })

  await request.session.regenerate()
  request.session.usuarioId = usuario.id
  return { ok: true }
})

app.post('/sair', async (request) => {
  await request.session.destroy()
  return { ok: true }
})

app.get('/eu', async (request, reply) => {
  const usuario = usuarios.find((u) => u.id === request.session.usuarioId)
  if (!usuario) return reply.code(401).send({ erro: 'Entre primeiro' })
  return { email: usuario.email }
})

await app.listen({ port: 3000 })
```

```bash
curl --json '{"email":"ana@padaria.test","senha":"chute"}' http://localhost:3000/login
curl -c ana.txt --json '{"email":"ana@padaria.test","senha":"pao-de-queijo-42"}' http://localhost:3000/login
curl -b ana.txt http://localhost:3000/eu
curl -b ana.txt -X POST http://localhost:3000/sair
curl -b ana.txt http://localhost:3000/eu
```

```json
{"erro":"E-mail ou senha incorretos"}
{"ok":true}
{"email":"ana@padaria.test"}
{"ok":true}
{"erro":"Entre primeiro"}
```

## Por que cada detalhe

- **Mesma mensagem** para e-mail e senha errados. Dizer "e-mail não existe" ajuda quem quer descobrir clientes.
- **`hashFalso`**: sem ele, um e-mail desconhecido responderia mais rápido, e o tempo contaria o segredo.
- **`regenerate`**: troca o número da sessão no momento do login. Quem tivesse plantado um número antigo no navegador da vítima fica sem nada.
- **`maxLength`**: uma senha de dez megabytes custaria caro para calcular.

> [!nao] O login é um alvo
>
> Um robô testa milhares de senhas vazadas de outros sites. Ponha um [limite de tentativas](/conceitos/limite-de-requisicoes-no-fastify) nessa rota, mais baixo que no resto.

> [!sim] Argon2 e bcrypt
>
> O **Argon2id** é hoje a primeira recomendação da OWASP, e o scrypt vem logo depois. O Node já oferece o `crypto.argon2`. O **bcrypt** continua aceitável em sistemas que já o usam, com um limite: ele só lê os primeiros 72 bytes da senha.

> [!atencao] Talvez você não precise fazer isso
>
> "Esqueci a senha", confirmação de e-mail, segundo fator: o login cresce rápido. Um serviço pronto ou o "Entrar com Google", pelo `@fastify/oauth2`, poupa trabalho e risco. Aprenda como funciona, e depois decida se quer manter.
