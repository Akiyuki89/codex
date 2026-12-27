> [!definicao]
>
> **CSRF** é um golpe em que **outro site** faz o navegador da pessoa enviar um pedido ao **seu**. Como o [cookie](/conceitos/cookies-no-express) vai junto sozinho, o seu servidor acha que foi ela quem pediu.

> [!analogia] A carta no meio da pilha
>
> A sua secretária **assina e envia** tudo o que está na sua mesa. Um estranho passa e enfia uma carta na pilha: “transfira o meu salário”. Ela sai assinada. A assinatura era verdadeira. O que faltou foi olhar **de onde a carta veio**.

```animacao
carta-no-meio-da-pilha-express
```

## Como acontece

Uma página qualquer, em outro site, tem um formulário escondido que se envia sozinho:

```html Em golpe.example
<form action="https://biblioteca.example/conta/apagar" method="post"></form>
<script>document.forms[0].submit()</script>
```

A pessoa só abriu a página. O [CORS](/conceitos/cors-no-express) não ajuda: ele esconde a **resposta**, mas o pedido já chegou.

## Quem precisa se preocupar

| Como a pessoa é reconhecida | Há risco? |
| --- | --- |
| Cookie de sessão | **Sim** |
| JWT guardado em cookie | **Sim** |
| Token no cabeçalho `Authorization` | Não, porque ninguém o envia sozinho |

## Primeira barreira: o cookie

Com `sameSite: 'lax'`, o cookie **não vai** em um `POST` vindo de outro site. Mas há duas frestas:

- Ele **vai** quando a navegação é um `GET`. Por isso, **nenhum GET pode mudar dados**.
- Para o navegador, `blog.biblioteca.example` e `app.biblioteca.example` são o **mesmo site**. Um subdomínio invadido passa.

## Segunda barreira: a origem

Os navegadores atuais contam de onde o pedido nasceu, no cabeçalho **`Sec-Fetch-Site`**. A página não consegue mudar esse valor.

```ts bloquear-csrf.ts
import type { RequestHandler } from 'express'

const SO_LEITURA = new Set(['GET', 'HEAD', 'OPTIONS'])

export function bloquearCsrf(origensPermitidas: string[]): RequestHandler {
  return (req, res, next) => {
    if (SO_LEITURA.has(req.method)) return next()

    const deOnde = req.get('Sec-Fetch-Site')
    const origem = req.get('Origin')

    const permitido =
      deOnde === 'same-origin' ||
      deOnde === 'none' || // a própria pessoa, sem site no meio
      (origem !== undefined && origensPermitidas.includes(origem)) ||
      (deOnde === undefined && origem === undefined) // não é um navegador

    if (permitido) return next()
    res.status(403).json({ erro: 'Pedido vindo de outro site' })
  }
}
```

```ts app.ts
import express from 'express'
import { bloquearCsrf } from './bloquear-csrf.ts'

const app = express()
app.use(bloquearCsrf(['https://biblioteca.example']))

app.post('/conta/apagar', (req, res) => {
  res.sendStatus(204)
})

app.listen(3000)
```

```bash
curl -X POST http://localhost:3000/conta/apagar \
  -H 'Origin: https://golpe.example' -H 'Sec-Fetch-Site: cross-site'

curl -o /dev/null -w '%{http_code}\n' -X POST http://localhost:3000/conta/apagar \
  -H 'Origin: https://biblioteca.example' -H 'Sec-Fetch-Site: same-origin'
```

```text Resposta
{"erro":"Pedido vindo de outro site"}
204
```

A lista de origens é o endereço **do seu site**. Ela cobre navegadores antigos, que mandam só o `Origin`, e uma API que atende outro domínio seu.

## E o token no formulário?

É a defesa clássica: o servidor põe um código sorteado em cada formulário e confere na volta. Ainda funciona, e muitos sistemas pedem. O problema é o pacote: o **`csurf`**, citado em quase todo tutorial, foi **arquivado** e não recebe correções. Se você precisa de token, veja o `csrf-csrf` ou o `csrf-sync`, e leia a documentação com calma.

> [!nao] Confiar só no JSON
>
> “A minha API só aceita JSON, então estou seguro.” Um formulário consegue enviar texto que **parece** JSON, com outro `Content-Type`. Se a sua leitura do corpo for folgada, ele passa.

> [!atencao] Peça a senha de novo
>
> Para apagar a conta ou trocar o e-mail, exija a senha na hora. Protege contra o CSRF e contra o computador deixado aberto.
