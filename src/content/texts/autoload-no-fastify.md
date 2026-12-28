> [!definicao]
>
> O **@fastify/autoload** é um plugin que **varre uma pasta** e registra cada arquivo que encontra. O caminho das pastas vira o [prefixo](/conceitos/prefixos-de-rota-no-fastify) das rotas. Você cria o arquivo no lugar certo, e a rota existe.

> [!analogia] A esteira do supermercado
>
> Ninguém avisa à caixa que hoje vai ter melancia. Você põe o produto **na esteira**, e o leitor vê o **código de barras**: nome, preço, seção. O que importa é a etiqueta estar certa. No autoload, a esteira é a pasta, e a etiqueta é o caminho do arquivo.

```animacao
esteira-do-mercado-fastify
```

## Duas pastas

```arvore
padaria/
├── app.ts
├── plugins/
│   └── estoque.ts  # de todos, com fp
└── rotas/
    ├── raiz.ts  # /
    └── produtos/
        ├── index.ts  # /produtos
        └── _codigo/
            └── fotos.ts  # /produtos/:codigo
```

```ts plugins/estoque.ts
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance { estoque: string[] }
}

export default fp(async (app) => {
  app.decorate('estoque', ['pão francês', 'sonho'])
}, { name: 'estoque' })
```

```ts rotas/raiz.ts
import type { FastifyInstance } from 'fastify'

export default async function raiz(app: FastifyInstance) {
  app.get('/', async () => 'padaria aberta')
}
```

```ts rotas/produtos/index.ts
import type { FastifyInstance } from 'fastify'

export default async function produtos(app: FastifyInstance) {
  app.get('/', async () => app.estoque)
}
```

```ts rotas/produtos/_codigo/fotos.ts
import type { FastifyInstance } from 'fastify'

export default async function fotos(app: FastifyInstance) {
  app.get('/fotos', async (request) => request.params)
}
```

O arquivo principal só aponta para as duas:

```ts app.ts
import { join } from 'node:path'
import autoload from '@fastify/autoload'
import Fastify from 'fastify'

const app = Fastify()

app.register(autoload, { dir: join(import.meta.dirname, 'plugins') })
app.register(autoload, {
  dir: join(import.meta.dirname, 'rotas'),
  routeParams: true,
})

await app.ready()
console.log(app.printRoutes({ commonPrefix: false }))
await app.listen({ port: 3000 })
```

```text
└── / (GET, HEAD)
    └── produtos (GET, HEAD)
        └── / (GET, HEAD)
            └── :codigo/fotos (GET, HEAD)
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/produtos/7/fotos
```

```json
["pão francês","sonho"]
{"codigo":"7"}
```

- A pasta `produtos` virou `/produtos`.
- Com `routeParams: true`, a pasta `_codigo`, com o sublinhado, virou o **parâmetro** `:codigo`.
- O nome do **arquivo** não conta. `raiz.ts` responde em `/`, e não em `/raiz`.
- Os `plugins` vão primeiro, porque as rotas dependem deles.

## Regras por pasta

Um arquivo `autohooks.ts` guarda [hooks](/conceitos/hooks-do-fastify) para a pasta em que está. Ligue com `autoHooks: true`. Para valer também nas pastas de dentro, some `cascadeHooks: true`:

```ts rotas/admin/autohooks.ts
import type { FastifyInstance } from 'fastify'

export default async function (app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    if (!request.headers.authorization) return reply.code(401).send()
  })
}
```

É o [encapsulamento](/conceitos/encapsulamento-no-fastify) desenhado em pastas: tudo em `admin/` fica protegido.

## Opções que valem conhecer

| Opção | Para |
| --- | --- |
| `options` | Passar as mesmas opções a todos |
| `ignorePattern` | Pular arquivos, como `/\.test\.ts$/` |
| `maxDepth` | Limitar quantas pastas para dentro ele desce |
| `dirNameRoutePrefix: false` | Não usar o nome da pasta no endereço |

Um arquivo sozinho pode fugir da regra: `export const autoPrefix = '/outro'` muda o prefixo, e `export const autoload = false` o tira da esteira.

> [!nao] Tudo o que está na pasta entra
>
> Um `utilidades.ts` esquecido em `rotas/` será registrado como plugin. Se ele não exporta uma função, dá erro. Deixe os ajudantes em outra pasta.

## Usar ou não?

> [!sim] Bom quando
>
> Há muitos grupos de rotas e várias pessoas mexendo. Ninguém disputa o mesmo arquivo de registros.

> [!nao] Dispensável quando
>
> São cinco arquivos. Cinco linhas de `register` são mais claras, e o editor consegue seguir cada uma.

> [!atencao] A ordem dentro da pasta
>
> Dentro de uma mesma pasta, o autoload respeita as [dependências declaradas](/conceitos/dependencias-entre-plugins-no-fastify) no `fp`. Se `banco.ts` declara `dependencies: ['config']`, o `config.ts` é registrado antes, mesmo que o alfabeto diga o contrário. Mais um motivo para dar nome aos plugins.
