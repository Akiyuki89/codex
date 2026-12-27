> [!definicao]
>
> Um **decorator** do Fastify é uma propriedade que você **acrescenta** à instância, ao pedido ou à resposta: `app.banco`, `request.usuario`, `reply.erroDe`. Não tem relação com os decorators com `@` das classes.

> [!analogia] O canivete suíço
>
> O canivete vem com lâmina e abridor. Você manda pôr uma **tesourinha** no mesmo cabo. Daí em diante, quem está com o canivete tem a tesoura, sem carregar outra peça no bolso. Só que se põe a tesoura **na oficina**, antes de sair para acampar, e não no meio da trilha.

```animacao
canivete-suico-fastify
```

## Na instância

```ts servidor.ts
import Fastify, { type FastifyReply } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    formatarPreco: (centavos: number) => string
  }
  interface FastifyRequest {
    cliente: { nome: string } | null
  }
  interface FastifyReply {
    naoEncontrado: (oque: string) => FastifyReply
  }
}

const app = Fastify()

app.decorate('formatarPreco', (centavos: number) => `R$ ${(centavos / 100).toFixed(2)}`)

app.decorateRequest('cliente', null)

app.decorateReply('naoEncontrado', function (this: FastifyReply, oque: string) {
  return this.code(404).send({ erro: `${oque} não encontrado` })
})

app.addHook('onRequest', async (request) => {
  const nome = request.headers['x-cliente']
  if (typeof nome === 'string') request.cliente = { nome }
})

app.get('/sonho', async (request) => ({
  preco: app.formatarPreco(650),
  cliente: request.cliente,
}))
app.get('/torta', async (request, reply) => reply.naoEncontrado('Torta'))

await app.listen({ port: 3000 })
```

```bash
curl -H 'x-cliente: Ana' http://localhost:3000/sonho
curl http://localhost:3000/sonho
curl http://localhost:3000/torta
```

```json
{"preco":"R$ 6.50","cliente":{"nome":"Ana"}}
{"preco":"R$ 6.50","cliente":null}
{"erro":"Torta não encontrado"}
```

| Método | Onde aparece | Uso típico |
| --- | --- | --- |
| `decorate` | `app.algo` | [Banco](/conceitos/banco-de-dados-no-fastify), configuração, funções úteis |
| `decorateRequest` | `request.algo` | Quem está pedindo |
| `decorateReply` | `reply.algo` | Respostas repetidas |

Em `decorateReply`, a função é escrita com `function`, e não com seta. Só assim o `this` é a resposta.

## Contar ao TypeScript

O bloco `declare module 'fastify'` diz quais propriedades novas existem. Ele não cria nada: só descreve. Ponha-o no mesmo arquivo do plugin que faz o `decorate`, e quem importar o plugin recebe os dois.

## Por que declarar o request antes

Dava para escrever `request.cliente = …` direto no hook, sem o `decorateRequest`. Há dois motivos para não fazer isso. O motor do JavaScript trabalha melhor quando todos os pedidos nascem **com a mesma forma**. E o nome fica registrado, então dois plugins que escolham o mesmo nome descobrem na partida.

## Objeto não pode

```ts dividido.ts
import Fastify from 'fastify'

const app = Fastify()

try {
  app.decorateRequest('carrinho', [])
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node dividido.ts
```

```text
The decorator 'carrinho' of type 'object' is a reference type. Use the { getter, setter } interface instead.
```

Se fosse permitido, haveria **uma lista só** para todos os visitantes. O pão da Ana apareceria no carrinho do João. O certo é declarar vazio e criar um novo a cada pedido:

```ts
app.decorateRequest('carrinho')
app.addHook('onRequest', async (request) => {
  request.carrinho = []
})
```

> [!nao] Guardar dados do visitante no app
>
> `app.cliente = …` dentro de uma rota tem o mesmo problema, e ninguém avisa. A instância é uma só. Dado de um pedido mora no `request`.

## Falhar cedo

Um plugin que depende de outro pode conferir na partida:

```ts cedo.ts
import Fastify from 'fastify'

const app = Fastify()

app.register(async function relatorios(app) {
  const banco = app.getDecorator('banco')
  app.get('/vendas', async () => banco)
})

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node cedo.ts
```

```text
No decorator 'banco' has been declared on instance.
```

Com `app.banco`, o erro só apareceria no primeiro pedido, como um “undefined” misterioso. Existe também o `app.hasDecorator('banco')`, que responde sim ou não.

> [!atencao] Valor calculado na hora
>
> O `decorate` aceita um objeto com `getter`: `app.decorate('agora', { getter: () => new Date() })`. Aí `app.agora` traz a hora **de cada leitura**, e não a da partida.
