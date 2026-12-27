> [!definicao]
>
> O **`res`** (de *response*) é o objeto com que você **monta e envia a resposta**. Ela tem três partes: o **status** (deu certo?), os **cabeçalhos** (informações) e o **corpo** (o conteúdo).

> [!analogia] Despachar a encomenda
>
> Você põe a **etiqueta** (o status), preenche a **nota** (os cabeçalhos), fecha a **caixa** (o corpo) e entrega ao caminhão. Depois que ele sai, não adianta correr atrás para trocar a etiqueta. Com o `res` é igual: enviou, **acabou**.

```animacao
despachar-a-encomenda-express
```

## Os jeitos de enviar

| Método | Envia | Use para |
| --- | --- | --- |
| `res.json(dado)` | JSON | APIs, quase sempre |
| `res.send(texto)` | HTML ou bytes | Textos curtos |
| [`res.render('pagina')`](/conceitos/templates-no-express) | Uma página montada | Sites |
| [`res.sendFile` e `res.download`](/conceitos/enviar-arquivos-no-express) | Um arquivo | Imagens, PDF |
| [`res.redirect('/novo')`](/conceitos/status-no-express) | “Vá para lá” | Mudança de endereço |
| `res.sendStatus(204)` | Só o status | Respostas sem conteúdo |
| `res.end()` | Nada mais | Encerrar |

Todos eles **encerram** a resposta. Chame um só.

## send ou json?

O `res.send` escolhe o tipo pelo que recebe: texto vira **HTML**, objeto vira JSON. O `res.json` é sempre JSON:

```ts app.ts
import express from 'express'

const app = express()

app.get('/texto', (req, res) => {
  res.send('123')
})

app.get('/json', (req, res) => {
  res.json('123')
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/texto
curl -i http://localhost:3000/json
```

```http Resposta resumida
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
123
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
"123"
```

Em uma API, use `res.json`. Assim o cliente nunca é surpreendido.

> [!nao] Texto do cliente no res.send
>
> `res.send('Olá, ' + req.query.nome)` sai como **HTML**. Se o nome for uma tag `<script>`, ela roda no navegador de quem abrir o link. É o ataque chamado [XSS](/conceitos/injecoes-no-express). Para texto puro: `res.type('text').send(…)`.

## Status e cabeçalhos primeiro

`status` e `set` devolvem o próprio `res`, então dá para emendar:

```ts emenda.ts
import express from 'express'

const app = express()

app.post('/livros', (req, res) => {
  res
    .status(201)
    .set('Location', '/livros/7')
    .json({ id: 7 })
})

app.get('/sinopse', (req, res) => {
  res.type('text').set('Content-Language', 'pt-BR').send('Dois irmãos e uma faca.')
})

app.listen(3000)
```

```bash
curl -i -X POST http://localhost:3000/livros
```

```http Resposta resumida
HTTP/1.1 201 Created
Location: /livros/7
Content-Type: application/json; charset=utf-8
{"id":7}
```

- **`res.set(nome, valor)`** define um cabeçalho. `res.get(nome)` lê de volta.
- **`res.append(nome, valor)`** soma mais um valor, sem apagar o anterior.
- **`res.type('text')`** define o `Content-Type` por apelido.

## Um endereço, dois formatos

O navegador quer uma página. O aplicativo quer JSON. O cabeçalho `Accept` diz a preferência, e o `res.format` atende:

```ts formato.ts
import express from 'express'

const app = express()
const livro = { id: 7, titulo: 'Vidas Secas' }

app.get('/livros/7', (req, res) => {
  res.format({
    json: () => res.json(livro),
    html: () => res.send(`<h1>${livro.titulo}</h1>`),
  })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/7 -H 'Accept: text/html'
curl http://localhost:3000/livros/7 -H 'Accept: application/json'
```

```text Resposta
<h1>Vidas Secas</h1>
{"id":7,"titulo":"Vidas Secas"}
```

Quem pede um formato que não existe recebe **406**. Quem aceita qualquer coisa recebe o **primeiro** da lista.

> [!atencao] Já enviei?
>
> `res.headersSent` é `true` depois que a resposta começou a sair. Quem escreve um [tratador de erros](/conceitos/erros-no-express) confere isso antes de tentar responder.
