> [!definicao]
>
> O **`next`** é a função que diz ao Express: **terminei, pode continuar**. O que você passa dentro dos parênteses decide **para onde** o pedido segue.

> [!analogia] A corrida de revezamento
>
> O corredor faz o seu trecho e **entrega o bastão**. Se ele cruza a linha final, não entrega para ninguém. Se tropeça, ergue o braço, e quem corre até ele é o **médico**, e não o próximo atleta. E se alguém para no meio da pista com o bastão na mão, a prova **não termina nunca**.

```animacao
revezamento-do-bastao-express
```

## As formas

| Chamada | Vai para |
| --- | --- |
| `next()` | A próxima função da fila |
| `next(erro)` | O [tratador de erros](/conceitos/erros-no-express), pulando todo o resto |
| `next('route')` | A próxima rota que casar, pulando o resto **desta** |
| `next('router')` | Fora do [Router](/conceitos/router-do-express) atual |

```ts app.ts
import express from 'express'

const app = express()

app.get(
  '/livros/:id',
  (req, res, next) => {
    if (req.params.id === '0') {
      next(new Error('O livro zero não existe'))
      return
    }
    console.log('1: conferido')
    next()
  },
  (req, res) => {
    console.log('2: respondendo')
    res.json({ id: Number(req.params.id) })
  },
)

app.listen(3000)
```

Um pedido a `/livros/7` passa pelas duas funções:

```text Terminal
1: conferido
2: respondendo
```

Um pedido a `/livros/0` nunca chega à segunda:

```bash
curl -i http://localhost:3000/livros/0
```

```http Resposta resumida
HTTP/1.1 500 Internal Server Error
<pre>Error: O livro zero não existe</pre>
```

## O pedido parado

O defeito mais comum em middleware é **esquecer** o `next()`:

```ts parado.ts
app.use((req, res, next) => {
  console.log('chegou', req.originalUrl)
})

app.get('/livros', (req, res) => {
  res.json([])
})
```

```bash
curl --max-time 2 http://localhost:3000/livros
```

```text Resposta
curl: (28) Operation timed out after 2002 milliseconds with 0 bytes received
```

Sem o `--max-time`, o `curl` esperaria por muito tempo. Não há erro no servidor: ele só está esperando **você** dizer o que fazer.

## Responda ou passe. Nunca os dois

```ts Do jeito errado
app.use((req, res, next) => {
  if (!req.get('Authorization')) {
    res.status(401).json({ erro: 'Entre primeiro' })
  }
  next() // roda também quando já respondeu
})
```

```ts Do jeito certo
app.use((req, res, next) => {
  if (!req.get('Authorization')) {
    res.status(401).json({ erro: 'Entre primeiro' })
    return
  }
  next()
})
```

No primeiro, a rota roda **mesmo sem login**: ela pode apagar um livro e só falhar na hora de responder. O `return` não é estilo, é segurança.

## O código depois do next

O `next()` é uma chamada comum: quando os próximos terminam a parte imediata deles, a execução **volta** para a linha de baixo. Por isso, não use esse ponto para “depois da resposta”, porque uma rota `async` ainda pode estar trabalhando. Para isso existe o evento `finish`:

```ts tempo.ts
app.use((req, res, next) => {
  const inicio = performance.now()
  res.on('finish', () => {
    const ms = Math.round(performance.now() - inicio)
    console.log(`${req.originalUrl} ${res.statusCode} em ${ms} ms`)
  })
  next()
})

app.get('/lento', async (req, res) => {
  await new Promise((pronto) => setTimeout(pronto, 100))
  res.json({ ok: true })
})
```

```text Terminal
/lento 200 em 105 ms
```

> [!atencao] Duas entregas do mesmo bastão
>
> Chamar `next()` duas vezes faz o resto da fila rodar **duas vezes**. O sintoma é o erro `ERR_HTTP_HEADERS_SENT`, numa linha que parece inocente. Procure um `if` sem `return` acima dela.
