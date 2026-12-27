> [!definicao]
>
> Um **cookie** é um texto pequeno que o servidor manda **guardar no navegador**. Em todo pedido seguinte ao mesmo site, o navegador **devolve sozinho**. É assim que o servidor reconhece quem já passou por ali.

> [!analogia] A pulseira do parque
>
> Na entrada, colocam uma **pulseira** em você. Nos brinquedos, ninguém pergunta o seu nome: olham o pulso. Ela é sua, mas foi **o parque** que escreveu o que há nela, e ela **vence** no fim do dia. O cookie é a pulseira.

```animacao
pulseira-do-parque-express
```

## Criar, ler e apagar

```bash
npm install cookie-parser
npm install --save-dev @types/cookie-parser
```

```ts app.ts
import cookieParser from 'cookie-parser'
import express from 'express'

const app = express()
app.use(cookieParser())

const UM_ANO = 365 * 24 * 60 * 60 * 1000

app.post('/tema/:nome', (req, res) => {
  res.cookie('tema', req.params.nome, {
    maxAge: UM_ANO,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  })
  res.sendStatus(204)
})

app.get('/tema', (req, res) => {
  res.json({ tema: req.cookies.tema ?? 'claro' })
})

app.delete('/tema', (req, res) => {
  res.clearCookie('tema', { httpOnly: true, secure: true, sameSite: 'lax' })
  res.sendStatus(204)
})

app.listen(3000)
```

```bash
curl -i -X POST http://localhost:3000/tema/escuro
```

```http Resposta resumida
HTTP/1.1 204 No Content
Set-Cookie: tema=escuro; Max-Age=31536000; Path=/; Expires=Mon, 27 Dec 2027 21:43:07 GMT; HttpOnly; Secure; SameSite=Lax
```

```bash
curl http://localhost:3000/tema -H 'Cookie: tema=escuro'
```

```json Resposta
{"tema":"escuro"}
```

Escrever é do próprio Express. Para **ler**, o `cookie-parser` preenche o `req.cookies`.

## As opções que protegem

| Opção | O que faz | Sem ela |
| --- | --- | --- |
| `httpOnly` | O JavaScript da página não lê | Um script malicioso **copia** o cookie |
| `secure` | Só viaja por HTTPS | Quem está na mesma rede pode ver |
| `sameSite: 'lax'` | Não vai em formulário e `fetch` vindos de outro site | Outro site age [em nome da pessoa](/conceitos/csrf-no-express) |
| `maxAge` | Por quanto tempo vale, em **milissegundos** | Some quando o navegador fecha |
| `path` | Em que endereços é enviado | Vale para o site todo |

Em cookie de login, use **sempre** as três primeiras. O Chrome e o Firefox aceitam `secure` em `http://localhost`, e o Safari pode recusar.

| `sameSite` | Vindo de outro site, o cookie vai… |
| --- | --- |
| `strict` | Nunca. Até um link num e-mail abre a página deslogada |
| `lax` | Só quando a pessoa **clica num link** e navega até você |
| `none` | Sempre. Exige `secure`, e serve para API e site em domínios diferentes |

## Assinar

Um cookie pode ser **editado** por quem o tem. Com uma assinatura, o servidor percebe a mudança:

```ts assinado.ts
import cookieParser from 'cookie-parser'
import express from 'express'

const segredo = process.env.COOKIE_SEGREDO
if (!segredo) throw new Error('Defina COOKIE_SEGREDO')

const app = express()
app.use(cookieParser(segredo))

app.post('/leitor', (req, res) => {
  res.cookie('leitor', '7', { signed: true, httpOnly: true, secure: true, sameSite: 'lax' })
  res.sendStatus(204)
})

app.get('/leitor', (req, res) => {
  res.json({ leitor: req.signedCookies.leitor })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/leitor -H 'Cookie: leitor=s%3A1.assinatura-inventada'
```

```json Resposta
{"leitor":false}
```

Cookie adulterado vira `false`. Assinar **não esconde** o valor: qualquer um ainda lê o `7`.

> [!nao] Guardar dados da pessoa no cookie
>
> Nome, e-mail e permissões viajam em todo pedido e ficam no computador dela. Guarde um **número sorteado**, e o resto no servidor. Isso é uma [sessão](/conceitos/sessoes-no-express).

> [!atencao] O clearCookie que não apaga
>
> O navegador só apaga se `path` e `domain` forem **os mesmos** da criação. Guarde as opções em uma constante e use a mesma nos dois lugares, sem o `maxAge`.
