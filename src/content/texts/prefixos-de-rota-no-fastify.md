> [!definicao]
>
> Um **prefixo** é o começo do endereço que o Fastify acrescenta a **todas** as rotas de um grupo. Você escreve `/`, registra com `prefix: '/produtos'`, e a rota responde em `/produtos`.

> [!analogia] O DDD do telefone
>
> Dentro da cidade, a padaria é só `3322-1010`. Quem está fora disca o **DDD** antes. O dono não mandou imprimir números diferentes: a operadora é que soma a região. Se a loja abrir uma filial em outra cidade, pode até usar o mesmo final, com outro DDD.

```animacao
ddd-do-telefone-fastify
```

## Um arquivo por assunto

Com trinta rotas, um arquivo só vira uma lista telefônica. Separe por assunto. Cada arquivo exporta uma função que recebe a instância:

```ts rotas/produtos.ts
import type { FastifyInstance } from 'fastify'

export default async function produtos(app: FastifyInstance) {
  app.get('/', async () => ['pão francês', 'sonho'])
  app.get('/:id', async (request) => ({ produto: request.params }))
}
```

```ts rotas/encomendas.ts
import type { FastifyInstance } from 'fastify'

export default async function encomendas(app: FastifyInstance) {
  app.get('/', async () => ({ grupo: app.prefix, itens: [] }))
}
```

Repare: nenhum dos dois sabe em que endereço vai morar. Quem decide é quem registra:

```ts servidor.ts
import Fastify from 'fastify'
import encomendas from './rotas/encomendas.ts'
import produtos from './rotas/produtos.ts'

const app = Fastify()

app.register(produtos, { prefix: '/produtos' })
app.register(encomendas, { prefix: '/encomendas' })

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/produtos/7
curl http://localhost:3000/encomendas
```

```json
["pão francês","sonho"]
{"produto":{"id":"7"}}
{"grupo":"/encomendas","itens":[]}
```

O `app.register` faz mais do que juntar endereços. Ele cria um **espaço isolado** para o grupo, assunto dos [plugins](/conceitos/plugins-do-fastify).

## Prefixos se somam

Um grupo pode registrar outros. É o jeito de pôr a API inteira sob `/api/v1`:

```ts api.ts
import Fastify, { type FastifyInstance } from 'fastify'
import encomendas from './rotas/encomendas.ts'
import produtos from './rotas/produtos.ts'

async function v1(app: FastifyInstance) {
  app.register(produtos, { prefix: '/produtos' })
  app.register(encomendas, { prefix: '/encomendas' })
}

const app = Fastify()
app.register(v1, { prefix: '/api/v1' })

await app.ready()
console.log(app.printRoutes({ commonPrefix: false }))
```

```bash
node api.ts
```

```text
├── /api/v1/produtos (GET, HEAD)
│   └── / (GET, HEAD)
│       └── :id (GET, HEAD)
└── /api/v1/encomendas (GET, HEAD)
    └── / (GET, HEAD)
```

O `app.ready()` espera todos os grupos terminarem de se registrar. Antes dele, o mapa sairia incompleto.

## Versões lado a lado

Quando uma mudança quebraria quem já usa a API, mantenha as duas versões no ar:

```ts
app.register(v1, { prefix: '/api/v1' })
app.register(v2, { prefix: '/api/v2' })
```

A `v2` pode registrar os mesmos grupos que não mudaram e trocar só um. Quem prefere a versão em um cabeçalho, com o endereço igual, usa as [restrições de rota](/conceitos/restricoes-de-rota-no-fastify).

## A barra do grupo

Com `prefix: '/produtos'` e uma rota `/`, valem **os dois** endereços: `/produtos` e `/produtos/`. Para aceitar um só, use a opção `prefixTrailingSlash` da rota: `'no-slash'` fica com o primeiro, e `'slash'`, com o segundo.

> [!nao] O prefixo que sumiu
>
> Se a função de rotas estiver embrulhada em [`fastify-plugin`](/conceitos/fastify-plugin), o `prefix` é **ignorado**, sem aviso. Esse embrulho serve para o que é de todos, e um grupo de rotas não é.

> [!atencao] Prefixo também aceita parâmetro
>
> `prefix: '/lojas/:loja'` funciona, e todas as rotas do grupo passam a ter `request.params.loja`. É um bom desenho para sistemas em que cada cliente tem o seu espaço.
