> [!definicao]
>
> O Fastify já vem com os **tipos** do [TypeScript](/tecnologias/typescript). Eles avisam no editor, antes de rodar, quando você usa um campo que não existe ou devolve o que não devia.

> [!analogia] O desenho da tomada
>
> O plugue de três pinos só entra na tomada de três furos. Você percebe o erro **na hora de encaixar**, e não quando a geladeira queima. O tipo é o desenho dos furos: ele não faz a energia passar, só impede o encaixe errado.

```animacao
desenho-da-tomada-fastify
```

## O preparo

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "types": ["node"]
  }
}
```

As três opções do meio combinam com o Node, que roda `.ts` **apagando os tipos**: só vale a sintaxe que pode ser apagada, e os `import` levam a extensão `.ts`.

Isso tem uma consequência importante: o `node` **não avisa** sobre tipos errados. Quem confere é outro comando:

```bash
npx tsc
```

## Tipar uma rota

Sem ajuda, `request.body` e `request.params` têm o tipo `unknown`, “não sei o que é”. Você informa entre os sinais `< >`, com um [genérico](/conceitos/generics):

```ts rotas.ts
import Fastify from 'fastify'

const app = Fastify()

app.put<{
  Params: { id: string }
  Querystring: { avisar?: string }
  Body: { nome: string; preco: number }
}>('/produtos/:id', async (request) => {
  const { nome, preco } = request.body
  return { id: request.params.id, resumo: `${nome} custa ${preco.toFixed(2)}` }
})

await app.listen({ port: 3000 })
```

| Chave | Descreve |
| --- | --- |
| `Params` | Os pedaços variáveis do endereço |
| `Querystring` | O que vem depois do `?` |
| `Body` | O corpo |
| `Headers` | Os cabeçalhos |
| `Reply` | O que a rota devolve |

```bash
curl -X PUT http://localhost:3000/produtos/7 \
  -H 'content-type: application/json' \
  -d '{"nome":"Sonho","preco":6.5}'
```

```json
{"id":"7","resumo":"Sonho custa 6.50"}
```

## O tipo não confere nada

Agora mande um preço em texto:

```bash
curl -X PUT http://localhost:3000/produtos/7 \
  -H 'content-type: application/json' \
  -d '{"nome":"Sonho","preco":"caro"}'
```

```json
{"statusCode":500,"error":"Internal Server Error","message":"preco.toFixed is not a function"}
```

O TypeScript estava satisfeito, e o programa quebrou assim mesmo. Os tipos **somem** quando o código roda. Eles descrevem o que você *espera*, e quem está na rede manda o que quiser.

> [!nao] Confiar só no tipo
>
> Dado de fora precisa de [schema](/conceitos/validacao-no-fastify). O tipo ajuda você, e o schema protege o servidor.

Escrever os dois à mão é trabalho dobrado, e um dia eles se separam. Com [TypeBox](/conceitos/typebox-no-fastify) ou [Zod](/conceitos/zod-no-fastify), você escreve **só o schema**, e o tipo sai dele.

## Os tipos que mais aparecem

```ts produtos.ts
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'

async function anotar(request: FastifyRequest, reply: FastifyReply) {
  reply.header('x-padaria', 'aberta')
  request.log.info('passou por aqui')
}

export default async function produtos(app: FastifyInstance) {
  app.addHook('onRequest', anotar)
  app.get('/produtos', async () => ['pão francês'])
}
```

- **`FastifyInstance`** é o servidor, ou o pedaço dele que um plugin recebe.
- **`FastifyRequest`** e **`FastifyReply`** são o pedido e a resposta.
- **`FastifyPluginAsync`** é o tipo da função inteira, bom para quando ela recebe opções.

O `import type` deixa claro que aquilo é só tipo e some na execução.

> [!atencao] Quando você acrescenta algo ao Fastify
>
> Se o seu código cria `app.banco` ou `request.usuario`, o TypeScript não tem como adivinhar. Você conta a ele com um bloco `declare module 'fastify'`. O artigo de [decorators](/conceitos/decorators-do-fastify) mostra como.
