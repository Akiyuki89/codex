> [!definicao]
>
> O Express guarda rotas e middlewares em uma **lista, na ordem em que você escreveu**. Para cada pedido, ele percorre a lista **de cima para baixo**, e a primeira rota que casar e responder encerra o assunto.

> [!analogia] A peneira de grãos
>
> Peneiras empilhadas separam grãos por tamanho. Se a de **furo largo** fica no topo, segura quase tudo, e nada chega às de baixo. A ordem certa é da mais **específica** para a mais **geral**. Uma rota com `:id` é uma peneira que segura qualquer palavra.

```animacao
peneiras-empilhadas-express
```

## A rota que engole a outra

```ts app.ts
import express from 'express'

const app = express()

app.get('/livros/:id', (req, res) => {
  res.json({ rota: 'um livro', id: req.params.id })
})

app.get('/livros/novidades', (req, res) => {
  res.json({ rota: 'novidades' })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/novidades
```

```json Resposta
{"rota":"um livro","id":"novidades"}
```

`novidades` casou com `:id`, e a segunda rota **nunca roda**. Não há aviso nenhum. A correção é trocar a ordem:

```ts Na ordem certa
app.get('/livros/novidades', (req, res) => {
  res.json({ rota: 'novidades' })
})

app.get('/livros/:id', (req, res) => {
  res.json({ rota: 'um livro', id: req.params.id })
})
```

```bash
curl http://localhost:3000/livros/novidades
```

```json Resposta
{"rota":"novidades"}
```

## A ordem de um arquivo inteiro

**De cima para baixo**

```fluxo
O que vale para todos: segurança, log, leitura do corpo
As rotas fixas
As rotas com parâmetro
O aviso de endereço não encontrado
O tratamento de erros
```

As duas últimas ficam no fim porque são a **rede de baixo**. Só devem pegar o que ninguém pegou. Veja [erros no Express](/conceitos/erros-no-express).

## Várias funções na mesma rota

Uma rota aceita uma fila de funções. Cada uma decide se passa adiante com `next()`:

```ts fila.ts
import express, { type RequestHandler } from 'express'

const app = express()

const exigirNumero: RequestHandler<{ id: string }> = (req, res, next) => {
  if (/^\d+$/.test(req.params.id)) next()
  else next('route')
}

app.get('/livros/:id', exigirNumero, (req, res) => {
  res.json({ rota: 'por número', id: Number(req.params.id) })
})

app.get('/livros/:apelido', (req, res) => {
  res.json({ rota: 'por apelido', apelido: req.params.apelido })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/7
curl http://localhost:3000/livros/torto-arado
```

```json Resposta
{"rota":"por número","id":7}
{"rota":"por apelido","apelido":"torto-arado"}
```

O `next('route')` diz: “esta rota não é para ele, **pule para a próxima**”. Já `next()` segue na mesma fila.

## O mesmo caminho, sem repetir

```ts rota-unica.ts
import express from 'express'

const app = express()

app
  .route('/livros')
  .get((req, res) => {
    res.json([])
  })
  .post((req, res) => {
    res.status(201).json({ id: 1 })
  })
  .all((req, res) => {
    res.status(405).set('Allow', 'GET, HEAD, POST').json({ erro: 'Método não aceito' })
  })

app.listen(3000)
```

```bash
curl -i -X DELETE http://localhost:3000/livros
```

```http Resposta resumida
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST
{"erro":"Método não aceito"}
```

O `app.route` escreve o caminho uma vez. O `.all` no fim responde **405**, “método não aceito”, para o que sobrou. Sem ele, o Express responderia 404, o que é menos preciso, mas aceitável.

> [!atencao] A mesma regra vale para os middlewares
>
> Um [middleware](/conceitos/middleware-do-express) só alcança as rotas escritas **depois** dele. Quando algo “não funciona só em uma rota”, olhe primeiro a posição dela no arquivo.
