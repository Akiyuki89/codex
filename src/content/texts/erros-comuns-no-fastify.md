> [!definicao]
>
> Quase todo problema com o Fastify cai em um de **três baldes**: a resposta foi mandada do jeito errado, o plugin está no contexto errado, ou algo aconteceu na ordem errada. Esta página parte do **sintoma**.

> [!analogia] As poças do caminho
>
> Quem passa todo dia pela mesma rua sabe onde ficam as **poças**. Não anda mais devagar por isso: só pisa ao lado. Na primeira semana, todo mundo molha o pé. Um vizinho que aponta e diz "ali afunda" poupa um par de sapatos.

```animacao
pocas-do-caminho-fastify
```

## A resposta sai vazia

```ts vazia.ts
import Fastify from 'fastify'

const app = Fastify()
app.get('/errada', async () => {
  const produtos = ['Sonho']
  produtos.map((p) => p.toUpperCase())
})
app.get('/certa', async () => ['Sonho'].map((p) => p.toUpperCase()))

for (const url of ['/errada', '/certa']) {
  const { statusCode, body } = await app.inject(url)
  console.log(url, statusCode, JSON.stringify(body))
}
```

```bash
node vazia.ts
```

```text
/errada 200 ""
/certa 200 "[\"SONHO\"]"
```

Faltou o `return`. O Fastify não tem como saber que foi esquecimento, e responde 200. Um [schema de resposta](/conceitos/serializacao-no-fastify) com campo obrigatório ou o tipo da rota no TypeScript ajudam a pegar.

## O decorator não existe

```ts sumiu.ts
import Fastify from 'fastify'
import fp from 'fastify-plugin'

const fechado = async (app: any) => { app.decorate('db', 'conectado') }
const aberto = fp(async (app: any) => { app.decorate('db', 'conectado') })

for (const [nome, plugin] of [['sem fp', fechado], ['com fp', aberto]] as const) {
  const app = Fastify()
  app.register(plugin)
  await app.ready()
  console.log(nome, '->', (app as any).db)
}
```

```bash
node sumiu.ts
```

```text
sem fp -> undefined
com fp -> conectado
```

O `db` nasceu num quarto fechado. Envolva o plugin com [`fp`](/conceitos/fastify-plugin). Se já está com `fp` e continua `undefined`, você leu **antes da hora**: faltou o `await` no `register`, ou ler dentro de uma rota.

## As mensagens mais vistas

```ts mensagens.ts
import Fastify from 'fastify'

async function ver(fazer: (app: any) => unknown, opcoes = {}) {
  try { await fazer(Fastify(opcoes)) } catch (erro) { console.log((erro as Error).message, '\n') }
}

function lento(_app: unknown, _opts: unknown, _done: () => void) {}

await ver((app) => { app.get('/', async () => 1); app.get('/', async () => 2) })
await ver((app) => { app.decorate('db', 1); app.decorate('db', 2) })
await ver(async (app) => { await app.ready(); app.get('/', async () => 1) })
await ver(async (app) => { app.register(lento); await app.ready() }, { pluginTimeout: 200 })
```

```bash
node mensagens.ts
```

```text
Method 'GET' already declared for route '/'
The decorator 'db' has already been added!
Root plugin has already booted
fastify-plugin: Plugin did not start in time: 'lento'. You may have forgotten to call 'done' function or to resolve a Promise
```

| Mensagem | Causa provável |
| --- | --- |
| *already declared for route* | A rota está em dois arquivos, ou o plugin foi registrado duas vezes |
| *has already been added* | Dois plugins criam o mesmo decorator, ou o mesmo foi registrado duas vezes |
| *already booted* ou *already listening* | Rota ou plugin criado depois do `ready` ou do `listen` |
| *did not start in time* | O plugin tem `done` e não o chama, ou espera uma conexão que nunca responde |

## Sintoma, causa e saída

| Sintoma | Causa | Saída |
| --- | --- | --- |
| `Reply was already sent` no log | A rota chamou `reply.send` e também devolveu um valor | [Um ou outro](/conceitos/async-ou-reply-send) |
| O hook não roda numa rota | Hook e rota em plugins irmãos | Hook no pai, ou `fp` |
| Um campo sumiu da resposta | Não está no schema de resposta | Acrescente-o no schema |
| O campo extra do cliente some | O `removeAdditional` do [Ajv](/conceitos/ajv-no-fastify) | É de propósito |
| `this` é `undefined` na rota | Função seta não tem `this` | `function`, ou use `app` |
| Funciona aqui, e não no Docker | Ouve só em `localhost` | [`host: '0.0.0.0'`](/conceitos/deploy-do-fastify) |
| Limite de pedidos não age | Plugin registrado sem `await` | [`await`](/conceitos/limite-de-requisicoes-no-fastify) antes das rotas |
| 415 ao enviar formulário | Falta o leitor | [`@fastify/formbody`](/conceitos/corpo-da-requisicao-no-fastify) |

> [!nao] async num hook com done
>
> Escolha um. Uma função `async` que também chama `done` avança o pedido **duas vezes**, e o erro aparece longe dali. Na versão 5, o Fastify já recusa essa mistura em muitos casos.

> [!sim] Enxergar a montagem
>
> O `app.printRoutes()` lista as rotas que existem de verdade, e o `app.printPlugins()` mostra os plugins e quanto cada um demorou. Dois `console.log` depois do `ready` resolvem muita discussão.

> [!atencao] Peça ajuda com o código do erro
>
> Procure por `FST_ERR_…` na página *Errors* da documentação: cada um tem a sua explicação. E monte o menor exemplo que falha. Na metade das vezes, a causa aparece ao montá-lo.
