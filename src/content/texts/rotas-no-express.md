> [!definicao]
>
> Uma **rota** liga três coisas: um **método** (o que a pessoa quer fazer), um **caminho** (onde) e uma **função** (quem resolve). No Express, ela se escreve `app.metodo(caminho, função)`.

> [!analogia] Os guichês do cartório
>
> No cartório, “certidão” é o **assunto**. Mas **pedir** uma certidão, **registrar** uma nova e **corrigir** a antiga são guichês diferentes. Não basta dizer o assunto: você diz também **o que quer fazer**. O caminho é o assunto. O método é a ação.

```animacao
guiches-do-cartorio-express
```

## Os métodos

O [HTTP](/conceitos/http) tem um verbo para cada intenção:

| Método | Intenção | No Express |
| --- | --- | --- |
| `GET` | Ler | `app.get` |
| `POST` | Criar, ou mandar fazer algo | `app.post` |
| `PUT` | Substituir por inteiro | `app.put` |
| `PATCH` | Mudar só uma parte | `app.patch` |
| `DELETE` | Apagar | `app.delete` |

O navegador manda `GET` quando você digita um endereço. Os outros vêm de formulários, de JavaScript ou de ferramentas como o `curl`.

## Um assunto, várias ações

```ts app.ts
import express from 'express'

const app = express()
app.use(express.json())

let proximoId = 2
let livros = [{ id: 1, titulo: 'Torto Arado' }]

app.get('/livros', (req, res) => {
  res.json(livros)
})

app.post('/livros', (req, res) => {
  const livro = { id: proximoId++, titulo: String(req.body.titulo) }
  livros.push(livro)
  res.status(201).json(livro)
})

app.delete('/livros/:id', (req, res) => {
  livros = livros.filter((livro) => livro.id !== Number(req.params.id))
  res.status(204).end()
})

app.listen(3000)
```

Repare: `/livros` aparece em duas rotas. O Express olha **o método e o caminho juntos**. A linha com `express.json()` ensina o servidor a ler o [corpo do pedido](/conceitos/corpo-da-requisicao-no-express).

```bash
curl -X POST http://localhost:3000/livros \
  -H 'Content-Type: application/json' \
  -d '{"titulo":"Vidas Secas"}'
```

```json Resposta
{"id":2,"titulo":"Vidas Secas"}
```

```bash
curl http://localhost:3000/livros
```

```json Resposta
[{"id":1,"titulo":"Torto Arado"},{"id":2,"titulo":"Vidas Secas"}]
```

## Toda rota termina com uma resposta

O pedido fica **aberto** até alguém responder. Uma função que não responde deixa o cliente esperando:

> [!nao] Esquecer de responder
>
> `app.get('/livros', (req, res) => { buscarLivros() })`. A busca acontece, ninguém envia o resultado, e a página gira sem parar.

> [!sim] Responder uma vez, e só uma
>
> Um `res.json`, `res.send`, `res.render` ou `res.end` em cada caminho do código. Depois de um `if` que responde, use `return` para a função não seguir adiante.

Responder duas vezes também é defeito, com a mensagem mais famosa do Express:

```ts duas-vezes.ts
import express from 'express'

const app = express()

app.get('/livros/:id', (req, res) => {
  if (req.params.id === '0') {
    res.status(400).json({ erro: 'Número inválido' }) // faltou o return
  }
  res.json({ id: req.params.id })
})

app.listen(3000)
```

```text Terminal
Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client
```

## Um caminho para qualquer método

`app.all('/relatorios', …)` atende todos os métodos naquele endereço. Serve para uma conferência antes das rotas de verdade. Para uma etapa que vale para **todos os endereços**, o caminho é o [middleware](/conceitos/middleware-do-express).

> [!atencao] HEAD e OPTIONS vêm de brinde
>
> Quem cria um `app.get` ganha o `HEAD`, que devolve só os cabeçalhos. E o Express responde sozinho ao `OPTIONS`, listando os métodos daquele endereço.
