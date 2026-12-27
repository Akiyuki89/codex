> [!definicao]
>
> O [token de acesso](/conceitos/jwt-no-express) dura **pouco**, porque não dá para cancelar. Para a pessoa não entrar de novo a cada quinze minutos, existe o **refresh token**: um segundo token, de vida longa, que serve **só** para pedir outro de acesso e que o servidor **pode cancelar**.

> [!analogia] O vale-refeição e o cadastro
>
> O **tíquete** do almoço vale um dia: se você perde, o prejuízo é pequeno. Para pegar o de amanhã, você volta ao RH com a **senha da retirada**, que muda a cada vez. Se alguém aparece com uma senha **já usada**, há duas pessoas com a mesma senha, e o RH **bloqueia o cadastro**.

```animacao
tiquete-e-cadastro-express
```

## As regras

| | Token de acesso | Refresh token |
| --- | --- | --- |
| Duração | 15 minutos | 30 dias |
| O que é | JWT assinado | Texto sorteado |
| O servidor guarda? | Não | Sim, só o hash |
| Vai em | Todo pedido | Só em `/auth/renovar` |

## Guardar

```ts renovacao.ts
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync('auth.db')
banco.exec(`
  CREATE TABLE IF NOT EXISTS renovacoes (
    hash TEXT PRIMARY KEY,
    familia TEXT NOT NULL,
    usuario_id INTEGER NOT NULL,
    vence_em INTEGER NOT NULL,
    usado INTEGER NOT NULL DEFAULT 0
  ) STRICT
`)

const inserir = banco.prepare(
  'INSERT INTO renovacoes (hash, familia, usuario_id, vence_em) VALUES (?, ?, ?, ?)',
)
const buscar = banco.prepare('SELECT * FROM renovacoes WHERE hash = ?')
const marcarUsado = banco.prepare(
  'UPDATE renovacoes SET usado = 1 WHERE hash = ? AND usado = 0',
)
const derrubar = banco.prepare('DELETE FROM renovacoes WHERE familia = ?')

export const PRAZO = 30 * 24 * 60 * 60 * 1000
const digerir = (token: string) => createHash('sha256').update(token).digest('hex')

export function novaRenovacao(usuarioId: number, familia: string = randomUUID()): string {
  const token = randomBytes(32).toString('base64url')
  inserir.run(digerir(token), familia, usuarioId, Date.now() + PRAZO)
  return token
}

export function trocar(token: string): { usuarioId: number; token: string } | null {
  const hash = digerir(token)
  const achado = buscar.get(hash) as
    | { familia: string; usuario_id: number; vence_em: number }
    | undefined

  if (!achado || achado.vence_em < Date.now()) return null

  if (marcarUsado.run(hash).changes === 0) {
    derrubar.run(achado.familia) // já tinha sido usado: alguém copiou
    return null
  }
  return {
    usuarioId: achado.usuario_id,
    token: novaRenovacao(achado.usuario_id, achado.familia),
  }
}
```

- **Só o hash fica no banco.** Quem ler a tabela não consegue usar nada. O SHA-256 basta aqui, porque o token já é sorteado e longo. Para [senhas](/conceitos/senhas-no-express), não bastaria.
- **A família** junta todas as trocas que nasceram do mesmo login.
- **O `UPDATE … AND usado = 0`** faz a pergunta e a marcação em um passo. Dois pedidos juntos não passam os dois.

## As rotas

```ts app.ts
import cookieParser from 'cookie-parser'
import express, { type CookieOptions, type Response } from 'express'
import { novaRenovacao, PRAZO, trocar } from './renovacao.ts'
import { emitirToken } from './tokens.ts'

const app = express()
app.use(cookieParser())

const COOKIE: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/auth/renovar',
}

async function responder(res: Response, usuarioId: number, renovacao: string) {
  res.cookie('renovacao', renovacao, { ...COOKIE, maxAge: PRAZO })
  res.json({ token: await emitirToken(usuarioId) })
}

app.post('/auth/login', async (req, res) => {
  const usuarioId = 7 // viria da conferência da senha
  await responder(res, usuarioId, novaRenovacao(usuarioId))
})

app.post('/auth/renovar', async (req, res) => {
  const troca = trocar(String(req.cookies.renovacao ?? ''))
  if (!troca) {
    res.clearCookie('renovacao', COOKIE)
    res.status(401).json({ erro: 'Entre de novo' })
    return
  }
  await responder(res, troca.usuarioId, troca.token)
})

app.listen(3000)
```

O `path` faz o navegador enviar esse cookie **só** para `/auth/renovar`. Nas outras rotas, ele nem aparece.

Um ladrão copiou o cookie. A dona usa primeiro, e ele tenta depois:

```bash
curl -o /dev/null -w '%{http_code}\n' -X POST -b a.txt -c a.txt http://localhost:3000/auth/renovar
curl -o /dev/null -w '%{http_code}\n' -X POST -b roubado.txt http://localhost:3000/auth/renovar
curl -o /dev/null -w '%{http_code}\n' -X POST -b a.txt http://localhost:3000/auth/renovar
```

```text Resposta
200
401
401
```

O terceiro `401` é da própria dona: a família inteira caiu. É incômodo, e é o que protege. O ladrão ficou de fora, e ela entra de novo com a senha.

## Cancelar

Para deslogar um aparelho, apague a família. Para deslogar de tudo, apague as linhas daquele `usuario_id`. O token de acesso que já saiu ainda vale por alguns minutos, e esse é o preço combinado.

> [!nao] Refresh token para um site comum
>
> Se o site e o servidor são seus, a [sessão](/conceitos/sessoes-no-express) já faz tudo isso com uma fração do código.

> [!atencao] Duas abas ao mesmo tempo
>
> Duas abas podem pedir a renovação juntas, e a segunda parece um ladrão. No aplicativo, garanta **um pedido de renovação por vez**. Alguns sistemas também aceitam o token anterior por poucos segundos.
