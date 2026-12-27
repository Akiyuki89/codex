> [!definicao]
>
> Além de JSON, um servidor pode entregar **arquivos estáticos** (imagens, CSS, PDF), que são sempre iguais, e **páginas**, que são montadas na hora com dados. No Fastify, o primeiro trabalho é do `@fastify/static`, e o segundo, do `@fastify/view`.

> [!analogia] A vitrine
>
> A vitrine da padaria mostra o que você **escolheu pôr nela**. Quem passa vê e aponta. O caderno de receitas e o cofre ficam lá dentro, e ninguém os alcança pelo vidro. A pasta `publico/` é a vitrine: o que estiver nela, o mundo vê.

```animacao
vitrine-da-padaria-fastify
```

## Uma pasta à vista

```bash
npm install @fastify/static @fastify/view eta
```

```css publico/estilo.css
h1 { color: brown; }
```

```ts servidor.ts
import { join } from 'node:path'
import estaticos from '@fastify/static'
import view from '@fastify/view'
import { Eta } from 'eta'
import Fastify from 'fastify'

const app = Fastify()

app.register(estaticos, {
  root: join(import.meta.dirname, 'publico'),
  prefix: '/publico/',
  dotfiles: 'ignore',
})

app.register(view, {
  engine: { eta: new Eta() },
  root: join(import.meta.dirname, 'paginas'),
})

app.get('/tabela', async (_request, reply) => reply.download('estilo.css', 'tabela.css'))

app.get<{ Querystring: { nome?: string } }>('/', async (request, reply) => {
  const produtos = [{ nome: 'Sonho', preco: 6.5 }, { nome: 'Pão', preco: 0.9 }]
  return reply.viewAsync('inicio.eta', { nome: request.query.nome ?? 'visitante', produtos })
})

await app.listen({ port: 3000 })
```

```html paginas/inicio.eta
<h1>Olá, <%= it.nome %></h1>
<ul>
<% for (const p of it.produtos) { %>
  <li><%= p.nome %>: R$ <%= p.preco.toFixed(2) %></li>
<% } %>
</ul>
```

```bash
curl -i http://localhost:3000/publico/estilo.css
```

```http
HTTP/1.1 200 OK
accept-ranges: bytes
cache-control: public, max-age=0
last-modified: Sun, 27 Dec 2026 21:50:57 GMT
etag: W/"15-1a2b97c41ba"
content-type: text/css; charset=utf-8
content-length: 21

h1 { color: brown; }
```

O tipo saiu certo pela extensão do arquivo. O `etag` e o `last-modified` permitem ao navegador perguntar "mudou?" em vez de baixar de novo. É o assunto de [cache](/conceitos/cache-e-compressao-no-fastify).

O `dotfiles: 'ignore'` esconde arquivos que começam com ponto. Neste plugin, o padrão é **mostrar**: um `.env` esquecido na pasta seria entregue a quem pedisse.

O `reply.download` manda o navegador salvar o arquivo, com o nome que você der.

## Uma página com dados

Dentro do modelo, `<%= %>` escreve um valor e `<% %>` roda JavaScript:

```bash
curl http://localhost:3000/
curl 'http://localhost:3000/?nome=<script>roubar()</script>'
```

```html
<h1>Olá, visitante</h1>
<ul>
  <li>Sonho: R$ 6.50</li>
  <li>Pão: R$ 0.90</li>
</ul>
<h1>Olá, &lt;script&gt;roubar()&lt;/script&gt;</h1>
<ul>
  <li>Sonho: R$ 6.50</li>
  <li>Pão: R$ 0.90</li>
</ul>
```

O segundo visitante tentou enfiar código na página. O `<%= %>` **escapou** o texto: o navegador mostra as letras, e não executa nada.

> [!nao] O outro símbolo
>
> O Eta tem também o `<%~ %>`, que escreve sem escapar. Nunca o use com texto que veio de fora. É a porta do ataque chamado XSS.

O `@fastify/view` aceita outros motores, como EJS, Handlebars, Pug e Nunjucks. Com `NODE_ENV=production`, ele guarda os modelos prontos na memória.

## Um site em React ou Vue

Esses sites viram uma pasta de arquivos, e o navegador cuida dos endereços. Se alguém abre `/pedidos/42` direto, o arquivo não existe no servidor. Nesse caso, devolva o `index.html`:

```html dist/index.html
<div id="root"></div>
```

```ts spa.ts
import { join } from 'node:path'
import estaticos from '@fastify/static'
import Fastify from 'fastify'

const app = Fastify()
app.register(estaticos, { root: join(import.meta.dirname, 'dist') })
app.get('/api/produtos', async () => [{ nome: 'Sonho' }])

app.setNotFoundHandler((request, reply) => {
  if (request.method !== 'GET' || request.url.startsWith('/api/')) {
    return reply.code(404).send({ erro: 'Não encontrado' })
  }
  return reply.sendFile('index.html')
})

for (const url of ['/pedidos/42', '/api/errado']) {
  const { statusCode, body } = await app.inject(url)
  console.log(url, statusCode, body.trim())
}
```

```bash
node spa.ts
```

```text
/pedidos/42 200 <div id="root"></div>
/api/errado 404 {"erro":"Não encontrado"}
```

Sem o `if`, um endereço errado da API devolveria HTML com status 200, e o site quebraria ao tentar ler JSON.

> [!sim] Duas pastas
>
> Registre o plugin duas vezes, com prefixos diferentes. Na segunda, passe `decorateReply: false`, porque o `reply.sendFile` já foi criado na primeira.

> [!atencao] Quem deve servir arquivos
>
> O Fastify dá conta. Com muito acesso, porém, é melhor deixar os arquivos num [proxy reverso](/conceitos/proxy-reverso-no-fastify) ou numa CDN, uma rede de servidores perto do visitante. O Node fica livre para o que precisa de código.
