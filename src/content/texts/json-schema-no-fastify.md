> [!definicao]
>
> Um **JSON Schema** é um objeto que **descreve o formato de outros dados**: quais campos existem, de que tipo são, quais são obrigatórios e que limites têm. É um padrão aberto, usado por muitas ferramentas além do Fastify.

> [!analogia] A lista de material escolar
>
> “**2** cadernos, **1** estojo, lápis de cor: *opcional*.” A lista não é o material. Ela **descreve** o material. Com ela na mão, qualquer pessoa confere a mochila: falta o caderno, sobrou um brinquedo. E a escola escreve a lista uma vez para a turma inteira.

```animacao
lista-de-material-fastify
```

## Um schema por dentro

Este descreve um produto da padaria:

```json
{
  "type": "object",
  "required": ["nome", "centavos"],
  "properties": {
    "nome": { "type": "string", "minLength": 2 },
    "centavos": { "type": "integer", "minimum": 1 },
    "categoria": { "enum": ["pão", "doce", "bolo"] },
    "alergicos": { "type": "array", "items": { "type": "string" } }
  }
}
```

- **`type`** diz o que aquilo é.
- **`properties`** lista os campos, cada um com o seu schema.
- **`required`** diz quais não podem faltar. Os outros são opcionais.
- **`enum`** limita a uma lista de valores.
- **`items`** descreve cada elemento de uma lista.

## As palavras mais usadas

| Para | Palavras |
| --- | --- |
| Texto | `minLength`, `maxLength`, `pattern`, `format` |
| Número | `minimum`, `maximum`, `exclusiveMinimum`, `multipleOf` |
| Lista | `items`, `minItems`, `maxItems`, `uniqueItems` |
| Objeto | `properties`, `required`, `additionalProperties` |
| Escolha | `enum`, `const`, `anyOf`, `oneOf` |

O `format` reconhece formas conhecidas de texto: `email`, `date`, `date-time`, `uuid`, `uri`, `ipv4` e outras.

## Onde ele entra na rota

Uma rota tem cinco lugares para um schema. Três deles, neste exemplo:

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.put('/produtos/:id', {
  schema: {
    params: {
      type: 'object',
      properties: { id: { type: 'integer' } },
    },
    body: {
      type: 'object',
      required: ['nome', 'centavos'],
      properties: {
        nome: { type: 'string', minLength: 2 },
        centavos: { type: 'integer', minimum: 1 },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nome: { type: 'string' },
        },
      },
    },
  },
}, async (request) => {
  const { id } = request.params as { id: number }
  const { nome, centavos } = request.body as { nome: string; centavos: number }
  return { id, nome, centavos, custoDaReceita: 35 }
})

await app.listen({ port: 3000 })
```

```bash
curl -X PUT http://localhost:3000/produtos/7 \
  -H 'content-type: application/json' \
  -d '{"nome":"Sonho","centavos":650}'
```

```json
{"id":7,"nome":"Sonho"}
```

Duas coisas aconteceram sem código seu. O `7` do endereço virou número. E o `custoDaReceita`, segredo da casa, **não saiu**, porque o schema da resposta não fala dele.

| Chave | Descreve | O que o Fastify faz |
| --- | --- | --- |
| `body` | O corpo | [Confere](/conceitos/validacao-no-fastify) |
| `params` | As partes do endereço | Confere e converte |
| `querystring` | O que vem após o `?` | Confere e converte |
| `headers` | Os cabeçalhos | Confere |
| `response` | A resposta, por status | [Monta o JSON](/conceitos/serializacao-no-fastify) |

## Um schema, muitos usos

```ramos
Schema da rota
Confere o que entra
Monta o que sai, sem vazar campo
Vira tipo no TypeScript
Vira documentação para quem usa a API
```

Você escreve uma descrição, e as quatro ficam sempre de acordo. Os tipos vêm com o [TypeBox](/conceitos/typebox-no-fastify), e a documentação, com o [OpenAPI](/conceitos/openapi-no-fastify).

## Erro de digitação no schema

Uma palavra errada não passa em silêncio. O Fastify confere os schemas ao ligar:

```ts torto.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/', {
  schema: { querystring: { type: 'object', propertis: {} } },
}, async () => 'oi')

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node torto.ts
```

```text
Failed building the validation schema for GET: /, due to error strict mode: unknown keyword: "propertis"
```

> [!nao] Schema vindo de fora
>
> O Fastify transforma o schema em **código** e o executa. Um schema escrito por um visitante seria um programa escrito por ele. Schema é parte do seu código, sempre.

> [!atencao] Escreva o objeto inteiro
>
> Até a versão 4, dava para escrever só os campos, sem `type: 'object'`. Na 5, isso virou erro. Muitos exemplos antigos na internet usam a forma curta.
