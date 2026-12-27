> [!definicao]
>
> Por dentro, o Express é uma **lista de camadas**. Cada `use` ou `get` põe uma camada no fim. Quando chega um pedido, ele percorre a lista de cima para baixo e chama as que **combinam** com o caminho e o método. O **`next`** é só o “siga para a próxima”.

> [!analogia] Abrir o relógio
>
> De fora, os ponteiros andam sozinhos, como mágica. Você tira a tampa e vê **poucas engrenagens**, cada uma empurrando a seguinte. Depois disso, um relógio parado não assusta: você procura **qual engrenagem** não empurrou a próxima.

```animacao
abrir-o-relogio-express
```

## Um mini Express

Este código tem o essencial: middlewares, rotas, parâmetros e erros.

```js mini-express.js
import { createServer } from 'node:http'

export function miniExpress() {
  const camadas = []

  function app(req, res) {
    const { pathname } = new URL(req.url, 'http://local')
    let posicao = 0

    function next(erro) {
      const camada = camadas[posicao++]

      if (!camada) {
        res.statusCode = erro ? 500 : 404
        res.end(erro ? 'Erro interno' : `Cannot ${req.method} ${pathname}`)
        return
      }

      const combina =
        (!camada.metodo || camada.metodo === req.method) && camada.caminho.exec({ pathname })
      const trataErro = camada.funcao.length === 4

      // com erro, só interessam as de quatro parâmetros, e vice-versa
      if (!combina || trataErro !== Boolean(erro)) return next(erro)

      req.params = combina.pathname.groups
      const argumentos = erro ? [erro, req, res, next] : [req, res, next]

      // pega o throw e também a promessa rejeitada
      Promise.try(camada.funcao, ...argumentos).catch(next)
    }
    next()
  }

  const guardar = (metodo, pathname, funcao) =>
    camadas.push({ metodo, caminho: new URLPattern({ pathname }), funcao })

  app.use = (funcao) => guardar(null, '*', funcao)
  app.get = (caminho, funcao) => guardar('GET', caminho, funcao)
  app.listen = (...tudo) => createServer(app).listen(...tudo)
  return app
}
```

```js app.js
import { miniExpress } from './mini-express.js'

const app = miniExpress()

app.use((req, res, next) => {
  res.setHeader('X-Feito-Em', 'casa')
  next()
})
app.get('/livros/:id', (req, res) => {
  res.end(`Livro ${req.params.id}`)
})
app.get('/quebra', async () => {
  throw new Error('caiu')
})
app.use((erro, req, res, next) => {
  res.statusCode = 500
  res.end(`Tratado: ${erro.message}`)
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/7
curl http://localhost:3000/quebra
curl http://localhost:3000/nada
```

```text Resposta
Livro 7
Tratado: caiu
Cannot GET /nada
```

Agora três regras do Express deixam de ser decoreba:

- **A ordem importa**, porque é uma lista, percorrida uma vez.
- **Esqueceu o `next`**, o pedido fica parado: ninguém chama a próxima camada.
- **O tratador de erros tem quatro parâmetros**, porque é por essa **contagem** que ele é reconhecido.

## O que o de verdade tem a mais

| No Express | Para quê |
| --- | --- |
| `req` e `res` melhorados | `res.json`, `req.query` e companhia são funções acrescentadas aos objetos do Node |
| `Router` | É a mesma lista, posta como **uma camada** de outra lista |
| `Route` | Junta os métodos de um caminho, com a sua própria lista |
| Pacotes separados | `router`, `body-parser`, `send`: o Express é, em boa parte, a cola |

O `app` é uma função comum `(req, res)`. É por isso que o [Supertest](/conceitos/testes-no-express) e o `http.createServer` o aceitam direto.

## Listar as rotas

No Express 5.3, o router conta o que há dentro dele:

```js rotas.js
import express, { Router } from 'express'

const livros = Router()
livros.get('/', () => {})
livros.post('/', () => {})
livros.get('/:id', () => {})

const app = express()
app.use('/livros', livros)

function listar(router, antes = '') {
  for (const { path, methods, router: dentro } of router.listRoutes()) {
    if (dentro) listar(dentro, antes + path)
    else console.log(methods.join(','), antes + path)
  }
}
listar(app.router)
```

```bash
node rotas.js
```

```text Resposta
GET,HEAD /livros/
POST /livros/
GET,HEAD /livros/:id
```

O `HEAD` aparece porque toda rota `GET` responde a ele também. Essa lista serve para conferir a [documentação](/conceitos/openapi-no-express) e para achar uma rota que ficou sem proteção.

## Observar sem mexer

As ferramentas de rastreio, como o OpenTelemetry, antes trocavam as funções do Express por outras. A versão 5.3 publica avisos em um canal do Node, o `express.router.request`, e quem quiser escuta com o `node:diagnostics_channel`. Você não precisa disso no dia a dia. Mas é bom saber que o caminho oficial existe.

> [!nao] Mexer no app.router.stack
>
> Muitos tutoriais percorrem essa lista para achar as rotas. Ela é um detalhe interno e já mudou do 4 para o 5. Use o `listRoutes`.

> [!atencao] Leia o código
>
> O arquivo principal do pacote `router` tem poucas centenas de linhas e é bem comentado. Ler uma vez, com este mini Express na cabeça, vale por muitos tutoriais.
