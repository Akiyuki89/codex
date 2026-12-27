> [!definicao]
>
> Uma **dependência entre plugins** existe quando um precisa do que o outro trouxe: o de login usa o banco, e o banco usa a configuração. No [`fastify-plugin`](/conceitos/fastify-plugin), você **declara** isso, e o Fastify confere ao ligar.

> [!analogia] O bolo de casamento
>
> O andar de cima só fica de pé se o de baixo estiver lá. O confeiteiro **confere antes** de montar, na cozinha, com calma. Descobrir que falta a base na hora da foto, com os noivos de faca na mão, é bem pior. A lista de dependências é essa conferência na cozinha.

```animacao
bolo-de-casamento-fastify
```

## Declarar

```ts plugins/config.ts
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance { config: { arquivo: string } }
}

export default fp(async (app) => {
  app.decorate('config', { arquivo: 'padaria.db' })
}, { name: 'config' })
```

```ts plugins/banco.ts
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance { banco: { arquivo: string } }
}

export default fp(async (app) => {
  app.decorate('banco', { arquivo: app.config.arquivo })
}, { name: 'banco', dependencies: ['config'] })
```

Na ordem certa, tudo liga. Agora veja a ordem trocada:

```ts trocada.ts
import Fastify from 'fastify'
import banco from './plugins/banco.ts'
import config from './plugins/config.ts'

const app = Fastify()
app.register(banco)
app.register(config)

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node trocada.ts
```

```text
The dependency 'config' of plugin 'banco' is not registered
```

Compare com o que apareceria **sem** a declaração: *Cannot read properties of undefined (reading 'arquivo')*. A mesma falha, sem dizer de quem é a culpa.

> [!nao] Declarar não registra
>
> O `dependencies` não carrega o plugin que falta nem arruma a ordem. Ele só confere. Quem registra, e em que ordem, continua sendo você.

## Exigir a peça, e não a marca

Às vezes tanto faz **quem** trouxe, desde que esteja lá. Aí se exige o decorator:

```ts plugins/login.ts
import fp from 'fastify-plugin'

export default fp(async (app) => {
  app.decorate('login', true)
}, {
  name: 'login',
  decorators: { fastify: ['banco'], request: ['usuario'] },
})
```

```ts sem-usuario.ts
import Fastify from 'fastify'
import banco from './plugins/banco.ts'
import config from './plugins/config.ts'
import login from './plugins/login.ts'

const app = Fastify()
app.register(config)
app.register(banco)
app.register(login)

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node sem-usuario.ts
```

```text
The decorator 'usuario' required by 'login' is not present in Request
```

Isso ajuda nos testes: um teste pode pendurar um `banco` de mentira com `app.decorate`, sem o plugin de verdade.

## Grupo de rotas também declara

Um grupo de rotas não deve usar `fp`, para não perder o espaço próprio. Com `encapsulate: true`, ele declara e continua isolado:

```ts
export default fp(async (app) => {
  app.get('/', async () => app.banco)
}, { name: 'rotas-de-vendas', dependencies: ['banco'], encapsulate: true })
```

## A outra saída: receber de quem chama

Em vez de buscar em `app`, o plugin pode **receber** o que precisa pelas opções:

```ts relatorio.ts
import Fastify, { type FastifyInstance } from 'fastify'

type Vendas = { total: () => number }

async function relatorio(app: FastifyInstance, opcoes: { vendas: Vendas }) {
  app.get('/relatorio', async () => ({ total: opcoes.vendas.total() }))
}

const app = Fastify()
app.register(relatorio, { vendas: { total: () => 1250 } })

console.log((await app.inject('/relatorio')).body)
```

```bash
node relatorio.ts
```

```json
{"total":1250}
```

É a [injeção de dependência](/conceitos/injecao-de-dependencia) na forma mais direta: quem usa não vai buscar, recebe.

| | Pelo `app` | Pelas opções |
| --- | --- | --- |
| Bom para | O que é de todos: banco, configuração | O que é de um grupo só |
| O TypeScript avisa se faltar | Não, só na partida | Sim |
| Num teste | Pendure um falso com `decorate` | Passe um falso |

> [!sim] Um bom hábito
>
> Dê `name` a todo plugin embrulhado em `fp`. Custa uma palavra e melhora todas as mensagens de erro.

> [!atencao] Círculo não fecha
>
> Se A depende de B e B depende de A, nenhuma ordem funciona. Quase sempre há uma terceira peça escondida, que os dois usam. Tire-a para um plugin C, e o círculo vira uma escada.
