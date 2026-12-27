> [!definicao]
>
> O **fastify-plugin** é um pacote pequeno que **embrulha** um plugin e diz ao Fastify: “não crie um espaço novo para este”. O que ele acrescentar vale para **quem o registrou**, e não só para ele.

> [!analogia] O Wi-Fi do quarto
>
> O abajur da Bia só ilumina o quarto dela. Mas o **roteador** também está no quarto dela, e a internet chega à casa toda. Ninguém precisa levar o aparelho para a sala: o sinal atravessa a parede. O `fastify-plugin` transforma abajur em roteador.

```animacao
wifi-do-quarto-fastify
```

## Com e sem

```ts comparar.ts
import Fastify, { type FastifyInstance } from 'fastify'
import fp from 'fastify-plugin'

async function estoque(app: FastifyInstance) {
  app.decorate('estoque', new Map([['sonho', 12]]))
}

const trancado = Fastify()
trancado.register(estoque)
await trancado.ready()
console.log('sem fp:', trancado.hasDecorator('estoque'))

const aberto = Fastify()
aberto.register(fp(estoque))
await aberto.ready()
console.log('com fp:', aberto.hasDecorator('estoque'))
```

```bash
node comparar.ts
```

```text
sem fp: false
com fp: true
```

O plugin é o mesmo. Mudou o embrulho.

## Um plugin de verdade

```bash
npm install fastify-plugin
```

```ts plugins/estoque.ts
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance {
    estoque: Map<string, number>
  }
}

export default fp(async (app) => {
  const estoque = new Map([['sonho', 12], ['pão francês', 200]])
  app.decorate('estoque', estoque)
  app.addHook('onClose', async () => estoque.clear())
}, { name: 'estoque', fastify: '5.x' })
```

```ts rotas/produtos.ts
import type { FastifyInstance } from 'fastify'

export default async function produtos(app: FastifyInstance) {
  app.get('/', async () => Object.fromEntries(app.estoque))
}
```

```ts servidor.ts
import Fastify from 'fastify'
import estoque from './plugins/estoque.ts'
import produtos from './rotas/produtos.ts'

const app = Fastify()

app.register(estoque)
app.register(produtos, { prefix: '/produtos' })

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
```

```json
{"sonho":12,"pão francês":200}
```

O segundo parâmetro do `fp` é a ficha do plugin. O **`name`** ajuda nas mensagens de erro e nas [dependências](/conceitos/dependencias-entre-plugins-no-fastify). O **`fastify`** diz com qual versão ele funciona, e o servidor se recusa a ligar se não bater.

## Usar ou não?

```ramos
Quem precisa do que este plugin cria?
Todo mundo, como banco, configuração e login: use fp
Só as rotas dele: não use
Ele só tem rotas: não use
```

| Plugin | `fp`? | Por quê |
| --- | --- | --- |
| Conexão com o banco | Sim | As rotas usam `app.banco` |
| Autenticação | Sim | As rotas usam `app.autenticar` |
| Rotas de produtos | Não | Precisam de `prefix` e de isolamento |
| Hook que protege só o painel | Não | Ele vazaria para a loja |

> [!nao] fp em tudo, por garantia
>
> É o conserto que vira problema. Um hook de login embrulhado em `fp` sobe um nível e passa a barrar rotas que eram públicas. E o `prefix` de um grupo de rotas embrulhado é ignorado, sem aviso.

## Até onde o sinal chega

O embrulho sobe **um** nível: até o espaço em que o `register` foi chamado. Se você registra o banco **dentro** do plugin `administracao`, a loja continua sem banco. O que é da casa toda se registra na raiz.

Os plugins oficiais `@fastify/…` que acrescentam funções já vêm embrulhados. É só registrar no lugar certo.

> [!atencao] Nome sem abrir a porta
>
> A opção `encapsulate: true` mantém o plugin isolado e aproveita só a ficha: nome, versão e dependências. É útil para um grupo de rotas que quer **exigir** o plugin de banco, sem perder o próprio espaço.
