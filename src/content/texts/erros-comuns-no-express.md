> [!definicao]
>
> Quase todos os tropeços no Express são **os mesmos dez**. Esta página traz a **mensagem exata**, o motivo e o conserto. Use a busca do navegador com o texto do seu erro.

> [!analogia] Antes de chamar o técnico
>
> A televisão não liga. O técnico chega, olha e **põe o fio na tomada**. Quem já passou por isso tem uma listinha na cabeça: tomada, controle, cabo. Só depois abre o aparelho. Estes erros são a tomada e o cabo do Express.

```animacao
antes-do-tecnico-express
```

## Respondeu duas vezes

```js duas-vezes.js
import express from 'express'

const app = express()

app.get('/livros/:id', (req, res) => {
  if (req.params.id === '0') {
    res.status(404).send('Não achei') // falta o return
  }
  res.send('Achei')
})

app.listen(3000)
```

```text O cliente vê
Não achei
```

```text E o terminal mostra
Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client
```

O `res.send` **não** para a função. Ponha um `return` depois de responder, ou use `else`.

## O corpo não chega

```js sem-corpo.js
import express from 'express'

const app = express()

app.post('/livros', (req, res) => {
  const { titulo } = req.body
  res.send(titulo)
})

app.listen(3000)
```

```text O terminal mostra
TypeError: Cannot destructure property 'titulo' of 'req.body' as it is undefined.
```

Três suspeitos, nesta ordem:

1. Falta o `app.use(express.json())`, ou ele está **depois** da rota.
2. O cliente não mandou `Content-Type: application/json`.
3. O formulário tem arquivo, e quem lê isso é o [Multer](/conceitos/upload-com-multer).

## A função que não é função

```js nao-e-funcao.js
import express from 'express'

const app = express()
const controle = {} // o nome exportado era outro

try {
  app.get('/livros', controle.listar)
} catch (erro) {
  console.log(erro.message)
}
```

```bash
node nao-e-funcao.js
```

```text Resposta
argument handler must be a function
```

O Express recebeu `undefined`. Confira o **nome** no `import`. Outro motivo: você **chamou** a função, `listar()`, em vez de entregá-la, `listar`.

## O caminho antigo

```js caminho.js
import express from 'express'

const app = express()

for (const caminho of ['*', '/livros/:id?']) {
  try {
    app.get(caminho, (req, res) => res.send('oi'))
  } catch (erro) {
    console.log(erro.message)
  }
}
```

```bash
node caminho.js
```

```text Resposta
Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info
Unexpected ? at index 11: /livros/:id?; visit https://git.new/pathToRegexpError for info
```

É código do Express 4 rodando no 5. O curinga agora é `/{*tudo}`, e o opcional é `/livros{/:id}`. Veja [os caminhos do Express 5](/conceitos/caminhos-do-express-5).

## Os sem mensagem

| Sintoma | Olhe primeiro |
| --- | --- |
| O navegador fica carregando para sempre | Um middleware sem [`next()`](/conceitos/next-no-express) ou uma rota sem resposta |
| `Cannot GET /livros` | O método, o prefixo do Router e a [ordem das rotas](/conceitos/ordem-das-rotas-no-express) |
| O tratador de erros nunca é chamado | Ele tem os [quatro parâmetros](/conceitos/erros-no-express)? Está no fim? |
| O login funciona aqui e não em produção | [`trust proxy`](/conceitos/trust-proxy-no-express) e o cookie `secure` |
| `req.ip` igual para todos | `trust proxy` de novo |
| Erro de CORS só em uma rota | Ela quebrou **antes** do [`cors`](/conceitos/cors-no-express) responder |

## Outras mensagens

| Mensagem | Motivo |
| --- | --- |
| `EADDRINUSE` | Já há um programa nessa porta. Em geral, o seu, em outro terminal |
| `request entity too large` | O corpo passou do [limite](/conceitos/corpo-da-requisicao-no-express), que é de 100 KB |
| `Failed to lookup view` | O Express não achou a pasta `views`. Use `import.meta.dirname` |
| `ERR_MODULE_NOT_FOUND` | No `import` falta a extensão: `./app.ts` |
| `__dirname is not defined` | Em módulos ES, use `import.meta.dirname` |

> [!sim] Quando não está na lista
>
> Ligue o [DEBUG](/conceitos/depuracao-no-express) e veja por quais camadas o pedido passou. O defeito está entre a última que apareceu e a próxima.

> [!nao] Engolir o erro para ele sumir
>
> Um `catch {}` vazio troca uma mensagem clara por um comportamento estranho, dias depois. Trate ou passe adiante, com o [`cause`](/conceitos/erros-no-express).

> [!atencao] Leia de cima para baixo
>
> A **primeira linha** do erro diz o que houve. Logo abaixo, pule as que citam `node_modules` e `node:` e pare na primeira com um arquivo **seu**. Quase sempre é ali.
