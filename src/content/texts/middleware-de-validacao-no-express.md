> [!definicao]
>
> Em vez de repetir a conferência em cada rota, você escreve **uma função** que recebe o **esquema** e a **rota**. Ela valida o pedido e só chama a rota com os dados **limpos e com tipo**.

> [!analogia] A recepção do consultório
>
> O médico não pergunta o convênio, o nome e o documento a cada paciente. A **recepção** confere tudo e entrega a **ficha pronta**. Falta o documento? O paciente nem entra. O médico pega a ficha e já começa a consulta.

```animacao
recepcao-do-consultorio-express
```

## A função

```ts validar.ts
import type { Request, RequestHandler, Response } from 'express'
import { z } from 'zod'

export class DadosInvalidos extends Error {
  readonly campos: { campo: string; problema: string }[]

  constructor(erro: z.ZodError) {
    super('Dados inválidos')
    this.campos = erro.issues.map((i) => ({
      campo: i.path.join('.'),
      problema: i.message,
    }))
  }
}

export function validar<E extends z.ZodType>(
  esquema: E,
  rota: (dados: z.output<E>, req: Request, res: Response) => unknown,
): RequestHandler {
  return async (req, res) => {
    const resultado = await esquema.safeParseAsync({
      params: req.params,
      query: req.query,
      body: req.body,
    })
    if (!resultado.success) throw new DadosInvalidos(resultado.error)
    await rota(resultado.data, req as Request, res)
  }
}
```

O `z.output<E>` é o tipo do dado **depois** da limpeza. É ele que chega à rota.

## Usar

```ts app.ts
import express, { type ErrorRequestHandler } from 'express'
import { z } from 'zod'
import { DadosInvalidos, validar } from './validar.ts'

const app = express()
app.use(express.json())

const id = z.coerce.number().int().positive()

const EditarLivro = z.object({
  params: z.object({ id }),
  body: z.object({
    titulo: z.string().trim().min(1).optional(),
    ano: z.int().optional(),
  }).refine((livro) => Object.keys(livro).length > 0, 'Mande ao menos um campo'),
})

app.patch('/livros/:id', validar(EditarLivro, ({ params, body }, req, res) => {
  res.json({ id: params.id, mudou: Object.keys(body) })
}))

const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) return next(erro)
  if (erro instanceof DadosInvalidos) {
    res.status(400).json({ erro: erro.message, campos: erro.campos })
    return
  }
  console.error(erro)
  res.status(500).json({ erro: 'Algo deu errado do nosso lado' })
}
app.use(tratarErros)

app.listen(3000)
```

Dentro da rota, `params.id` já é **número**, e `body.titulo` é um texto ou `undefined`. O editor sabe disso, porque leu o esquema.

```bash
curl -X PATCH http://localhost:3000/livros/7 \
  -H 'Content-Type: application/json' -d '{"titulo":"Vidas Secas"}'
curl -X PATCH http://localhost:3000/livros/abc \
  -H 'Content-Type: application/json' -d '{}'
```

```json Resposta
{"id":7,"mudou":["titulo"]}
{"erro":"Dados inválidos","campos":[{"campo":"params.id","problema":"Invalid input: expected number, received NaN"},{"campo":"body","problema":"Mande ao menos um campo"}]}
```

O segundo pedido tinha **dois** problemas, um no caminho e outro no corpo, e os dois voltaram juntos.

## Por que não gravar em req.query

Muitos exemplos da internet fazem `req.query = resultado.data`. No Express 5, isso falha:

```ts antigo.ts
app.get('/livros', (req, res) => {
  req.query = { pagina: '1' }
  res.json(req.query)
})
```

```bash
curl http://localhost:3000/livros
```

```json Resposta
{"erro":"TypeError: Cannot set property query of #<IncomingMessage> which has only a getter"}
```

O `req.query` agora é **só de leitura**. Entregar os dados como parâmetro da rota, como fizemos, evita o problema e ainda traz os tipos.

## Campo a mais: aparar ou recusar?

| Esquema | Campo desconhecido |
| --- | --- |
| `z.object({ … })` | É **descartado** em silêncio |
| `z.strictObject({ … })` | Vira **erro** |

Descartar é tolerante com clientes antigos. Recusar ajuda quem escreveu `titluo` a descobrir o engano. Os dois impedem que alguém mande `admin: true` e isso chegue ao banco.

> [!sim] A saída também tem esquema
>
> Antes de responder, passe o dado por um esquema **de saída**, só com os campos públicos. O hash da senha não vaza nem se alguém der `SELECT *`. A ideia está em [DTOs e dados expostos](/conceitos/dtos-e-dados-expostos).

> [!atencao] Um esquema por pedido, e não por tabela
>
> “Criar livro” e “editar livro” têm regras diferentes: um exige o título, o outro não. `NovoLivro.partial()` aproveita o primeiro para fazer o segundo, com tudo opcional. Cuidado com os `.default()`: na edição, eles sobrescreveriam o que já existe.
