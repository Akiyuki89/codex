> [!definicao]
>
> Um **middleware** é uma etapa no caminho do pedido. Ele pode olhar, anotar, acrescentar algo ou **barrar**. Quando termina, chama `next()` para passar a vez.

> [!analogia] As portas do castelo
>
> A ponte levadiça todo mundo cruza, até quem errou o caminho. O portão do pátio só abre para quem tem assunto ali. A sala do tesouro tem um guarda, e ele pede a senha. Se um guarda barra, você não entra. E na saída, você cruza as mesmas portas em **ordem contrária**. As três pilhas do Adonis funcionam assim.

```animacao
portas-do-castelo-adonisjs
```

## As três pilhas

Elas ficam em `start/kernel.ts`:

| Pilha | Quando roda | No kit |
| --- | --- | --- |
| `server.use` | Em **todo** pedido, até nos 404 | CORS, forçar JSON |
| `router.use` | Só quando existe rota | Ler o corpo, sessão, Shield, quem está logado |
| `router.named` | Só nas rotas que você marcar | `auth` |

## Criar um que mede o tempo

```bash
node ace make:middleware cronometro --stack=server
```

```text Saída
DONE:    create app/middleware/cronometro_middleware.ts
DONE:    update start/kernel.ts file
```

O arquivo nasce registrado na pilha escolhida. Troque o conteúdo por este:

```ts app/middleware/cronometro_middleware.ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class CronometroMiddleware {
  async handle({ request, response }: HttpContext, next: NextFn) {
    const inicio = performance.now()
    await next()
    const ms = Math.round(performance.now() - inicio)
    console.log(`${request.method()} ${request.url()} ${response.getStatus()} (${ms} ms)`)
  }
}
```

O que está **antes** do `await next()` roda na ida. O que está **depois**, na volta, quando a resposta já existe.

O comando registrou no **fim** da pilha, em `start/kernel.ts`. Para medir tudo, suba a linha para o começo:

```ts start/kernel.ts
server.use([
  () => import('#middleware/cronometro_middleware'),
  () => import('#middleware/force_json_response_middleware'),
  () => import('#middleware/container_bindings_middleware'),
  () => import('@adonisjs/cors/cors_middleware'),
])
```

```ts start/routes.ts
router.get('/relatorio', async () => {
  await new Promise((pronto) => setTimeout(pronto, 120))
  return { pronto: true }
})
```

```bash
curl http://localhost:3333/relatorio
curl -o /dev/null http://localhost:3333/nao-existe
```

```text No terminal do servidor
GET /relatorio 200 (129 ms)
GET /nao-existe 404 (10 ms)
```

O 404 também foi medido, porque a pilha do servidor roda até sem rota.

## Um nomeado, com opções

O terceiro parâmetro do `handle` recebe o que a rota mandar:

```ts app/middleware/cargo_middleware.ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class CargoMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn, opcoes: { cargo: string }) {
    const user = auth.getUserOrFail()
    if (user.cargo !== opcoes.cargo) {
      return response.forbidden({ mensagem: 'Só para ' + opcoes.cargo })
    }
    return next()
  }
}
```

Dê o nome em `router.named`, com `cargo: () => import('#middleware/cargo_middleware')`, e marque a rota:

```ts start/routes.ts
import { middleware } from '#start/kernel'

router
  .get('/caixa', () => ({ saldo: 0 }))
  .use([middleware.auth(), middleware.cargo({ cargo: 'gerente' })])
```

```bash
curl http://localhost:3333/caixa -H "authorization: Bearer $TOKEN_DA_BIA"
```

```json A Bia é hóspede: 403
{ "mensagem": "Só para gerente" }
```

A ordem importa: primeiro `auth` descobre quem é, depois `cargo` confere. Para regras mais ricas, existe o [Bouncer](/conceitos/bouncer-no-adonis).

> [!sim] Middleware
>
> Para o que se repete em muitas rotas: medir, conferir login, limitar tentativas.

> [!nao] Não é lugar de regra de negócio
>
> “O quarto está livre?” pertence ao controller ou a um serviço. Um middleware escondido que mexe em reservas é difícil de achar.

> [!atencao] Barrar é não chamar next
>
> Se você devolve uma resposta e **não** chama `next()`, a rota não roda. E se esquecer o `next()` sem responder nada, quem pediu recebe um 200 vazio, sem erro nenhum. Página em branco? Procure um `next()` esquecido.
