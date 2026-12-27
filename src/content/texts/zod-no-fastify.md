> [!definicao]
>
> O **Zod** é uma biblioteca de validação muito usada em TypeScript. Ele tem o próprio jeito de descrever dados. Para o Fastify entendê-lo, você troca os **compiladores**, as peças que transformam um schema em função.

> [!analogia] A tradutora da reunião
>
> O dono só fala japonês, e o fornecedor, só português. Ninguém precisa aprender a língua do outro: senta-se uma **tradutora** à mesa, e a conversa anda. O Fastify espera uma função que diga “passou” ou “não passou”. O Zod fala de outro jeito. O pacote entre os dois traduz.

```animacao
tradutora-da-reuniao-fastify
```

## Ligar

```bash
npm install zod @fastify/type-provider-zod
```

```ts servidor.ts
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from '@fastify/type-provider-zod'
import Fastify from 'fastify'
import { z } from 'zod'

const app = Fastify().withTypeProvider<ZodTypeProvider>()
app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

const NovoCliente = z.object({
  nome: z.string().trim().min(2, 'Escreva o nome completo'),
  email: z.email('E-mail inválido').toLowerCase(),
  aniversario: z.iso.date().optional(),
})
const Cliente = NovoCliente.extend({ id: z.number().int() })

app.post('/clientes', {
  schema: { body: NovoCliente, response: { 201: Cliente } },
}, async (request, reply) => {
  const cliente = { id: 1, ...request.body, senhaHash: 'segredo' }
  return reply.code(201).send(cliente)
})

app.get('/clientes', {
  schema: { querystring: z.object({ pagina: z.coerce.number().int().min(1).default(1) }) },
}, async (request) => ({ pagina: request.query.pagina }))

await app.listen({ port: 3000 })
```

```bash
curl -X POST http://localhost:3000/clientes \
  -H 'content-type: application/json' \
  -d '{"nome":"  Ana Lima ","email":"Ana@Padaria.example"}'
```

```json
{"nome":"Ana Lima","email":"ana@padaria.example","id":1}
```

O Zod **transformou** os dados: tirou os espaços e baixou as letras. E o `senhaHash` ficou de fora, como na [serialização](/conceitos/serializacao-no-fastify) comum.

```bash
curl -X POST http://localhost:3000/clientes \
  -H 'content-type: application/json' \
  -d '{"nome":"A","email":"ana"}'
```

```json
{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"body/nome Escreva o nome completo, body/email E-mail inválido"}
```

A sua frase aparece no fim de cada problema, e todos vêm juntos.

## A query não converte sozinha

Sem o Ajv, vai embora a [conversão automática](/conceitos/ajv-no-fastify). Um `z.number()` na query recusaria `?pagina=2`, porque chega o texto `"2"`. Peça a conversão com **`z.coerce.number()`**:

```bash
curl 'http://localhost:3000/clientes?pagina=2'
```

```json
{"pagina":2}
```

> [!nao] z.coerce.boolean() engana
>
> Ele segue a regra do JavaScript, em que qualquer texto com letras é verdadeiro. Então `?ativo=false` vira **true**. Use `z.stringbool()`, que entende `"true"` e `"false"`.

## Quando a resposta está errada

Aqui há uma diferença grande. O compilador padrão **converte** o que dá. O do Zod **confere** e recusa:

```ts resposta.ts
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod'
import Fastify from 'fastify'
import { z } from 'zod'

const app = Fastify()
app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.get('/', {
  schema: { response: { 200: z.object({ id: z.number() }) } },
}, async () => ({ id: '7' }))

console.log((await app.inject('/')).body)
```

```bash
node resposta.ts
```

```json
{"statusCode":500,"code":"FST_ERR_RESPONSE_SERIALIZATION","error":"Internal Server Error","message":"Response doesn't match the schema"}
```

É mais rigoroso, e pega erros seus mais cedo. Também custa mais em respostas grandes, porque cada campo é conferido antes de virar JSON.

## Zod ou TypeBox?

| | [TypeBox](/conceitos/typebox-no-fastify) | Zod |
| --- | --- | --- |
| É JSON Schema? | Sim | Não, precisa de tradução |
| Conferência | Ajv, com código gerado na partida | A do próprio Zod |
| Transformar dados | Pouco | Muito: `trim`, `transform`, `pipe` |
| Regra entre campos | Limitada | `refine` |
| Mesmo schema no navegador | Dá | É o ponto forte |

> [!sim] Para decidir
>
> Se o front-end já valida com Zod, compartilhe os schemas e use Zod. Se a API vive sozinha e você quer o caminho nativo, use TypeBox.

Os dois podem conviver: troque os compiladores **dentro** de um plugin, e só aquele grupo de rotas muda.

> [!atencao] O pacote mudou de casa
>
> Durante anos, o nome foi `fastify-type-provider-zod`, mantido pela comunidade. Hoje existe o `@fastify/type-provider-zod`, na organização do Fastify, que é o indicado na documentação e pede o Zod 4.2 ou mais novo.
