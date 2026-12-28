> [!definicao]
>
> O **contexto HTTP** é um objeto que reúne tudo o que importa para atender **um pedido**: o que chegou, como responder, quem está logado e onde anotar. O tipo dele é `HttpContext`, e o apelido no código é `ctx`.

> [!analogia] A cesta do piquenique
>
> Cada família recebe a sua cesta na entrada do parque: toalha, copos, a lista dos nomes. Durante o passeio, todos daquela família pegam o que precisam **na mesma cesta**. Ninguém mexe na cesta do vizinho. No fim, a cesta é devolvida. O contexto é a cesta de um pedido.

```animacao
cesta-do-piquenique-adonisjs
```

## Abrir a cesta

Você já usa o contexto desde a primeira rota. As chaves `{ }` só tiram dele o que interessa:

```ts start/routes.ts
router.get('/inteiro/:id', (ctx) => {
  return { id: ctx.params.id, metodo: ctx.request.method() }
})

router.get('/em-pedacos/:id', ({ params, request }) => {
  return { id: params.id, metodo: request.method() }
})
```

```bash
curl http://localhost:3333/inteiro/3
curl http://localhost:3333/em-pedacos/3
```

```text Saída
{"id":"3","metodo":"GET"}
{"id":"3","metodo":"GET"}
```

As duas fazem o mesmo. A segunda é a mais comum.

## O que vem dentro

| Propriedade | Serve para | Vem de |
| --- | --- | --- |
| `request` | Ler o que chegou | Sempre |
| `response` | Montar a resposta | Sempre |
| `params` | Partes variáveis do endereço | Sempre |
| `route` | A rota que combinou | Sempre |
| `logger` | Anotar, já com o número do pedido | Sempre |
| `session` | Lembrar da pessoa entre pedidos | `@adonisjs/session` |
| `auth` | Saber quem está logado | `@adonisjs/auth` |
| `view` | Montar páginas HTML | `edge.js` |
| `inertia` | Telas em React ou Vue | `@adonisjs/inertia` |
| `bouncer` | Conferir permissões | `@adonisjs/bouncer` |
| `i18n` | Traduzir | `@adonisjs/i18n` |

A ideia é importante: um pacote novo **acrescenta** itens à cesta. Você não importa a sessão nem o usuário de um arquivo global.

## Pôr algo seu na cesta

Digamos que toda página precise saber a temporada. Um [middleware](/conceitos/middleware-do-adonis) calcula e guarda no contexto:

```ts app/middleware/temporada_middleware.ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class TemporadaMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const mes = new Date().getMonth() + 1
    ctx.temporada = [12, 1, 2, 7].includes(mes) ? 'alta' : 'baixa'
    await next()
  }
}

declare module '@adonisjs/core/http' {
  interface HttpContext {
    temporada: 'alta' | 'baixa'
  }
}
```

O bloco `declare module` só fala com o TypeScript: “o `HttpContext` agora tem `temporada`”. Sem ele, o projeto não compila.

Registre o middleware em `router.use`, no `start/kernel.ts`, e use em qualquer rota:

```ts start/routes.ts
router.get('/temporada', ({ temporada }) => ({ temporada }))
```

```bash
curl http://localhost:3333/temporada
```

```json Resposta em dezembro
{ "temporada": "alta" }
```

## Longe da rota

Um serviço no fundo do código às vezes precisa do contexto. Há três caminhos, nesta ordem de preferência:

1. **Passe só o necessário**: `reservar(user, dados)` é mais claro do que `reservar(ctx)`.
2. **Injete**: o [contêiner](/conceitos/injecao-de-dependencia-no-adonis) entrega o `HttpContext` no construtor.
3. **Busque de qualquer lugar**: ligue `useAsyncLocalStorage: true` em `config/app.ts` e chame `HttpContext.getOrFail()`.

O terceiro vem desligado porque tem um custo pequeno em cada pedido. E fora de um pedido, como num comando do terminal, ele dá erro: não existe cesta nenhuma.

> [!sim] Guarde no ctx
>
> O que vale para **este** pedido e vários lugares usam: a temporada, o cliente do subdomínio.

> [!nao] Não guarde fora
>
> Uma variável no topo do arquivo é uma só para **todos** os pedidos. Dois hóspedes ao mesmo tempo, e um vê o dado do outro.

> [!atencao] Por que não global
>
> Em algumas linguagens, cada pedido roda num processo separado e o global é seguro. No Node, um processo atende muitos pedidos misturados. Por isso o contexto existe, e por isso ele anda de mão em mão.
