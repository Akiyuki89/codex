> [!definicao]
>
> Uma rota **`async`** devolve uma **promessa** (veja [async/await](/conceitos/async-await)). O Express 5 **espera** essa promessa. Se ela falha, ele chama o [tratador de erros](/conceitos/erros-no-express) por você.

> [!analogia] O boletim na mochila
>
> A escola pede: “traga o bilhete **assinado**”. A criança que entrega o bilhete dá notícia, boa ou ruim. A que diz “esqueci de falar, mãe” deixou um problema **sem dono**, e ele estoura depois, na pior hora. Usar `await` é entregar o bilhete.

```animacao
bilhete-na-mochila-express
```

## Escreva sem medo

```ts app.ts
import express, { type ErrorRequestHandler } from 'express'

const app = express()

async function buscarLivro(id: number) {
  await new Promise((pronto) => setTimeout(pronto, 10)) // finge o banco
  if (id === 13) throw new Error('Consulta falhou')
  return { id, titulo: 'Vidas Secas' }
}

app.get('/livros/:id', async (req, res) => {
  const livro = await buscarLivro(Number(req.params.id))
  res.json(livro)
})

app.get('/solto/:id', async (req, res) => {
  buscarLivro(Number(req.params.id)) // faltou o await
  res.status(202).json({ ok: true })
})

const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) return next(erro)
  res.status(500).json({ erro: 'Algo deu errado do nosso lado' })
}
app.use(tratarErros)

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/13
```

```json Resposta
{"erro":"Algo deu errado do nosso lado"}
```

Nenhum `try/catch`, nenhum `next(erro)`. Na versão 4, esse mesmo código **não respondia nunca**. Por isso existiam o `express-async-errors` e o `asyncHandler`. No 5, você pode removê-los.

## A promessa solta

A rota `/solto` chama a função **sem `await`**. O Express não sabe que ela existe:

```bash
curl http://localhost:3000/solto/13
```

```json Resposta
{"ok":true}
```

O cliente recebeu “ok”. Dez milésimos depois, o servidor **morreu**:

```bash
curl http://localhost:3000/livros/1
```

```text Resposta
curl: (7) Failed to connect to localhost port 3000 after 0 ms: Could not connect to server
```

O Node encerra o programa quando uma promessa falha e ninguém cuida. Todos os outros clientes caem juntos.

> [!sim] Espere
>
> `await buscarLivro(id)` quando a resposta depende do resultado.

> [!sim] Ou cuide
>
> `buscarLivro(id).catch((erro) => log.error(erro))` quando ela pode seguir sozinha. Para trabalho importante, use uma [fila](/conceitos/tarefas-em-segundo-plano-no-express).

A regra `no-floating-promises`, do typescript-eslint, encontra essas promessas para você.

## Onde o Express não alcança

Ele só vê o que acontece **dentro da promessa devolvida**. Funções antigas, com callback, ficam de fora:

| Código | O erro chega? |
| --- | --- |
| `throw` numa função comum | Sim |
| `throw` numa função `async` | Sim |
| `await` numa promessa que falha | Sim |
| `throw` dentro de um `setTimeout` | **Não**, derruba o processo |
| `throw` num callback de `fs.readFile` | **Não**, derruba o processo |
| Evento `error` de um stream sem ninguém ouvindo | **Não**, derruba o processo |

A saída é usar a versão com promessas (`node:fs/promises`, `node:timers/promises`, `node:stream/promises`) e dar `await` nela. Sem essa versão, passe o erro à mão:

```ts callback.ts
import { readFile } from 'node:fs'
import express from 'express'

const app = express()

app.get('/regras', (req, res, next) => {
  readFile('regras-que-nao-existem.txt', 'utf8', (erro, texto) => {
    if (erro) {
      next(erro)
      return
    }
    res.type('text').send(texto)
  })
})

app.listen(3000)
```

## Quando usar try/catch

Só quando você tem **algo útil a fazer** com a falha: tentar outra fonte, desfazer algo, ou trocar o erro por outro mais claro. Um `catch` que apenas chama `next(erro)` repete o que o Express já faz.

> [!nao] Engolir o erro
>
> `catch (erro) { res.json([]) }`. O banco caiu, e a tela diz “nenhum livro”. Ninguém é avisado.

> [!atencao] O último recado
>
> `process.on('uncaughtException', …)` serve para **registrar** e encerrar, e não para continuar. Depois de um erro solto, ninguém garante o estado do programa. Deixe-o cair, e que algo o [ligue de novo](/conceitos/deploy-do-express).
