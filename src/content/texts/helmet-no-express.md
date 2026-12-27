> [!definicao]
>
> O **Helmet** é um middleware que põe na resposta um conjunto de **cabeçalhos de segurança**. Eles não protegem o servidor. São **ordens para o navegador**: não rode script de fora, não abra este site dentro de outro, use sempre HTTPS.

> [!analogia] Os avisos na caixa da mudança
>
> “**Frágil**”, “este lado para cima”, “não empilhe”. Os adesivos não seguram a caixa. Quem lê e obedece é o **carregador**. Sem adesivo, ele não tem como saber, e faz do jeito dele. O Helmet cola os adesivos, e o navegador é o carregador.

```animacao
avisos-na-caixa-express
```

## Ligar

```bash
npm install helmet
```

```js app.js
import express from 'express'
import helmet from 'helmet'

const app = express()
app.use(helmet()) // antes das rotas

app.get('/', (req, res) => {
  res.send('<h1>Biblioteca</h1>')
})

app.listen(3000)
```

```bash
curl -I http://localhost:3000/
```

```http Resposta resumida
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
```

O Helmet também **remove** o `X-Powered-By: Express`, que contava a todos a tecnologia usada.

## Os que mais importam

| Cabeçalho | Que ordem dá |
| --- | --- |
| `Content-Security-Policy` | De onde a página pode carregar scripts, estilos e imagens |
| `Strict-Transport-Security` | Neste endereço e nos subdomínios, só use HTTPS, por um ano |
| `X-Content-Type-Options: nosniff` | Acredite no tipo do arquivo, não tente adivinhar |
| `X-Frame-Options` | Outro site não pode me mostrar em uma moldura |
| `Referrer-Policy` | Não conte a outros sites de que página a pessoa veio |

O HSTS só vale quando chega por HTTPS. Em `http://localhost`, o navegador o ignora.

## A CSP e o script embutido

A **CSP** é a que mais protege, e a que mais surpreende. Com ela ligada, um `<script>` escrito dentro da página **não roda**. É de propósito: é assim que um script [injetado](/conceitos/injecoes-no-express) aparece.

O melhor é ter os scripts em arquivos, servidos por [você](/conceitos/arquivos-estaticos-no-express). Se um precisa ficar na página, dê a ele um **nonce**: um número sorteado a cada resposta.

```ts app-nonce.ts
import { randomBytes } from 'node:crypto'
import express from 'express'
import helmet from 'helmet'

const app = express()

app.use((req, res, next) => {
  res.locals.nonce = randomBytes(16).toString('base64')
  next()
})

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", (req, res) => `'nonce-${(res as express.Response).locals.nonce}'`],
        imgSrc: ["'self'", 'data:', 'https://capas.example.com'],
      },
    },
  }),
)

app.get('/', (req, res) => {
  res.send(`<script nonce="${res.locals.nonce}">console.log('este roda')</script>`)
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/
```

```text Trecho da resposta
Content-Security-Policy: default-src 'self';
base-uri 'self';
font-src 'self' https: data:;
form-action 'self';
frame-ancestors 'self';
img-src 'self' data: https://capas.example.com;
object-src 'none';
script-src 'self' 'nonce-mcpfA2LcY0N55MjKvhMb3w==';
script-src-attr 'none';
style-src 'self' https: 'unsafe-inline';
upgrade-insecure-requests
<script nonce="mcpfA2LcY0N55MjKvhMb3w==">console.log('este roda')</script>
```

O navegador só roda o script cujo número bate com o do cabeçalho. Quem injeta um script não tem como adivinhá-lo. As diretivas que você não citou continuam com o padrão do Helmet.

## Testar sem quebrar nada

Em um site que já existe, comece **só avisando**. O navegador escreve no console o que bloquearia, e não bloqueia:

```ts Só avisar
import helmet from 'helmet'

export const soAvisar = helmet({ contentSecurityPolicy: { reportOnly: true } })
```

> [!sim] E em uma API que só devolve JSON?
>
> Use também. Custa uma linha, e o `nosniff` e o HSTS continuam úteis. A CSP quase não muda nada ali.

> [!nao] Desligar a CSP inteira porque um script parou
>
> O console do navegador diz **qual diretiva** bloqueou e **qual endereço**. Acrescente aquele endereço, e só ele. Evite `'unsafe-inline'` em scripts: ele desfaz a proteção.

> [!atencao] Quem põe o HSTS?
>
> Se o [proxy](/conceitos/deploy-do-express) da frente já manda esses cabeçalhos, escolha **um** dos dois. Cabeçalho repetido com valores diferentes dá um defeito chato de achar.
