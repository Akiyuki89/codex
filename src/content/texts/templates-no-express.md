> [!definicao]
>
> Um **template** é um arquivo HTML com **espaços a preencher**. O **motor de templates** (*view engine*) junta o arquivo com os dados e produz a página pronta. O Express aceita vários motores. Aqui usamos o **EJS**, que é HTML com pedaços de JavaScript.

> [!analogia] O convite de festa
>
> A gráfica imprime cem convites iguais: “Querido(a) ______, venha à festa”. À mão, você só completa o **nome**. O desenho, o endereço e a hora já estão lá. O template é o convite impresso, e os dados são a caneta.

```animacao
convite-de-festa-express
```

## Ligar o motor

```bash
npm install ejs
```

```ts app.ts
import path from 'node:path'
import express from 'express'

const app = express()

app.set('view engine', 'ejs')
app.set('views', path.join(import.meta.dirname, 'views'))
app.locals.site = 'Biblioteca do Bairro'

const livros = [
  { id: 1, titulo: 'Torto Arado', disponivel: true },
  { id: 2, titulo: 'Vidas <Secas>', disponivel: false },
]

app.get('/', (req, res) => {
  res.render('livros', { titulo: 'Acervo', livros })
})

app.listen(3000)
```

## Os arquivos

```text views/livros.ejs
<%- include('partes/topo', { titulo }) %>

<ul>
<% for (const livro of livros) { -%>
  <li><%= livro.titulo %><%= livro.disponivel ? '' : ' (emprestado)' %></li>
<% } -%>
</ul>

<%- include('partes/rodape') %>
```

```text views/partes/topo.ejs
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title><%= titulo %> | <%= site %></title>
</head>
<body>
<h1><%= titulo %></h1>
```

O `views/partes/rodape.ejs` só fecha o `</body>` e o `</html>`.

```bash
curl http://localhost:3000/
```

```html Resposta
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Acervo | Biblioteca do Bairro</title>
</head>
<body>
<h1>Acervo</h1>

<ul>
  <li>Torto Arado</li>
  <li>Vidas &lt;Secas&gt; (emprestado)</li>
</ul>

</body>
</html>
```

| Sinal | O que faz |
| --- | --- |
| `<%= valor %>` | Mostra o valor, **com proteção** |
| `<%- valor %>` | Mostra como HTML, **sem proteção** |
| `<% código %>` | Roda JavaScript, sem mostrar nada |
| `-%>` no fim | Não deixa linha em branco |

O `site` não foi passado em lugar nenhum da rota: o template enxerga também o [`app.locals`](/conceitos/app-do-express) e o [`res.locals`](/conceitos/dados-entre-middlewares-no-express).

## A proteção

Repare no segundo livro: `<Secas>` saiu como `&lt;Secas&gt;`. O navegador mostra o texto e **não** o entende como uma tag.

> [!nao] O sinal de menos com dado de alguém
>
> `<%- comentario %>` deixa um `<script>` escrito por um visitante **rodar** no navegador dos outros. É o ataque [XSS](/conceitos/injecoes-no-express). Use `<%-` só com o `include` e com HTML seu.

> [!nao] Entregar o pedido inteiro
>
> `res.render('livros', req.query)` deixa o cliente escolher **opções do motor**. Monte o objeto campo por campo.

## O formulário que volta preenchido

Quando há erro, mostre a **mesma página**, com o que a pessoa já digitou:

```text views/novo.ejs
<form action="/livros" method="post">
  <input name="titulo" value="<%= titulo %>">
  <% if (erro) { %><p role="alert"><%= erro %></p><% } %>
  <button>Guardar</button>
</form>
```

```ts formulario.ts
app.get('/livros/novo', (req, res) => {
  res.render('novo', { titulo: '', erro: null })
})

app.post('/livros', (req, res) => {
  const titulo = String(req.body?.titulo ?? '').trim()
  if (titulo.length < 3) {
    res.status(400).render('novo', { titulo, erro: 'Use ao menos 3 letras' })
    return
  }
  res.redirect(303, '/')
})
```

## Quando usar

> [!sim] Bom para
>
> Painéis internos, blogs, sites de conteúdo e formulários. Uma linguagem só, um deploy só, e a página chega pronta.

> [!nao] Talvez não
>
> Telas com muita interação, como um editor. Aí a API responde JSON e o [React](/tecnologias/react) ou o [Vue](/tecnologias/vuejs) monta a tela.

> [!atencao] Outros motores
>
> O **Pug** troca as tags por recuo. O **Handlebars** limita o que se pode escrever no template. A troca é no `view engine`: as rotas continuam iguais.
