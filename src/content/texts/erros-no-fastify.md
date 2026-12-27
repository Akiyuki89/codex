> [!definicao]
>
> Quando algo dá errado numa rota, você **lança um erro** com `throw`. O Fastify o pega, lê o **`statusCode`** dele e monta a resposta. Você não precisa de `try/catch` em cada função.

> [!analogia] O disjuntor
>
> O ferro de passar entrou em curto. O disjuntor daquele cômodo **desarma na hora**. A geladeira continua ligada, a casa não pega fogo, e no quadro dá para ver **qual** chave caiu. Um erro numa rota é igual: derruba aquele pedido, deixa os outros em paz e fica anotado.

```animacao
disjuntor-da-casa-fastify
```

## Lançar

```ts servidor.ts
import sensible from '@fastify/sensible'
import Fastify, { type FastifyInstance } from 'fastify'

const app: FastifyInstance = Fastify()
app.register(sensible)

const produtos = new Map([['7', { nome: 'Sonho', estoque: 0 }]])

app.get<{ Params: { id: string } }>('/produtos/:id', async (request) => {
  const produto = produtos.get(request.params.id)
  if (!produto) throw app.httpErrors.notFound('Este produto não existe')
  return produto
})

app.post<{ Params: { id: string } }>('/produtos/:id/reserva', async (request) => {
  const produto = produtos.get(request.params.id)
  app.assert(produto, 404, 'Este produto não existe')
  app.assert(produto.estoque > 0, 409, 'Acabou por hoje')
  return { ok: true }
})

app.get('/relatorio', async () => {
  throw new Error('conexão com 10.0.0.12:5432 recusada')
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos/8
curl -X POST http://localhost:3000/produtos/7/reserva
```

```json
{"statusCode":404,"error":"Not Found","message":"Este produto não existe"}
{"statusCode":409,"error":"Conflict","message":"Acabou por hoje"}
```

O `httpErrors` e o `assert` vêm do **@fastify/sensible**, um plugin com utilidades. Há um método para cada status: `badRequest`, `unauthorized`, `forbidden`, `conflict` e outros. O `: FastifyInstance` ao lado do `app` é exigência do TypeScript para o `assert`.

Sem o pacote, dá na mesma, com mais letras:

```ts
throw Object.assign(new Error('Este produto não existe'), { statusCode: 404 })
```

## O erro que você não previu

```bash
curl http://localhost:3000/relatorio
```

```json
{"statusCode":500,"error":"Internal Server Error","message":"conexão com 10.0.0.12:5432 recusada"}
```

Sem `statusCode`, o status é 500. Mas olhe a mensagem: o **endereço interno** do banco foi parar na tela de um desconhecido.

> [!nao] Mensagem de erro 500 para o público
>
> O tratador padrão manda `error.message` como está. Em produção, troque por uma frase neutra no [setErrorHandler](/conceitos/formato-de-erro-no-fastify) e deixe o detalhe só no diário.

## Erros com nome

O front-end não deve decidir pela frase, que muda. Dê um **código** a cada erro do seu sistema:

```ts erros.ts
import createError from '@fastify/error'

export const SemEstoque = createError<[number, string]>(
  'PADARIA_SEM_ESTOQUE',
  'Só restam %s unidades de %s',
  409,
)
export const ProdutoNaoEncontrado = createError('PADARIA_PRODUTO_404', 'Produto não encontrado', 404)
```

```ts usar.ts
import Fastify from 'fastify'
import { SemEstoque } from './erros.ts'

const app = Fastify()
app.post('/reserva', async () => { throw new SemEstoque(2, 'sonho') })

console.log((await app.inject({ method: 'POST', url: '/reserva' })).body)
```

```bash
node usar.ts
```

```json
{"statusCode":409,"code":"PADARIA_SEM_ESTOQUE","error":"Conflict","message":"Só restam 2 unidades de sonho"}
```

Agora a tela pode testar `code === 'PADARIA_SEM_ESTOQUE'` sem ler português. Os erros do próprio Fastify seguem essa ideia, com `FST_` no começo.

## Endereço que não existe

O 404 de rota desconhecida **não** é um erro lançado. Ele tem um tratador só para ele, o `setNotFoundHandler`, mostrado no [próximo artigo](/conceitos/formato-de-erro-no-fastify). De dentro de uma rota, `reply.callNotFound()` desvia para lá.

## Quando o erro escapa

| Situação | Vira resposta? |
| --- | --- |
| `throw` numa função `async` | Sim |
| `await` de algo que falhou | Sim |
| Promessa sem `await` | **Não**, e pode derrubar o processo |
| `throw` dentro de um `setTimeout` ou *callback* | **Não**, e derruba o processo |

> [!sim] Ponha await em tudo que é promessa
>
> `salvar()` sem `await` devolve “deu certo” antes de saber. Se falhar depois, não há mais pedido para responder.

> [!atencao] Erro que carrega cabeçalho
>
> Um erro pode ter `headers`, e o Fastify os copia para a resposta. Serve para um 503 com `retry-after`: `Object.assign(new Error('Volte logo'), { statusCode: 503, headers: { 'retry-after': '30' } })`.
