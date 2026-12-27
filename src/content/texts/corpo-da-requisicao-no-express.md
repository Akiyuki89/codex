> [!definicao]
>
> O **corpo** (*body*) é o conteúdo que vai **dentro** do pedido, como os dados de um cadastro. Ele chega em pedaços, como bytes. O **`express.json()`** junta os pedaços, lê o JSON e entrega um objeto em **`req.body`**.

> [!analogia] A caixa lacrada
>
> O carteiro entrega uma caixa fechada. Na etiqueta está escrito **o que há dentro**: “louça”, “livros”. Você só abre se souber lidar com aquilo. O `express.json()` abre as caixas marcadas como **JSON** e deixa as outras **fechadas**. A etiqueta é o cabeçalho `Content-Type`.

```animacao
caixa-lacrada-express
```

## Ligar o leitor

```ts app.ts
import express from 'express'

const app = express()
app.use(express.json())

app.post('/livros', (req, res) => {
  res.status(201).json({ recebido: req.body ?? 'nada' })
})

app.listen(3000)
```

```bash
curl -X POST http://localhost:3000/livros \
  -H 'Content-Type: application/json' \
  -d '{"titulo":"Vidas Secas","ano":1938}'
```

```json Resposta
{"recebido":{"titulo":"Vidas Secas","ano":1938}}
```

Aqui os tipos se mantêm: `1938` chega como **número**, diferente do que acontece em [`req.query`](/conceitos/query-string-no-express).

## O req.body veio undefined

É a dúvida número um. As causas, da mais comum para a menos:

1. **Faltou** o `app.use(express.json())`.
2. Ele está **depois** da rota no arquivo.
3. A etiqueta está errada. Sem `-H 'Content-Type: application/json'`, o `curl` diz que é formulário:

```bash
curl -X POST http://localhost:3000/livros -d '{"titulo":"Vidas Secas"}'
```

```json Resposta
{"recebido":"nada"}
```

No navegador é a mesma coisa: o `fetch` com `JSON.stringify` precisa do cabeçalho `Content-Type`.

## JSON quebrado

```bash
curl -i -X POST http://localhost:3000/livros \
  -H 'Content-Type: application/json' \
  -d '{"titulo":'
```

```http Resposta resumida
HTTP/1.1 400 Bad Request
<pre>SyntaxError: Unexpected end of JSON input</pre>
```

Sua rota nem chega a rodar. A resposta padrão é uma página HTML com detalhes internos. Um [tratador de erros](/conceitos/formato-de-erro-no-express) troca isso por um JSON limpo.

## O limite de tamanho

O corpo inteiro fica **na memória** antes de a rota rodar. Por isso há um limite, de **100 KB**. Acima dele, o Express responde **413**. Se uma rota precisa de mais, aumente **só nela**, e **antes** do leitor geral:

```ts limite.ts
import express from 'express'

const app = express()

app.post('/importar', express.json({ limit: '2mb' }), (req, res) => {
  res.json({ livros: req.body.length })
})

app.use(express.json())

app.post('/livros', (req, res) => {
  res.sendStatus(201)
})

app.listen(3000)
```

O arquivo `grande.json` tem uns 300 KB:

```bash
curl -X POST http://localhost:3000/importar \
  -H 'Content-Type: application/json' -d @grande.json
curl -X POST http://localhost:3000/livros -o /dev/null -w '%{http_code}\n' \
  -H 'Content-Type: application/json' -d @grande.json
```

```text Resposta
{"livros":10000}
413
```

> [!nao] limit de 50mb para todo mundo
>
> Uma rota precisava, e o limite subiu no `app.use`. Agora qualquer endereço aceita 50 MB, e poucos pedidos juntos enchem a memória.

## O que chega não é confiável

O `req.body` é o que **alguém digitou**. Pode faltar campo, sobrar campo ou vir uma lista no lugar de um texto. Até aqui, só sabemos que é um JSON bem escrito. Conferir o conteúdo é o trabalho da [validação](/conceitos/validacao-no-express).

> [!atencao] GET com corpo
>
> O HTTP não dá sentido ao corpo de um `GET`, e muitos programas no caminho o descartam. Para filtros, use a query. Para uma busca grande demais para o endereço, há o método novo `QUERY`, que o Express já aceita em `app.query`.
