> [!definicao]
>
> **Autenticar** é responder à pergunta **quem é você?**. O login junta duas peças que você já viu: a [conferência da senha](/conceitos/senhas-no-express) e a [sessão](/conceitos/sessoes-no-express), que lembra a resposta nos pedidos seguintes.

> [!analogia] O check-in do hotel
>
> Na recepção, você mostra o **documento uma vez**. Recebe um **cartão novo**, que abre o seu quarto. Dali em diante, a porta só olha o cartão. O recepcionista nunca reaproveita o cartão que você já trazia no bolso. Na saída, o cartão é **desligado**, mesmo que você o leve embora.

```animacao
checkin-do-hotel-express
```

## As peças

```ts sessao.ts
import session from 'express-session'

declare module 'express-session' {
  interface SessionData {
    usuarioId: number
  }
}

const segredo = process.env.SESSAO_SEGREDO
if (!segredo) throw new Error('Defina SESSAO_SEGREDO')

export const sessao = session({
  name: 'sid',
  secret: segredo,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SEGURO !== 'nao',
    maxAge: 8 * 60 * 60 * 1000,
  },
}) // em produção, acrescente a opção store
```

## Entrar

```ts auth.rotas.ts
import { promisify } from 'node:util'
import { Router } from 'express'
import { conferirLogin } from './conferir-login.ts'
import { buscarPorEmail } from './usuarios.ts'

export const rotasDeAuth = Router()

rotasDeAuth.post('/login', async (req, res) => {
  const { email, senha } = req.body // valide antes
  const usuario = await conferirLogin(await buscarPorEmail(email), senha)

  if (!usuario) {
    res.status(401).json({ erro: 'E-mail ou senha incorretos' })
    return
  }

  await promisify(req.session.regenerate).call(req.session)
  req.session.usuarioId = usuario.id
  res.json({ nome: usuario.nome })
})

rotasDeAuth.post('/logout', async (req, res) => {
  await promisify(req.session.destroy).call(req.session)
  res.clearCookie('sid')
  res.sendStatus(204)
})
```

Três cuidados nesse código:

- **`regenerate`** troca o identificador. Sem isso, alguém que plantou um cookie no navegador da vítima **antes** do login entra junto com ela. O nome do ataque é *session fixation*.
- **A mensagem é a mesma** para e-mail inexistente e senha errada. Dizer qual dos dois errou conta quem tem cadastro.
- **`destroy`** apaga no servidor. Só limpar o cookie não basta: quem copiou o número continuaria dentro.

## Barrar quem não entrou

```ts exigir-login.ts
import type { RequestHandler } from 'express'

export const exigirLogin: RequestHandler = (req, res, next) => {
  if (req.session.usuarioId === undefined) {
    res.status(401).json({ erro: 'Entre para continuar' })
    return
  }
  next()
}
```

```ts app.ts
import express from 'express'
import { rotasDeAuth } from './auth.rotas.ts'
import { exigirLogin } from './exigir-login.ts'
import { sessao } from './sessao.ts'
import { buscarPorId } from './usuarios.ts'

const app = express()
app.use(express.json())
app.use(sessao)

app.use('/auth', rotasDeAuth)
app.use(exigirLogin) // daqui para baixo, só quem entrou

app.get('/perfil', async (req, res) => {
  const usuario = await buscarPorId(req.session.usuarioId!)
  res.json({ nome: usuario?.nome, email: usuario?.email })
})

app.listen(3000)
```

O `conferirLogin` é o do artigo de [senhas](/conceitos/senhas-no-express), e o `usuarios.ts` consulta o seu banco.

```bash
curl http://localhost:3000/perfil

curl -c cookies.txt http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@example.com","senha":"cavalo-bateria-grampo"}'

curl -b cookies.txt http://localhost:3000/perfil
```

```json Resposta
{"erro":"Entre para continuar"}
{"nome":"Ana"}
{"nome":"Ana","email":"ana@example.com"}
```

## O que ainda falta

- **[Limite de tentativas](/conceitos/limite-de-requisicoes-no-express)** no `/login`. Sem ele, um robô testa senhas sem parar.
- **[Proteção CSRF](/conceitos/csrf-no-express)**, porque o cookie viaja sozinho.
- **Deslogar os outros aparelhos** quando a senha muda: apague todas as sessões daquela pessoa.
- **Segundo fator** ou [login por outra conta](/conceitos/passport-no-express), para sistemas sensíveis.

> [!nao] Proteger rota por rota
>
> Pôr `exigirLogin` em cada uma funciona até alguém esquecer. Prefira a linha única: o que é público vem **antes** dela, e o resto nasce protegido.

> [!atencao] Entrou não é o mesmo que pode
>
> O login diz **quem** é a pessoa. Se ela pode apagar o livro é outra pergunta, a da [autorização](/conceitos/autorizacao-no-express).
