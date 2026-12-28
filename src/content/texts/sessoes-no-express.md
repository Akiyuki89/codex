> [!definicao]
>
> Uma **sessão** é a memória do servidor sobre **um visitante**: quem é, o que pôs no carrinho. O navegador só guarda um **identificador sorteado**, em um [cookie](/conceitos/cookies-no-express). O pacote **`express-session`** faz a ligação entre os dois.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe uma **ficha com um número**. O número não diz nada sobre o casaco. Quem sabe é o **cabideiro**, lá atrás. Perdeu a ficha? Quem achar leva o casaco. E se a chapelaria pega fogo, nenhuma ficha vale mais.

```animacao
ficha-da-chapelaria-express
```

## Ligar

```bash
npm install express-session
npm install --save-dev @types/express-session
```

```ts sessao.ts
import session from 'express-session'

declare module 'express-session' {
  interface SessionData {
    visitas: number
  }
}

const segredo = process.env.SESSAO_SEGREDO
if (!segredo) throw new Error('Defina SESSAO_SEGREDO')

export const opcoesDaSessao: session.SessionOptions = {
  name: 'sid',
  secret: segredo,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SEGURO !== 'nao',
    maxAge: 8 * 60 * 60 * 1000, // oito horas
  },
}
```

```ts app.ts
import express from 'express'
import session from 'express-session'
import { opcoesDaSessao } from './sessao.ts'

const app = express()
app.use(session(opcoesDaSessao))

app.get('/', (req, res) => {
  req.session.visitas = (req.session.visitas ?? 0) + 1
  res.json({ visitas: req.session.visitas })
})

app.listen(3000)
```

Você usa o `req.session` como um objeto comum. O que mudar é salvo sozinho no fim do pedido. O `declare module` ensina ao TypeScript o que existe ali.

O `curl` guarda os cookies com `-c` e os devolve com `-b`:

```bash
curl -c cookies.txt -b cookies.txt http://localhost:3000/
curl -c cookies.txt -b cookies.txt http://localhost:3000/
curl http://localhost:3000/
```

```json Resposta
{"visitas":1}
{"visitas":2}
{"visitas":1}
```

O terceiro pedido foi **sem** o cookie: para o servidor, é outra pessoa.

## As opções

| Opção | Por quê |
| --- | --- |
| `secret` | Assina o identificador. Vem do [ambiente](/conceitos/configuracao-no-express) |
| `resave: false` | Não regrava uma sessão que não mudou |
| `saveUninitialized: false` | Não cria sessão nem cookie para quem só passou |
| `name: 'sid'` | Troca o nome padrão, que entrega a tecnologia usada |
| `cookie.secure` | Só envia por HTTPS. Desligue **apenas** na sua máquina |

Com `secure` ligado e um proxy na frente, o cookie **não é criado** até você configurar o [`trust proxy`](/conceitos/trust-proxy-no-express). É o motivo mais comum de “o login funciona na minha máquina e não em produção”.

## Onde guardar de verdade

Sem dizer nada, o `express-session` guarda tudo **na memória do programa**. Reiniciou, todos são deslogados. Com dois servidores, cada um conhece metade das pessoas. E a memória só cresce. O próprio pacote avisa que isso não é para produção.

Se você já tem PostgreSQL, use-o:

```bash
npm install connect-pg-simple pg
```

```ts app-pg.ts
import connectPgSimple from 'connect-pg-simple'
import express from 'express'
import session from 'express-session'
import pg from 'pg'
import { opcoesDaSessao } from './sessao.ts'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const LojaDeSessoes = connectPgSimple(session)

const app = express()
app.use(session({
  ...opcoesDaSessao,
  store: new LojaDeSessoes({ pool, createTableIfMissing: true }),
}))

app.get('/', (req, res) => {
  req.session.visitas = (req.session.visitas ?? 0) + 1
  res.json({ visitas: req.session.visitas })
})

app.listen(3000)
```

Agora a contagem **sobrevive** a um reinício. Com muito acesso, o [Redis](/conceitos/sessoes-de-usuario-no-redis) faz o mesmo papel, pelo pacote `connect-redis`.

## Quando usar

> [!sim] Bom para
>
> Sites e painéis em que o navegador e o servidor são do mesmo dono. Deslogar é imediato, e nada sensível sai do servidor.

> [!nao] Talvez não
>
> API usada por outros programas, que não guardam cookies. Aí entram os [tokens](/conceitos/jwt-no-express).

> [!atencao] Guarde pouco
>
> Ponha na sessão o **número** da pessoa, e busque o resto no banco. Se você guarda o papel “admin” e alguém perde o cargo, a sessão antiga continua dizendo que ele manda.
