> [!definicao]
>
> O Fastify já vem com o **`app.inject`**: ele simula um pedido HTTP e devolve a resposta, **sem abrir porta**. O pedido percorre o caminho inteiro, dos hooks ao JSON final. É rápido e não briga com outro programa pela porta 3000.

> [!analogia] O simulador de voo
>
> O piloto treina a pane no motor num **simulador**. Os botões, os alarmes e os instrumentos são os de verdade, e só não há céu lá fora. Dá para repetir a pane vinte vezes por dia, sem risco e sem combustível. O `inject` é o simulador: tudo real, menos a rede.

```animacao
simulador-de-voo-fastify
```

## Separe criar de ligar

Um teste precisa do servidor **sem** o `listen`. Ponha a criação numa função:

```ts app.ts
import Fastify, { type FastifyServerOptions } from 'fastify'

export type Frete = (cep: string) => Promise<number>

export function criarApp(frete: Frete, opcoes: FastifyServerOptions = {}) {
  const app = Fastify(opcoes)

  app.post<{ Body: { cep: string } }>('/frete', {
    schema: {
      body: {
        type: 'object',
        required: ['cep'],
        properties: { cep: { type: 'string', pattern: '^[0-9]{8}$' } },
      },
    },
  }, async (request) => ({ centavos: await frete(request.body.cep) }))

  return app
}
```

```ts servidor.ts
import { criarApp } from './app.ts'
import { freteDosCorreios } from './correios.ts'

const app = criarApp(freteDosCorreios, { logger: true })
await app.listen({ port: 3000 })
```

O cálculo do frete chama outra empresa pela internet. Por isso ele entra **de fora**, como parâmetro. O servidor real passa o de verdade, e o teste passa um de mentira.

## O teste

```ts app.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarApp } from './app.ts'

test('calcula o frete', async (t) => {
  const app = criarApp(async () => 1200)
  t.after(() => app.close())

  const resposta = await app.inject({ method: 'POST', url: '/frete', payload: { cep: '01001000' } })

  assert.equal(resposta.statusCode, 200)
  assert.deepEqual(resposta.json(), { centavos: 1200 })
})

test('recusa CEP torto e nem consulta o frete', async (t) => {
  const frete = t.mock.fn(async () => 1200)
  const app = criarApp(frete)
  t.after(() => app.close())

  const resposta = await app.inject({ method: 'POST', url: '/frete', payload: { cep: 'abc' } })

  assert.equal(resposta.statusCode, 400)
  assert.equal(frete.mock.callCount(), 0)
})

test('avisa quando o frete está fora do ar', async (t) => {
  const app = criarApp(async () => { throw new Error('fora do ar') })
  t.after(() => app.close())

  const resposta = await app.inject({ method: 'POST', url: '/frete', payload: { cep: '01001000' } })

  assert.equal(resposta.statusCode, 500)
})
```

```bash
node --test
```

```text
✔ calcula o frete
✔ recusa CEP torto e nem consulta o frete
✔ avisa quando o frete está fora do ar
ℹ tests 3
ℹ pass 3
ℹ fail 0
```

Um `payload` que é objeto vira JSON, com o `content-type` certo. Na resposta, `statusCode`, `headers`, `body` e `json()`.

O `app.close()` no `t.after` fecha o que o app abriu. Sem ele, uma conexão de banco esquecida deixa o teste **pendurado**, sem terminar.

## O que o inject alcança

| Quer testar | Como |
| --- | --- |
| Um cabeçalho ou token | `headers: { authorization: '…' }` |
| Parâmetros da URL | `query: { pagina: '2' }` |
| Cookies | `cookies: { sessao: '…' }` na ida e `resposta.cookies` na volta |
| Envio de arquivo | `payload` com um `FormData` |
| WebSocket | `app.injectWS`, do [plugin](/conceitos/websocket-no-fastify) |

O `inject` também chama o `ready` sozinho: os [plugins](/conceitos/ordem-de-carregamento-no-fastify) carregam antes do primeiro pedido.

O que ele **não** alcança é a rede: portas, HTTPS, limites de tempo da conexão, proxy. Para isso, ligue o servidor com `listen({ port: 0 })`, que pega qualquer porta livre, e use `fetch`.

## Trocar um decorator

Se a dependência vive num [decorator](/conceitos/decorators-do-fastify), não registre o plugin real no teste. Registre um que ofereça o mesmo nome:

```ts
app.register(fp(async (app) => {
  app.decorate('correio', { enviar: async () => {} })
}, { name: 'correio' }))
```

Com o mesmo `name`, os plugins que dependem de `correio` nem notam.

> [!nao] Teste o que o cliente vê
>
> Confira status, corpo e efeitos. Um teste que verifica se a função interna X chamou a Y quebra em toda reforma, mesmo quando o comportamento segue certo.

> [!sim] Depurar um teste
>
> O segundo parâmetro do exemplo aceita `{ logger: true }`. Ligue por um instante para ver o erro completo por trás de um status 500.

> [!atencao] Prefere Vitest?
>
> Funciona igual. O `inject` é do Fastify, e não do executor de testes. Muda a forma de escrever as conferências, e o resto desta página vale sem alteração.
