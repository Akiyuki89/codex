> [!definicao]
>
> Um **middleware** é uma função que roda **entre** a chegada do pedido e a resposta. Ela recebe `(req, res, next)` e escolhe: **responder ali mesmo** ou chamar **`next()`** para passar ao próximo da fila.

> [!analogia] O embarque no aeroporto
>
> Antes do avião, você passa pelo **balcão**, pelo **raio-X** e pelo **portão**. Cada posto faz uma coisa só. Está tudo certo? “Pode seguir.” Falta o documento? Você **volta dali mesmo**, e o piloto nem fica sabendo. Os postos são os middlewares. O avião é a sua rota.

```animacao
embarque-no-aeroporto-express
```

## O primeiro

```ts app.ts
import express from 'express'

const app = express()

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`)
  next()
})

app.get('/livros', (req, res) => {
  res.json([])
})

app.listen(3000)
```

Cada pedido, para **qualquer** endereço, passa primeiro por ali. Depois de um `curl` em `/livros`, o terminal do servidor mostra:

```text Terminal
GET /livros
```

O `next()` é o “pode seguir”. Sem ele, o passageiro fica parado no raio-X para sempre.

## O que um middleware pode fazer

| Ação | Exemplo |
| --- | --- |
| **Observar** e passar | Registrar o pedido em [log](/conceitos/logs-no-express) |
| **Completar** o pedido e passar | [`express.json()`](/conceitos/corpo-da-requisicao-no-express), que preenche o `req.body` |
| **Barrar** e responder | Exigir [login](/conceitos/login-no-express) |
| **Ajustar** a resposta | Pôr [cabeçalhos de segurança](/conceitos/helmet-no-express) |
| **Avisar** de um erro | Chamar `next(erro)` |

## Onde ele vale

```ts alcance.ts
import express, { type RequestHandler } from 'express'

const app = express()

const marcar = (nome: string): RequestHandler => (req, res, next) => {
  res.append('X-Passou-Por', nome)
  next()
}

app.use(marcar('todos'))
app.use('/admin', marcar('admin'))

app.get('/livros', marcar('so-esta-rota'), (req, res) => {
  res.json([])
})

app.get('/admin/relatorio', (req, res) => {
  res.json({})
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/livros
curl -i http://localhost:3000/admin/relatorio
```

```http Resposta resumida
HTTP/1.1 200 OK
X-Passou-Por: todos
X-Passou-Por: so-esta-rota
HTTP/1.1 200 OK
X-Passou-Por: todos
X-Passou-Por: admin
```

| Escrito como | Vale para |
| --- | --- |
| `app.use(fn)` | Tudo que vem depois dele |
| `app.use('/admin', fn)` | `/admin` e o que estiver embaixo |
| `app.get('/livros', fn, rota)` | Só aquela rota |
| `router.use(fn)` | Só aquele [Router](/conceitos/router-do-express) |

O `app.use('/admin')` casa pelo **começo** do endereço, em qualquer método. O `app.get('/admin')` casa com o endereço **inteiro**.

## A ordem é tudo

O Express percorre a fila de cima para baixo. Um posto colocado **depois** do avião não revista ninguém:

> [!nao] Proteção depois da rota
>
> `app.get('/admin', …)` na linha 10 e `app.use(exigirLogin)` na linha 20. A rota responde antes, e a conferência nunca acontece. Não aparece erro nenhum.

> [!sim] Do geral para o particular
>
> Segurança e log primeiro. Depois a leitura do corpo. Depois o login. Depois as rotas. Por último, o [404 e os erros](/conceitos/erros-no-express).

## Quando usar

Use quando a mesma etapa vale para **várias rotas**. Se só uma precisa, escreva na própria rota. Se é uma regra do negócio, como “cada leitor pega no máximo três livros”, ela pertence ao [serviço](/conceitos/camadas-no-express), e não a um middleware.

> [!atencao] Não é invenção do Express
>
> A ideia de uma fila em que cada um resolve ou passa adiante tem nome: [Chain of Responsibility](/conceitos/chain-of-responsibility). O [NestJS](/conceitos/middlewares-do-nestjs) usa a mesma função `(req, res, next)`.
