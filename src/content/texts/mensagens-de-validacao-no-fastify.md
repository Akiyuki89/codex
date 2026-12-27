> [!definicao]
>
> Quando a conferência falha, o Fastify cria um erro com **a lista do que está errado** e onde. A mensagem pronta é em inglês e feita para quem programa. Você pode trocá-la por outra que ajude **quem preencheu o formulário**.

> [!analogia] A professora que corrige a prova
>
> “Nota 4” não ensina nada. A boa professora escreve ao lado: “questão 3, faltou a unidade”. O aluno sabe **onde** olhar e **o que** arrumar. O validador já fez a correção questão por questão. Falta só passar a limpo.

```animacao
correcao-da-prova-fastify
```

## O que vem no erro

```ts detalhe.ts
import Fastify from 'fastify'

const app = Fastify({ ajv: { customOptions: { allErrors: true } } })

app.setErrorHandler((erro: any, request, reply) => {
  console.log('parte:', erro.validationContext)
  console.log(erro.validation)
  reply.code(400).send()
})

const body = {
  type: 'object',
  required: ['email'],
  properties: { nome: { type: 'string', minLength: 2, maxLength: 80 } },
}
app.post('/clientes', { schema: { body } }, async () => 'ok')

await app.inject({ method: 'POST', url: '/clientes', payload: { nome: 'A' } })
```

```bash
node detalhe.ts
```

```text
parte: body
[
  {
    instancePath: '',
    schemaPath: '#/required',
    keyword: 'required',
    params: { missingProperty: 'email' },
    message: "must have required property 'email'"
  },
  {
    instancePath: '/nome',
    schemaPath: '#/properties/nome/minLength',
    keyword: 'minLength',
    params: { limit: 2 },
    message: 'must NOT have fewer than 2 characters'
  }
]
```

- **`instancePath`** é o caminho do campo. Num campo que falta, ele vem vazio, e o nome está em `params.missingProperty`.
- **`keyword`** é a regra quebrada.
- **`params`** traz os números da regra.

## Uma resposta que a tela entende

Junte isso em uma função e ligue no [tratador de erros](/conceitos/formato-de-erro-no-fastify):

```ts servidor.ts
import Fastify, { type FastifyError } from 'fastify'

const app = Fastify({ ajv: { customOptions: { allErrors: true } } })

const frases: Record<string, (p: any) => string> = {
  required: () => 'Preencha este campo.',
  minLength: (p) => `Escreva pelo menos ${p.limit} letras.`,
  maxLength: (p) => `Use no máximo ${p.limit} letras.`,
  minimum: (p) => `O menor valor é ${p.limit}.`,
  format: (p) => (p.format === 'email' ? 'Este e-mail não parece certo.' : 'Formato inválido.'),
}

app.setErrorHandler((erro: FastifyError, request, reply) => {
  if (!erro.validation) return reply.send(erro)

  const campos = erro.validation.map((item) => {
    const caminho = item.instancePath.slice(1).replaceAll('/', '.')
    const campo = item.keyword === 'required'
      ? [caminho, item.params.missingProperty].filter(Boolean).join('.')
      : caminho
    return { campo, regra: item.keyword, frase: frases[item.keyword]?.(item.params) ?? 'Valor inválido.' }
  })
  return reply.code(400).send({ erro: 'dados_invalidos', campos })
})

const body = {
  type: 'object',
  required: ['nome', 'email'],
  properties: {
    nome: { type: 'string', minLength: 2, maxLength: 80 },
    email: { type: 'string', format: 'email', maxLength: 120 },
    endereco: { type: 'object', required: ['cep'], properties: { cep: { type: 'string' } } },
  },
}
app.post('/clientes', { schema: { body } }, async (request, reply) => {
  return reply.code(201).send(request.body)
})

await app.listen({ port: 3000 })
```

```bash
curl -X POST http://localhost:3000/clientes \
  -H 'content-type: application/json' \
  -d '{"nome":"A","email":"ana.example","endereco":{}}'
```

```json
{
  "erro": "dados_invalidos",
  "campos": [
    {
      "campo": "nome",
      "regra": "minLength",
      "frase": "Escreva pelo menos 2 letras."
    },
    {
      "campo": "email",
      "regra": "format",
      "frase": "Este e-mail não parece certo."
    },
    {
      "campo": "endereco.cep",
      "regra": "required",
      "frase": "Preencha este campo."
    }
  ]
}
```

A tela agora sabe acender o campo certo. O `regra` permite que ela use outra frase, ou outro idioma.

O `allErrors` mostra todos os problemas de uma vez, bom para formulário. Ele também [dá mais trabalho ao servidor](/conceitos/ajv-no-fastify), então mantenha os limites de tamanho no schema.

## Outros caminhos

| Quando | Use |
| --- | --- |
| Só mudar o **texto** da mensagem | `schemaErrorFormatter` |
| Uma rota precisa decidir sozinha | `attachValidation: true` |
| Frases escritas dentro do schema | O pacote `ajv-errors` |
| Já usa Zod | As [mensagens do Zod](/conceitos/zod-no-fastify) |

Com o `attachValidation`, a sua função **roda mesmo com erro**, e ele vem em `request.validationError`:

```ts
app.post('/contato', { schema, attachValidation: true }, async (request, reply) => {
  if (request.validationError) return reply.code(422).send('volte e preencha o texto')
  return 'recebido'
})
```

> [!nao] Ligar e esquecer
>
> Com `attachValidation`, a proteção passa a ser sua. Se a função não olhar `validationError`, o dado errado entra.

> [!atencao] 400 ou 422?
>
> O Fastify usa 400 para tudo o que não passa na conferência. Há quem prefira 422 para “entendi, mas está errado”. As duas escolhas são aceitas. O importante é usar a mesma na API inteira e contar isso na documentação.
