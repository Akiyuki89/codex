> [!definicao]
>
> O **TypeBox** é uma biblioteca que escreve **JSON Schema** por meio de funções e, ao mesmo tempo, entrega o **tipo do TypeScript**. Ligado ao Fastify por um ***type provider*** (fornecedor de tipos), ele faz o `request.body` já vir tipado.

> [!analogia] O bilhete com canhoto
>
> O bilhete da rifa é impresso **uma vez**, com duas partes: uma fica com você, e a outra, na urna. O número é o mesmo nas duas, porque saiu da mesma impressão. Se fossem escritas à mão, uma hora não bateriam. O schema é a parte que o servidor usa. O tipo é a que fica com o editor.

```animacao
bilhete-com-canhoto-fastify
```

## Instalar e ligar

```bash
npm install typebox @fastify/type-provider-typebox
```

```ts servidor.ts
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import Fastify from 'fastify'
import { Type, type Static } from 'typebox'

const Produto = Type.Object({
  id: Type.Integer(),
  nome: Type.String({ minLength: 2, maxLength: 80 }),
  centavos: Type.Integer({ minimum: 1 }),
  categoria: Type.Enum(['pão', 'doce', 'bolo']),
  descricao: Type.Optional(Type.String({ maxLength: 500 })),
})
const NovoProduto = Type.Omit(Produto, ['id'])

type Produto = Static<typeof Produto>

const produtos: Produto[] = []

const app = Fastify().withTypeProvider<TypeBoxTypeProvider>()

app.post('/produtos', {
  schema: { body: NovoProduto, response: { 201: Produto } },
}, async (request, reply) => {
  const produto = { id: produtos.length + 1, ...request.body }
  produtos.push(produto)
  return reply.code(201).send(produto)
})

await app.listen({ port: 3000 })
```

```bash
curl -X POST http://localhost:3000/produtos \
  -H 'content-type: application/json' \
  -d '{"nome":"Sonho","centavos":650,"categoria":"doce"}'
```

```json
{"id":1,"nome":"Sonho","centavos":650,"categoria":"doce"}
```

Não há nenhum `<{ Body: … }>` na rota. O editor sabe que `request.body.centavos` é número e reclama se você escrever `request.body.preco`. E o `send` só aceita um `Produto`.

## O que ele gera

Um schema do TypeBox é um objeto comum. Não há mágica:

```ts gerado.ts
import { Type } from 'typebox'

const Item = Type.Object({
  produto: Type.Integer(),
  obs: Type.Optional(Type.String()),
})

console.log(JSON.stringify(Item, null, 2))
```

```bash
node gerado.ts
```

```json
{
  "type": "object",
  "required": [
    "produto"
  ],
  "properties": {
    "produto": {
      "type": "integer"
    },
    "obs": {
      "type": "string"
    }
  }
}
```

É por isso que o Fastify não precisa de nada a mais: ele recebe o [JSON Schema](/conceitos/json-schema-no-fastify) de sempre.

## O vocabulário

| TypeBox | Tipo em TypeScript |
| --- | --- |
| `Type.String()`, `Type.Number()`, `Type.Boolean()` | `string`, `number`, `boolean` |
| `Type.Integer()` | `number`, sem casas decimais na conferência |
| `Type.Array(Produto)` | `Produto[]` |
| `Type.Optional(…)` | O campo pode faltar |
| `Type.Enum(['a', 'b'])` | `'a' \| 'b'` |
| `Type.Partial(…)` | Todos os campos opcionais, bom para `PATCH` |
| `Type.Pick(…)` e `Type.Omit(…)` | Só alguns campos, ou todos menos alguns |

Os limites vão num objeto no fim: `Type.String({ format: 'email', maxLength: 120 })`.

## Dentro de um plugin

O fornecedor de tipos **não passa adiante** sozinho. Um grupo de rotas em outro arquivo recebe uma instância sem ele. Use o tipo de plugin que vem no pacote:

```ts rotas/produtos.ts
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

const rotas: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/:id', {
    schema: { params: Type.Object({ id: Type.Integer() }) },
  }, async (request) => ({ proximo: request.params.id + 1 }))
}

export default rotas
```

> [!nao] Chamar e jogar fora
>
> `app.withTypeProvider<…>()` numa linha solta não muda o `app`. Ele **devolve** a mesma instância com outro tipo. Guarde o resultado, como em `const app = Fastify().withTypeProvider<…>()`.

## Texto ou nulo

`Type.Union([Type.String(), Type.Null()])` parece certo, mas a [conversão do Ajv](/conceitos/ajv-no-fastify) tenta o primeiro da lista, e `null` vira texto vazio. Ponha o `Type.Null()` **primeiro** só se um texto vazio puder virar nulo. Se a diferença importa, desligue a conversão para o corpo.

> [!atencao] Dois nomes na internet
>
> O pacote atual se chama `typebox`. Tutoriais antigos usam `@sinclair/typebox`, a versão anterior, de outro nome. Para projeto novo, fique com o `typebox`, que é o que o *type provider* do Fastify pede hoje.
