> [!definicao]
>
> Um **schema compartilhado** é um formato registrado **uma vez**, com um nome, e **citado** em várias rotas. O registro é feito com `addSchema`, o nome é o `$id`, e a citação é o `$ref`.

> [!analogia] O carimbo do escritório
>
> Escrever o endereço da empresa à mão em cem envelopes dá trabalho, e um deles sai errado. Então se manda fazer um **carimbo**. Mudou de rua? Troca-se o carimbo, e todo envelope novo já sai certo. O `addSchema` faz o carimbo, e o `$ref` é a batida no papel.

```animacao
carimbo-do-escritorio-fastify
```

## Registrar e citar

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.addSchema({
  $id: 'Produto',
  type: 'object',
  required: ['id', 'nome'],
  properties: {
    id: { type: 'integer' },
    nome: { type: 'string', minLength: 2 },
  },
})

app.addSchema({
  $id: 'Erro',
  type: 'object',
  properties: { message: { type: 'string' } },
})

const sonho = { id: 7, nome: 'Sonho', custo: 120 }

app.get('/produtos', {
  schema: { response: { 200: { type: 'array', items: { $ref: 'Produto#' } } } },
}, async () => [sonho])

app.get('/produtos/:id', {
  schema: {
    params: {
      type: 'object',
      properties: { id: { $ref: 'Produto#/properties/id' } },
    },
    response: { 200: { $ref: 'Produto#' }, 404: { $ref: 'Erro#' } },
  },
}, async (request, reply) => {
  const { id } = request.params as { id: number }
  if (id !== sonho.id) return reply.code(404).send({ message: 'Produto não encontrado' })
  return sonho
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/produtos/7
curl http://localhost:3000/produtos/8
```

```json
[{"id":7,"nome":"Sonho"}]
{"id":7,"nome":"Sonho"}
{"message":"Produto não encontrado"}
```

O `custo` não saiu em nenhuma. Os dois endereços seguem o mesmo carimbo.

## Ler a citação

| `$ref` | Aponta para |
| --- | --- |
| `Produto#` | O schema inteiro com `$id: 'Produto'` |
| `Produto#/properties/id` | Só o campo `id` dele |
| `#/definitions/Item` | Um pedaço do **próprio** schema |

O `#` separa o nome do documento do caminho dentro dele.

## Até onde o nome vale

Um schema registrado dentro de um [plugin](/conceitos/encapsulamento-no-fastify) só existe ali e nos plugins de dentro. É proposital: dois grupos podem ter, cada um, o seu `Item`.

```ts alcance.ts
import Fastify from 'fastify'

const app = Fastify()

app.register(async (doces) => {
  doces.addSchema({ $id: 'Doce', type: 'object', properties: {} })
  console.log('dentro:', Object.keys(doces.getSchemas()))
})

await app.after()
console.log('fora:', Object.keys(app.getSchemas()))

app.post('/', { schema: { body: { $ref: 'Doce#' } } }, async () => 'oi')
try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node alcance.ts
```

```text
dentro: [ 'Doce' ]
fora: []
Failed building the validation schema for POST: /, due to error can't resolve reference Doce# from id #
```

O que é de todos vai em um plugin com [`fastify-plugin`](/conceitos/fastify-plugin), registrado antes das rotas.

## Precisa mesmo de $ref?

Se o schema é um objeto do seu código, existe um caminho mais curto: **exportar uma constante**.

```ts produto.ts
export const Produto = {
  type: 'object',
  required: ['id', 'nome'],
  properties: { id: { type: 'integer' }, nome: { type: 'string' } },
} as const

export const ListaDeProdutos = { type: 'array', items: Produto } as const
```

| | `addSchema` e `$ref` | Constante exportada |
| --- | --- | --- |
| Erro de digitação | Aparece ao ligar | O editor acusa na hora |
| Formato que cita a si mesmo | Funciona | Não dá |
| Documentação | Vira um modelo com nome | Aparece copiado em cada rota |

> [!sim] Um bom equilíbrio
>
> Use constantes no dia a dia, de preferência com o [TypeBox](/conceitos/typebox-no-fastify). Use `addSchema` para os modelos principais, que você quer ver com nome na [documentação](/conceitos/openapi-no-fastify), e para árvores, como categorias dentro de categorias.

> [!nao] O mesmo $id duas vezes
>
> Registrar dois schemas com o mesmo nome no mesmo lugar é erro, e o servidor não liga. Se um arquivo é carregado duas vezes, é aqui que você descobre.

> [!atencao] Quem está registrado
>
> `app.getSchemas()` devolve todos os nomes visíveis naquele ponto, e `app.getSchema('Produto')`, um só. É a primeira coisa a olhar quando um `$ref` não é encontrado.
