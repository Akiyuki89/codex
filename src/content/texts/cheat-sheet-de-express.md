> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Express **5.3**. Segurança, banco e produção estão na [segunda cola](/conceitos/cheat-sheet-de-express-em-producao).

## Começar

```bash
npm init -y && npm pkg set type=module
npm install express
npm install --save-dev typescript @types/express @types/node
node --watch src/server.ts
```

## Um app inteiro

```ts app.ts
import express, { Router, type ErrorRequestHandler, type RequestHandler } from 'express'

const app = express()

app.use(express.json()) // lê o corpo em JSON
app.use(express.static('public')) // entrega arquivos

const cronometro: RequestHandler = (req, res, next) => {
  const inicio = performance.now()
  res.on('finish', () => console.log(req.path, performance.now() - inicio))
  next()
}
app.use(cronometro)

const livros = Router()
livros.get('/', (req, res) => void res.json([]))
livros.get('/:id', async (req, res) => void res.json({ id: req.params.id }))
app.use('/livros', livros)

app.use((req, res) => void res.status(404).json({ erro: 'Não encontrado' }))

const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) return next(erro)
  console.error(erro)
  res.status(erro.status ?? 500).json({ erro: 'Algo deu errado' })
}
app.use(tratarErros)

app.listen(3000, (erro) => {
  if (erro) throw erro
})
```

A **ordem** é essa mesma: leitores, middlewares, rotas, 404, erros.

## Caminhos

| Escreva | Combina com | Chega em |
| --- | --- | --- |
| `/livros/:id` | `/livros/7` | `req.params.id` |
| `/livros{/:id}` | `/livros` e `/livros/7` | `req.params.id`, se houver |
| `/arquivos/*caminho` | `/arquivos/a/b` | `req.params.caminho`, uma lista |
| `/{*tudo}` | Qualquer um, inclusive `/` | `req.params.tudo` |
| `['/a', '/b']` | Os dois | |

Detalhes em [caminhos do Express 5](/conceitos/caminhos-do-express-5).

## O pedido

| Quero | Use |
| --- | --- |
| Parte do caminho | `req.params.id` |
| Depois do `?` | `req.query.pagina` |
| O corpo | `req.body` |
| Um cabeçalho | `req.get('Authorization')` |
| O IP | `req.ip`, com o [`trust proxy`](/conceitos/trust-proxy-no-express) certo |
| Um cookie | `req.cookies.tema`, com o [`cookie-parser`](/conceitos/cookies-no-express) |
| Método, caminho, protocolo | `req.method`, `req.path`, `req.protocol` |
| Saber se o cliente saiu | `req.signal` |

## A resposta

| Quero | Use |
| --- | --- |
| Enviar JSON | `res.json(dados)` |
| Criado, com o endereço | `res.status(201).location('/livros/7').json(livro)` |
| Só o status | `res.sendStatus(204)` |
| Texto ou HTML | `res.send('<p>oi</p>')` |
| Redirecionar | `res.redirect(303, '/livros')` |
| Um arquivo | `res.sendFile('capa.jpg', { root: 'capas' })` |
| Baixar | `res.download('relatorio.pdf')` |
| Uma página | `res.render('livros', { livros })` |
| Cabeçalho e cookie | `res.set('X-A', '1')`, `res.cookie('tema', 'escuro', opcoes)` |
| Guardar para a próxima função | `res.locals.usuario = usuario` |

Nenhum deles **para** a função. Ponha o `return` você.

## next

| Chamada | Vai para |
| --- | --- |
| `next()` | A próxima função que combina |
| `next(erro)` | O tratador de erros |
| `next('route')` | A próxima rota, pulando o resto desta |
| `next('router')` | Fora deste Router |
| `throw` ou promessa rejeitada | O tratador de erros |

## Os que vêm junto

| Middleware | Para |
| --- | --- |
| `express.json({ limit: '100kb' })` | Corpo em JSON |
| `express.urlencoded()` | [Formulário](/conceitos/formularios-no-express) comum |
| `express.raw({ type: 'application/json' })` | Bytes crus, para [webhooks](/conceitos/webhooks-no-express) |
| `express.text()` | Texto puro |
| `express.static('public')` | [Arquivos](/conceitos/arquivos-estaticos-no-express) |

> [!atencao] Travou?
>
> Vá para os [erros comuns](/conceitos/erros-comuns-no-express) e procure a mensagem. Para ver cada passo, ligue com `DEBUG=express:*,router:* node app.ts`.
