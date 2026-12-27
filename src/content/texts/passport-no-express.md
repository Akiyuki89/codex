> [!definicao]
>
> O **Passport** é um middleware que padroniza o login. Cada forma de entrar (senha, Google, GitHub) é uma **estratégia**, um pacote que se encaixa. O resto do código não muda quando você acrescenta outra.

> [!analogia] O adaptador de viagem
>
> Cada país tem a sua tomada. Você leva **um adaptador** com pinos trocáveis, e o carregador nem percebe em que país está. O Passport é o adaptador, cada estratégia é um pino, e o carregador é a sua aplicação, que só espera encontrar **`req.user`**.

```animacao
adaptador-de-viagem-express
```

## Com e-mail e senha

```bash
npm install passport passport-local
npm install --save-dev @types/passport @types/passport-local
```

```ts auth.ts
import passport from 'passport'
import { Strategy as EstrategiaLocal } from 'passport-local'
import { buscarPorId, conferirCredenciais, type Usuario } from './usuarios.ts'

declare global {
  namespace Express {
    interface User extends Usuario {}
  }
}

passport.use(
  new EstrategiaLocal(
    { usernameField: 'email', passwordField: 'senha' },
    (email, senha, pronto) => {
      conferirCredenciais(email, senha).then(
        (usuario) => pronto(null, usuario ?? false),
        pronto,
      )
    },
  ),
)

// o que vai para a sessão: só o número
passport.serializeUser((usuario, pronto) => {
  pronto(null, usuario.id)
})

// a cada pedido, do número para a pessoa
passport.deserializeUser((id: number, pronto) => {
  buscarPorId(id).then((usuario) => pronto(null, usuario ?? false), pronto)
})

export { passport }
```

O `pronto` recebe duas coisas: um **erro**, se algo quebrou, e a **pessoa**, ou `false` se a senha não confere. Senha errada **não** é erro.

```ts app.ts
import express from 'express'
import session from 'express-session'
import { passport } from './auth.ts'

const segredo = process.env.SESSAO_SEGREDO
if (!segredo) throw new Error('Defina SESSAO_SEGREDO')

const app = express()
app.use(express.json())
app.use(session({
  secret: segredo,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SEGURO !== 'nao' },
}))
app.use(passport.session())

app.post('/login', passport.authenticate('local'), (req, res) => {
  res.json({ ola: req.user?.nome })
})

app.get('/perfil', (req, res) => {
  if (!req.isAuthenticated()) {
    res.sendStatus(401)
    return
  }
  res.json(req.user)
})

app.post('/logout', (req, res, next) => {
  req.logout((erro) => (erro ? next(erro) : res.sendStatus(204)))
})

app.listen(3000)
```

```bash
curl -c cookies.txt http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@example.com","senha":"cavalo-bateria-grampo"}'
curl -b cookies.txt http://localhost:3000/perfil
curl http://localhost:3000/perfil
```

```text Resposta
{"ola":"Ana"}
{"id":7,"nome":"Ana"}
Unauthorized
```

O Passport já **troca o identificador da sessão** no login e no logout, desde a versão 0.6. O `req.logout` pede uma função, porque isso leva um instante.

## Entrar com o Google

Muda a estratégia, e o fluxo tem duas paradas:

**Login por outra conta**

```fluxo
A pessoa clica em Entrar com o Google
O seu servidor a manda para o Google
Ela entra lá, e você nunca vê a senha
O Google a devolve para uma rota sua, com um código
A estratégia troca o código pelos dados da pessoa
Você acha ou cria o usuário, e a sessão segue igual
```

São duas rotas com a mesma estratégia: uma que **manda**, e outra, a de retorno (*callback*), que **recebe**. A chave e o segredo saem do painel do Google e ficam no [ambiente](/conceitos/configuracao-no-express).

> [!sim] Guarde o identificador, e não o e-mail
>
> Ligue a conta pelo `id` que o provedor envia. O e-mail pode mudar, e pode não estar confirmado.

## Preciso do Passport?

| Situação | Resposta |
| --- | --- |
| Só e-mail e senha | Não. O [login com sessão](/conceitos/login-no-express) tem menos peças |
| Só JWT em uma API | Não. São [vinte linhas](/conceitos/jwt-no-express) |
| Senha, Google e GitHub juntos | Ajuda bastante |
| Projeto que já usa | Continue |

> [!atencao] Procure o estado da estratégia
>
> O Passport muda pouco, e há centenas de estratégias, muitas **abandonadas**. Veja a data da última versão antes de confiar o login a uma delas. Para provedores que falam OpenID Connect, a biblioteca `openid-client` é uma alternativa mantida.
