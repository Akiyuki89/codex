> [!definicao]
>
> O **Fastify** é um **framework** (um conjunto de ferramentas com um jeito de trabalhar) para criar **servidores e APIs** em [Node.js](/tecnologias/nodejs). Ele recebe o pedido, confere os dados, chama a sua função e devolve a resposta.

> [!analogia] A fôrma de biscoito
>
> Sem fôrma, cada biscoito é cortado à faca: demora, e um sai diferente do outro. Com a fôrma, você pensa no desenho **uma vez**. Depois é só apertar: massa que não cabe fica de fora, e todos saem iguais. No Fastify, a fôrma se chama **schema**. Você desenha o formato dos dados, e ele usa esse desenho em todo pedido.

```animacao
forma-de-biscoito-fastify
```

## O problema que ele resolve

Um servidor responde a pedidos que chegam pela rede. É a conversa do [HTTP](/conceitos/http): alguém pede, o servidor responde. O Node já sabe [fazer isso sozinho](/conceitos/servidor-http-no-node), mas deixa tudo por sua conta: separar endereços, ler o corpo, conferir cada campo, converter textos em números, transformar objetos em JSON e anotar o que aconteceu.

O Fastify cuida dessas tarefas repetidas. Você escreve só a parte que é sua.

## Um exemplo pequeno

Nesta trilha, vamos criar o servidor de uma **padaria**. Este recebe um pedido de encomenda:

```ts padaria.ts
import Fastify from 'fastify'

const app = Fastify()

app.post('/encomendas', {
  schema: {
    body: {
      type: 'object',
      required: ['produto', 'quantidade'],
      properties: {
        produto: { type: 'string' },
        quantidade: { type: 'integer', minimum: 1 },
      },
    },
  },
}, async (request) => {
  return { recebido: request.body }
})

await app.listen({ port: 3000 })
```

Ainda não precisa entender cada linha. Repare em duas partes:

- **`schema`** é a fôrma: o corpo do pedido tem um `produto`, que é texto, e uma `quantidade`, que é um número inteiro a partir de 1.
- **A função no fim** é o seu código. Ela só roda se os dados couberem na fôrma.

Um pedido certo passa:

```bash
curl -X POST http://localhost:3000/encomendas \
  -H 'content-type: application/json' \
  -d '{"produto":"pão francês","quantidade":10}'
```

```json
{"recebido":{"produto":"pão francês","quantidade":10}}
```

Um pedido torto nem chega à sua função:

```bash
curl -X POST http://localhost:3000/encomendas \
  -H 'content-type: application/json' \
  -d '{"produto":"pão francês","quantidade":0}'
```

```json Resposta
{
  "statusCode": 400,
  "code": "FST_ERR_VALIDATION",
  "error": "Bad Request",
  "message": "body/quantidade must be >= 1"
}
```

Você não escreveu nenhum `if`. A resposta 400, com o motivo, saiu do schema.

## As quatro ideias da trilha

| Ideia | Em poucas palavras | Onde aprender |
| --- | --- | --- |
| **Schema** | A fôrma dos dados que entram e saem | [JSON Schema](/conceitos/json-schema-no-fastify) |
| **Plugin** | Uma peça do sistema, com espaço próprio | [Plugins](/conceitos/plugins-do-fastify) |
| **Hook** | Um código que roda em um momento do pedido | [Hooks](/conceitos/hooks-do-fastify) |
| **Logger** | O diário do que o servidor fez | [Logs](/conceitos/logs-no-fastify) |

## O nome fala em velocidade

*Fast* é rápido, em inglês. O projeto foi desenhado para gastar pouco em cada pedido: ele prepara as conferências e a montagem do JSON **na partida**, e não a cada visita. Na vida real, quase sempre quem segura a resposta é o banco de dados. Por isso, trate a velocidade como um bônus e [meça o seu caso](/conceitos/desempenho-no-fastify).

## Quando usar

> [!sim] Bom para
>
> APIs para sites e aplicativos, serviços que conversam entre si e sistemas em que os dados precisam ser conferidos na entrada.

> [!nao] Talvez não precise
>
> Um site só de páginas prontas vive bem num servidor de arquivos. Um sistema com telas em React já tem rotas no [Next.js](/tecnologias/nextjs).

## O que saber antes

Você precisa de [JavaScript](/tecnologias/javascript): funções, objetos, `import` e [`async`/`await`](/conceitos/async-await). O [TypeScript](/tecnologias/typescript) aparece em doses pequenas, sempre explicadas.

> [!atencao] Qual versão estudar
>
> A versão atual é a 5, e ela pede o Node 20 ou mais novo. A 6 estava em fase final de testes (*release candidate*) quando este texto foi escrito, em dezembro de 2026, com poucas mudanças que quebram código. O que você aprende aqui continua valendo nela.
