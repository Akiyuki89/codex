> [!definicao]
>
> Uma rota protegida precisa de três testes: **sem login** dá 401, com a **pessoa errada** dá 403 ou 404, e com a **certa** funciona. O Supertest tem um cliente que **guarda os cookies**, e com ele o teste entra uma vez e segue logado.

> [!analogia] Testar a fechadura nova
>
> O chaveiro instala a fechadura e testa a chave certa: abriu. Muita gente para aí. Mas o que você comprou foi uma porta que **não abre** para os outros. O bom chaveiro tenta também a chave **do vizinho** e puxa a porta **sem chave nenhuma**.

```animacao
fechadura-nova-express
```

## O app do exemplo

```ts src/app.ts
import express, { type RequestHandler } from 'express'
import session from 'express-session'

type Papel = 'leitor' | 'bibliotecaria'

declare module 'express-session' {
  interface SessionData {
    papel: Papel
  }
}

const exigir = (papel: Papel): RequestHandler => (req, res, next) => {
  if (!req.session.papel) return void res.sendStatus(401)
  if (req.session.papel !== papel) return void res.sendStatus(403)
  next()
}

export function criarApp(opcoes: { segredo: string; cookieSeguro: boolean }) {
  const app = express()
  app.use(express.json())
  app.use(session({
    secret: opcoes.segredo,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: opcoes.cookieSeguro },
  }))

  app.post('/login', (req, res) => {
    // só para o exemplo: o de verdade confere a senha no banco
    req.session.papel = req.body.email === 'bia@example.com' ? 'bibliotecaria' : 'leitor'
    res.sendStatus(204)
  })
  app.post('/livros', exigir('bibliotecaria'), (req, res) => void res.sendStatus(201))
  app.delete('/livros/:id', exigir('bibliotecaria'), (req, res) => void res.sendStatus(204))
  return app
}
```

As opções entram pela função. O teste passa `cookieSeguro: false`, porque o Supertest fala HTTP, e um cookie com `secure` **não seria devolvido**. É a causa mais comum de “faço login no teste e continuo com 401”.

## Os testes

```ts test/permissoes.test.ts
import { describe, it } from 'node:test'
import request from 'supertest'
import { criarApp } from '../src/app.ts'

const app = criarApp({ segredo: 'so-para-os-testes', cookieSeguro: false })

async function entrarComo(email: string) {
  const agente = request.agent(app) // guarda os cookies
  await agente.post('/login').send({ email, senha: 'x' }).expect(204)
  return agente
}

const PROTEGIDAS = [
  ['post', '/livros', 201],
  ['delete', '/livros/1', 204],
] as const

for (const [metodo, caminho, sucesso] of PROTEGIDAS) {
  describe(`${metodo.toUpperCase()} ${caminho}`, () => {
    it('barra quem não entrou', async () => {
      await request(app)[metodo](caminho).expect(401)
    })

    it('barra um leitor', async () => {
      const ana = await entrarComo('ana@example.com')
      await ana[metodo](caminho).expect(403)
    })

    it('deixa a bibliotecária', async () => {
      const bia = await entrarComo('bia@example.com')
      await bia[metodo](caminho).expect(sucesso)
    })
  })
}
```

```bash
node --test
```

```text Resposta resumida
▶ POST /livros
  ✔ barra quem não entrou
  ✔ barra um leitor
  ✔ deixa a bibliotecária
✔ POST /livros
▶ DELETE /livros/1
  ✔ barra quem não entrou
  ✔ barra um leitor
  ✔ deixa a bibliotecária
✔ DELETE /livros/1
ℹ tests 6
ℹ suites 2
ℹ pass 6
ℹ fail 0
```

Uma rota nova entra com **uma linha** na lista, e já ganha os três testes.

## Com JWT

Não precisa passar pelo login. Emita o token com a **sua própria** função e mande no cabeçalho:

```ts Com token
const token = await emitirToken(7, 'leitor')
await request(app).get('/perfil').set('Authorization', `Bearer ${token}`).expect(200)
```

Vale testar também o que o [JWT](/conceitos/jwt-no-express) deve **recusar**: vencido, assinado com outra chave e emitido para outro serviço.

## O que provar no login

| Situação | Espera |
| --- | --- |
| Senha certa | O cookie vem, com `HttpOnly` |
| Senha errada e e-mail inexistente | O **mesmo** status e o **mesmo** texto |
| Depois do logout | O cookie antigo dá 401 |
| Muitas tentativas | 429 |
| O empréstimo de outra pessoa | 404 |

A última linha é a [autorização pelo dono](/conceitos/autorizacao-no-express). Crie dois leitores, dê o empréstimo a um e peça com o outro.

> [!nao] Desligar o login nos testes
>
> Um `if (process.env.NODE_ENV === 'test') return next()` faz todos os testes passarem, inclusive com a proteção quebrada. E, se a variável vazar para a produção, a porta fica aberta.

> [!atencao] Hash lento, teste lento
>
> Calcular o hash da [senha](/conceitos/senhas-no-express) em cada teste soma segundos. Deixe o custo configurável e use um menor nos testes, ou crie o usuário uma vez só.
