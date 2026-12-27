> [!definicao]
>
> O **`app`** é o objeto que `express()` devolve. Ele guarda **as rotas**, **os middlewares** e **as configurações** da aplicação. Abrir a porta é um passo à parte.

> [!analogia] O food truck
>
> Você equipa o carro: chapa, freezer, cardápio. Ele já está **completo dentro da garagem**. Abrir ao público é outra decisão: escolher a rua e levantar a janela. Dá até para cozinhar **sem sair da garagem**, só para provar a receita. É o que os testes fazem com o `app`.

```animacao
food-truck-na-garagem-express
```

## Montar num arquivo, abrir em outro

```ts app.ts
import express from 'express'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ servico: 'biblioteca' })
})
```

```ts servidor.ts
import { app } from './app.ts'

const porta = Number(process.env.PORT ?? 3000)

app.listen(porta, (erro) => {
  if (erro) throw erro
  console.log(`Biblioteca na porta ${porta}`)
})
```

```text Terminal
Biblioteca na porta 3000
```

Por que dois arquivos? O [teste](/conceitos/testes-no-express) importa o `app.ts` e faz pedidos **sem ocupar porta fixa**. E o `app.ts` fala só de comportamento, sem saber onde vai rodar.

O `process.env.PORT` lê a porta de uma [variável de ambiente](/conceitos/configuracao-no-express). Muitas hospedagens escolhem a porta e avisam por ali.

## Configurações

`app.set(nome, valor)` muda uma configuração. `app.get(nome)`, com **um parâmetro só**, lê. Para ligar e desligar, há `app.enable` e `app.disable`.

```ts configuracoes.ts
import express from 'express'

const app = express()

app.set('json spaces', 2)
app.set('trust proxy', 1)

console.log(app.get('env'))
console.log(app.get('query parser'))
console.log(app.enabled('x-powered-by'))
```

```bash
node configuracoes.ts
```

```text Resposta
development
simple
true
```

As que mais aparecem:

| Nome | Padrão | Para que serve |
| --- | --- | --- |
| `env` | `NODE_ENV`, ou `development` | Dizer se é desenvolvimento ou produção |
| `x-powered-by` | ligado | Envia `X-Powered-By: Express`. Desligue: só serve para bisbilhoteiro |
| `trust proxy` | `false` | Acreditar no que o [proxy](/conceitos/trust-proxy-no-express) conta |
| `query parser` | `simple` | Como ler o que vem depois do `?` |
| `json spaces` | nenhum | Recuar o JSON, útil para ler no terminal |
| `etag` | `weak` | Gerar a etiqueta do [cache](/conceitos/cache-no-express) |
| `views` e `view engine` | pasta `views` e nenhum | [Páginas montadas no servidor](/conceitos/templates-no-express) |
| `case sensitive routing` | desligado | Tratar `/Livros` e `/livros` como diferentes |
| `strict routing` | desligado | Tratar `/livros` e `/livros/` como diferentes |

## Dados do programa inteiro

`app.locals` é um objeto livre, que vive enquanto o programa vive:

```ts com-locals.ts
import express from 'express'

const app = express()
app.locals.nome = 'Biblioteca do Bairro'

app.get('/', (req, res) => {
  res.send(req.app.locals.nome)
})
app.listen(3000)
```

De dentro de uma rota, `req.app` devolve o mesmo `app`. O uso mais comum é dar às páginas o nome do site.

> [!nao] Guardar usuário no app.locals
>
> Ele é **um só para todos os pedidos**. Ponha ali a pessoa logada, e o próximo visitante vê o nome dela. O que é de um pedido vai em [res.locals](/conceitos/dados-entre-middlewares-no-express).

> [!atencao] O app é uma função
>
> `express()` devolve uma função `(req, res) => …` com métodos pendurados. Por isso ele cabe em `http.createServer(app)`, o que ajuda no dia de juntar [WebSocket](/conceitos/websocket-no-express) na mesma porta.
