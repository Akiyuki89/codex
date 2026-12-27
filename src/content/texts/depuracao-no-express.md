> [!definicao]
>
> **Depurar** é descobrir **onde** o programa faz algo diferente do que você esperava. No Express, a pergunta costuma ser: *por que este pedido não chegou na minha função?*

> [!analogia] O rastreio da encomenda
>
> O pacote não chegou. Você não sai procurando na rua: abre o **rastreio**. “Saiu do centro.” “Passou pela filial.” “Parado na alfândega.” A última linha diz **onde** está o problema. O Express também tem rastreio, só que vem desligado.

```animacao
rastreio-da-encomenda-express
```

## O servidor do exemplo

```ts app.ts
import express from 'express'

const app = express()
app.use(express.json())
app.use(function registrarVisita(req, res, next) {
  next()
})

app.get('/livros', (req, res) => {
  res.json([])
})
app.get('/livros/:id', (req, res) => {
  res.json({ id: req.params.id })
})

app.listen(3000)
```

## Primeiro, o pedido cru

O navegador esconde detalhes e guarda respostas antigas. O `curl -i` mostra **o que o servidor respondeu de fato**:

```bash
curl -i -X POST http://localhost:3000/livros
```

```http Resposta resumida
HTTP/1.1 404 Not Found
Content-Type: text/html; charset=utf-8
<pre>Cannot POST /livros</pre>
```

“Cannot POST /livros” diz tudo: o endereço existe, mas **ninguém atende POST** nele.

## Ligar o rastreio

O Express narra seus passos quando a variável `DEBUG` está ligada:

```bash
DEBUG=router,router:* node app.ts
```

Um pedido a `/livros/7` imprime:

```text Terminal
2026-12-27T21:42:37.436Z router dispatching GET /livros/7
2026-12-27T21:42:37.437Z router jsonParser  : /livros/7
2026-12-27T21:42:37.437Z router registrarVisita  : /livros/7
```

Leia de cima para baixo: o pedido chegou, passou pelo `jsonParser` e pelo `registrarVisita`. Só os middlewares aparecem aqui, pelo **nome da função**, então dê nome às suas. Uma etapa esperada que **não aparece** foi registrada depois, ou não casou com o endereço. Para ver também as configurações, use `DEBUG=express:*,router,router:*`.

## Listar as rotas

Desde o Express 5.3, o roteador sabe dizer o que tem dentro:

```js listar.js
import express from 'express'

const app = express()
app.get('/livros', (req, res) => res.json([]))
app.post('/livros', (req, res) => res.sendStatus(201))
app.get('/livros/:id', (req, res) => res.json({}))

for (const rota of app.router.listRoutes()) {
  console.log(rota.methods?.join(','), rota.path)
}
```

```bash
node listar.js
```

```text Resposta
GET,HEAD /livros
POST /livros
GET,HEAD /livros/:id
```

Um [Router](/conceitos/router-do-express) montado aparece com o campo `router`, e você chama `listRoutes()` nele também. O exemplo está em JavaScript de propósito: a versão 5.0.6 dos tipos ainda não conhece esse método.

## Parar no meio

```bash
node --inspect app.ts
```

Abra `chrome://inspect` no Chrome e clique em *inspect*. Marque uma linha, faça o pedido, e o programa **para ali**, com todas as variáveis à mostra. No VS Code, o terminal *JavaScript Debug Terminal* faz o mesmo sem configurar nada.

> [!sim] A ordem que economiza tempo
>
> 1. O `curl -i` mostra o que volta.
>
> 2. O `DEBUG` mostra por onde passou.
>
> 3. O depurador mostra o que havia nas variáveis.

> [!atencao] O pedido que nunca responde
>
> Se o `curl` fica parado, nenhuma função enviou resposta e nenhuma chamou `next()`. O rastreio mostra a última etapa: o defeito está **nela**. Veja como funciona o [next](/conceitos/next-no-express).
