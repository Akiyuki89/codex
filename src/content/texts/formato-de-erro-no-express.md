> [!definicao]
>
> Um **formato de erro** é o combinado de como toda falha aparece na sua API. O padrão da internet é o **Problem Details** (RFC 9457): um JSON com `type`, `title`, `status` e `detail`, enviado como `application/problem+json`.

> [!analogia] A placa de trânsito
>
> Obra, curva, animal na pista: problemas diferentes, e a placa é sempre um **losango amarelo**. Ninguém precisa aprender a ler de novo a cada estrada. Quem usa a sua API também quer reconhecer o losango **antes** de ler o desenho.

```animacao
placa-de-transito-express
```

## Erros com nome

Alguns erros você **já espera**: o livro não existe, o exemplar acabou. Dê uma classe a eles:

```ts erros.ts
export class ErroDaApi extends Error {
  readonly status: number
  readonly codigo: string

  constructor(status: number, codigo: string, mensagem: string, opcoes?: ErrorOptions) {
    super(mensagem, opcoes)
    this.name = 'ErroDaApi'
    this.status = status
    this.codigo = codigo
  }
}

export const naoEncontrado = (coisa: string) =>
  new ErroDaApi(404, 'nao-encontrado', `${coisa} não encontrado`)

export const conflito = (codigo: string, mensagem: string) =>
  new ErroDaApi(409, codigo, mensagem)
```

Quem descobre o problema só **lança**. Não precisa conhecer o `res`:

```ts emprestimos.ts
import { conflito, naoEncontrado } from './erros.ts'

const livros = new Map([
  [1, { titulo: 'Torto Arado', exemplares: 0 }],
  [2, { titulo: 'Vidas Secas', exemplares: 3 }],
])

export function emprestar(livroId: number) {
  const livro = livros.get(livroId)
  if (!livro) throw naoEncontrado('Livro')
  if (livro.exemplares === 0) {
    throw conflito('sem-exemplar', `Todos os exemplares de ${livro.titulo} estão emprestados`)
  }
  livro.exemplares -= 1
  return livro
}
```

## O tradutor

```ts tratar-erros.ts
import { STATUS_CODES } from 'node:http'
import type { ErrorRequestHandler } from 'express'
import { ErroDaApi } from './erros.ts'

function traduzir(erro: unknown): ErroDaApi {
  if (erro instanceof ErroDaApi) return erro

  // erros do próprio Express: JSON quebrado, corpo grande demais
  const { type, status } = (erro ?? {}) as { type?: string; status?: number }
  if (type === 'entity.parse.failed') {
    return new ErroDaApi(400, 'json-invalido', 'O corpo não é um JSON válido')
  }
  if (type === 'entity.too.large') {
    return new ErroDaApi(413, 'corpo-grande', 'O corpo passou do tamanho permitido')
  }
  if (status !== undefined && status >= 400 && status < 500) {
    return new ErroDaApi(status, 'pedido-invalido', 'O pedido não pôde ser entendido')
  }
  return new ErroDaApi(500, 'erro-interno', 'Algo deu errado do nosso lado', { cause: erro })
}

export const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) return next(erro)

  const { status, codigo, message } = traduzir(erro)
  if (status >= 500) console.error(erro)

  res.status(status).type('application/problem+json').json({
    type: `https://biblioteca.example/erros/${codigo}`,
    title: STATUS_CODES[status],
    status,
    detail: message,
    instance: req.originalUrl,
    codigo,
  })
}
```

No `app.ts`, a rota fica curta, e os dois últimos vão no fim:

```ts app.ts
app.post('/livros/:id/emprestimos', (req, res) => {
  res.status(201).json(emprestar(Number(req.params.id)))
})

app.use(() => {
  throw naoEncontrado('Endereço')
})
app.use(tratarErros)
```

```bash
curl -X POST http://localhost:3000/livros/1/emprestimos | jq
```

```json Resposta
{
  "type": "https://biblioteca.example/erros/sem-exemplar",
  "title": "Conflict",
  "status": 409,
  "detail": "Todos os exemplares de Torto Arado estão emprestados",
  "instance": "/livros/1/emprestimos",
  "codigo": "sem-exemplar"
}
```

- **`type`** identifica o tipo do problema. É um endereço, e pode levar a uma página de ajuda.
- **`title`** e **`status`** resumem, e não mudam de um caso para outro.
- **`detail`** explica **este** caso.
- **`instance`** diz onde aconteceu.

O padrão deixa acrescentar campos seus, como o `codigo` e a [lista de erros da validação](/conceitos/middleware-de-validacao-no-express).

## Por que o código importa

O aplicativo decide o que fazer por **`sem-exemplar`**, e não pela frase. A frase muda, ganha tradução, tem erro de português corrigido. O código fica.

> [!nao] Mostrar a mensagem de qualquer erro
>
> `detail: erro.message` para tudo entrega `relation "leitores" does not exist` a um desconhecido. A mensagem só aparece quando o erro é **seu**.

> [!atencao] O erro original não se perde
>
> O `cause` guarda a falha de verdade dentro da nova. No log, as duas aparecem, uma dentro da outra. O tratador padrão do Express também passou a mostrá-lo, na versão 5.3.
