> [!definicao]
>
> Um **formulário HTML** comum envia os dados como `titulo=Vidas+Secas&ano=1938`, um formato chamado *urlencoded*. O **`express.urlencoded()`** lê esse texto e preenche o `req.body`.

> [!analogia] A ficha de inscrição
>
> Você preenche a ficha e entrega no guichê. O atendente **carimba, guarda** e diz: “**sala 3**, por favor”. Ele não devolve a ficha para você ficar com ela na mão. Se devolvesse, você poderia entregar **de novo** sem querer. O redirecionamento é o “sala 3”.

```animacao
ficha-de-inscricao-express
```

## A página e a rota

```html public/novo.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Novo livro</title>
  </head>
  <body>
    <form action="/livros" method="post">
      <label>Título <input name="titulo" required /></label>
      <label>Ano <input name="ano" type="number" /></label>
      <label><input name="novo" type="checkbox" /> É novidade</label>
      <button>Guardar</button>
    </form>
  </body>
</html>
```

```ts app.ts
import express from 'express'

const app = express()
app.use(express.static('public'))
app.use(express.urlencoded())

const livros: { titulo: string; ano: number | null; novo: boolean }[] = []

app.post('/livros', (req, res) => {
  const { titulo, ano, novo } = req.body ?? {}

  if (typeof titulo !== 'string' || titulo.trim() === '') {
    res.status(400).send('O título é obrigatório')
    return
  }
  livros.push({
    titulo: titulo.trim(),
    ano: ano ? Number(ano) : null,
    novo: novo === 'on',
  })
  res.redirect(303, '/livros')
})

app.get('/livros', (req, res) => {
  res.json(livros)
})

app.listen(3000)
```

O **`name`** de cada campo vira a chave em `req.body`. Campo sem `name` **não é enviado**.

O `curl` com `-d` imita o formulário, e o `-L` segue o redirecionamento:

```bash
curl -L http://localhost:3000/livros -d 'titulo=Vidas+Secas&ano=1938'
```

```json Resposta
[{"titulo":"Vidas Secas","ano":1938,"novo":false}]
```

## O que muda em relação ao JSON

| Na página | Chega como |
| --- | --- |
| Número `1938` | O texto `"1938"` |
| Campo vazio | O texto vazio `""` |
| Caixa marcada | `"on"` |
| Caixa desmarcada | **Nada**, a chave não existe |
| Duas caixas com o mesmo `name` | Uma lista |

## Gravou? Redirecione

Se a rota do `POST` responder a página direto e a pessoa **recarregar**, o navegador pergunta se quer reenviar. Ela diz que sim, e o livro é gravado duas vezes.

**Enviar, redirecionar, mostrar**

```fluxo
O navegador envia o POST
O servidor grava e responde 303 com o novo endereço
O navegador faz um GET nesse endereço
Recarregar repete só o GET
```

O nome disso é *Post/Redirect/Get*. Quando os dados têm erro, a conversa é outra: **não** redirecione. Responda 400 com o próprio formulário, já preenchido, e a mensagem ao lado do campo. O [artigo de templates](/conceitos/templates-no-express) mostra como.

## Formulário com arquivo

Com um `<input type="file">`, o formato muda para `multipart/form-data`, e o `urlencoded` não o lê. O `req.body` fica `undefined`. Quem cuida disso é o [multer](/conceitos/upload-com-multer).

> [!sim] Proteja o formulário
>
> Se a pessoa está logada por cookie, outro site pode enviar um formulário **em nome dela**. Veja [CSRF](/conceitos/csrf-no-express).

> [!atencao] extended: true
>
> No Express 5, o padrão é `false`: `autor[nome]=Ana` chega com a chave `autor[nome]`, ao pé da letra. Com `express.urlencoded({ extended: true })`, chega um objeto dentro do outro. Ligue só se os seus formulários usam colchetes.
