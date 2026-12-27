> [!definicao]
>
> **Arquivos estáticos** são os que o servidor entrega **sem mudar nada**: imagens, CSS, JavaScript, PDF. O **`express.static('pasta')`** publica uma pasta inteira.

> [!analogia] A vitrine
>
> O que está na **vitrine**, quem passa na rua vê, a qualquer hora, sem falar com ninguém. O **estoque** fica atrás da porta. Funciona muito bem, desde que ninguém deixe o **cofre** na vitrine. A pasta `public` é a vitrine.

```animacao
vitrine-da-loja-express
```

## Publicar uma pasta

```text public/estilo.css
body { font-family: sans-serif; }
```

```ts app.ts
import path from 'node:path'
import express from 'express'

const app = express()

app.use(express.static(path.join(import.meta.dirname, 'public')))

app.listen(3000)
```

```bash
curl -i http://localhost:3000/estilo.css
```

```http Resposta
HTTP/1.1 200 OK
X-Powered-By: Express
Accept-Ranges: bytes
Cache-Control: public, max-age=0
Last-Modified: Sun, 27 Dec 2026 21:42:52 GMT
ETag: W/"22-1a2b974d87a"
Content-Type: text/css; charset=utf-8
Content-Length: 34
Date: Sun, 27 Dec 2026 21:42:52 GMT
Connection: keep-alive
Keep-Alive: timeout=5

body { font-family: sans-serif; }
```

O nome da pasta **não aparece** no endereço: é `/estilo.css`, e não `/public/estilo.css`. Pedir `/` entrega o `index.html`, se houver.

- **`import.meta.dirname`** é a pasta **deste arquivo**. Escrever só `'public'` depende de onde você ligou o programa, e falha quando outro script o chama de outro lugar.
- Se o arquivo não existe, o middleware chama `next()`, e a fila continua.
- Um endereço com `../` não escapa da pasta.

## Com prefixo

```ts prefixo.ts
import path from 'node:path'
import express from 'express'

const app = express()
const pasta = path.join(import.meta.dirname, 'public')

app.use('/arquivos', express.static(pasta, { index: false }))
app.listen(3000)
```

Agora é `/arquivos/estilo.css`. O prefixo separa os arquivos das rotas da API.

## Guardar no navegador

Por padrão, o navegador pergunta **toda vez** se o arquivo mudou. As ferramentas de build criam nomes com um código, como `app.4f3a.js`. Se o conteúdo muda, o nome muda. Esses podem ficar guardados por muito tempo:

```ts guardar.ts
import path from 'node:path'
import express from 'express'

const app = express()
const pasta = path.join(import.meta.dirname, 'public')

app.use('/assets', express.static(path.join(pasta, 'assets'), {
  maxAge: '1y',
  immutable: true,
}))
app.use(express.static(pasta))
app.listen(3000)
```

```bash
curl -i http://localhost:3000/assets/app.4f3a.js
```

```http Resposta resumida
HTTP/1.1 200 OK
Cache-Control: public, max-age=31536000, immutable
Content-Type: text/javascript; charset=utf-8
```

O `index.html` fica **fora** dessa regra: é ele que aponta para os nomes novos. Mais em [cache](/conceitos/cache-no-express).

## Um site em React ou Vue junto da API

Nesses sites, `/livros/7` é uma tela, e não um arquivo. O servidor entrega o `index.html` para qualquer endereço que não seja da API:

```ts spa.ts
import path from 'node:path'
import express from 'express'

const app = express()
const dist = path.join(import.meta.dirname, 'public')

app.get('/api/livros', (req, res) => {
  res.json([])
})
app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Endereço não encontrado' })
})

app.use(express.static(dist))
app.get('/{*resto}', (req, res) => {
  res.sendFile('index.html', { root: dist })
})

app.listen(3000)
```

A linha do `/api` importa: sem ela, um endereço errado da API devolveria uma **página**, e o aplicativo tentaria ler HTML como JSON.

> [!nao] express.static na raiz do projeto
>
> `express.static('.')` publica o código, o `package.json` e o que mais houver ali. Tenha uma pasta **só** para o que é público.

> [!atencao] A pasta .well-known
>
> Arquivos e pastas com ponto na frente respondem 404. Alguns serviços pedem `/.well-known/…`. Libere só essa: `app.use('/.well-known', express.static('public/.well-known', { dotfiles: 'allow' }))`.
