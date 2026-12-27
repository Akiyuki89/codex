> [!definicao]
>
> **Serializar** é transformar um objeto da memória em **texto** que viaja pela rede. No Fastify, você pode descrever a resposta com um schema. Ele então monta o JSON **só com os campos descritos**, e o que sobrar fica para trás.

> [!analogia] A maleta com recortes
>
> Na maleta do eletricista, a espuma tem um **recorte** para cada ferramenta. O alicate entra no lugar do alicate. O sanduíche que ele deixou na bancada **não tem recorte**, então fica para trás. Fechar a maleta é rápido, porque ninguém precisa pensar no que vai e no que fica.

```animacao
maleta-com-recortes-fastify
```

## O vazamento de todo dia

A função busca um cliente no banco e devolve. O objeto traz mais do que devia:

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

const cliente = {
  id: 7,
  nome: 'Ana',
  email: 'ana@padaria.example',
  senhaHash: 'c2FsdA$aGFzaA',
  criadoEm: new Date('2026-03-01T09:00:00Z'),
}

app.get('/sem-schema', async () => cliente)

app.get('/com-schema', {
  schema: {
    response: {
      200: {
        type: 'object',
        required: ['id', 'nome'],
        properties: {
          id: { type: 'integer' },
          nome: { type: 'string' },
          criadoEm: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
}, async () => cliente)
//@MAIS

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/sem-schema
curl http://localhost:3000/com-schema
```

```json
{"id":7,"nome":"Ana","email":"ana@padaria.example","senhaHash":"c2FsdA$aGFzaA","criadoEm":"2026-03-01T09:00:00.000Z"}
{"id":7,"nome":"Ana","criadoEm":"2026-03-01T09:00:00.000Z"}
```

A segunda não tem `senhaHash` nem `email`. Amanhã alguém cria a coluna `cpf` na tabela, e ela **também** não vaza, porque ninguém a pôs na lista.

> [!sim] Descreva a resposta sempre
>
> É a proteção mais barata do Fastify. A lista diz o que **pode** sair, em vez de você tentar lembrar o que esconder.

## E é mais rápido?

Você vai ler por aí que sim. Com o schema, o pacote `fast-json-stringify` **escreve uma função** sob medida, já com os nomes dos campos. Durante anos isso ganhou do `JSON.stringify` do JavaScript em muitos casos.

O JavaScript melhorou. A documentação do próprio pacote avisa: a partir do Node 25, o `JSON.stringify` é mais rápido em dados comuns. Para ficar com a proteção **e** com essa velocidade, há uma opção:

```ts
const app = Fastify({ serializerOpts: { objectMechanism: 'native' } })
```

Com ela, o pacote separa só os campos descritos e entrega ao `JSON.stringify`. Use o schema pela **segurança**. Quanto ao tempo, [meça](/conceitos/desempenho-no-fastify).

## Um schema por status

```ts
response: {
  200: Produto,
  404: Erro,
  '4xx': Erro,
  default: Erro,
}
```

O Fastify procura o status exato, depois a família, como `4xx` ou `2xx`, e por fim o `default`. Se nada combina, ele usa o `JSON.stringify` comum, sem filtro.

## Quando a resposta não cabe

```ts torto.ts
import Fastify from 'fastify'

const app = Fastify()

const schema = {
  response: {
    200: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'integer' }, nome: { type: 'string' } },
    },
  },
}

app.get('/converte', { schema }, async () => ({ id: '7', nome: 12 }))
app.get('/falta', { schema }, async () => ({ nome: 'Ana' }))
app.get('/errado', { schema }, async () => ({ id: 'sete' }))

for (const url of ['/converte', '/falta', '/errado']) {
  console.log((await app.inject(url)).body)
}
```

```bash
node torto.ts
```

```json
{"id":7,"nome":"12"}
{"statusCode":500,"error":"Internal Server Error","message":"\"id\" is required!"}
{"statusCode":500,"error":"Internal Server Error","message":"The value \"sete\" cannot be converted to an integer."}
```

Ele **converte** quando dá. Quando não dá, responde 500: o erro é do servidor, que prometeu um formato e não cumpriu.

Repare que ele não confere limites. Um `minimum` ou um `format: 'email'` na resposta não é verificado: aqui o schema serve para **montar**, e não para julgar.

## O campo que sumiu

> [!nao] “O banco devolve, mas a API não”
>
> Você criou o campo `foto`, a função devolve, e o cliente não recebe. Ninguém reclama, nem no diário. Quase sempre faltou acrescentar `foto` ao schema da resposta. Lembre-se deste parágrafo no dia em que acontecer.

Se um objeto tem mesmo chaves livres, diga `additionalProperties: true` nele. Aí tudo passa, inclusive o que não devia.

> [!atencao] Texto e arquivo não passam por aqui
>
> O schema vale para objetos e listas. Se a função devolve um texto já pronto, um `Buffer` ou um [stream](/conceitos/objeto-reply-do-fastify), ele vai como está. Um `return JSON.stringify(cliente)` pularia o filtro e levaria a senha junto.
