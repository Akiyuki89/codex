> [!definicao]
>
> O **Fastify 5** retirou o que a versão 4 já marcava como antigo. A maior parte das quebras aparece **na partida** do servidor, com uma mensagem clara. A versão 4 não recebe mais correções de segurança desde 30 de junho de 2025.

> [!analogia] A reforma ortográfica
>
> Quando a regra mudou, "idéia" virou "ideia". Ninguém precisou reaprender a escrever. Por um tempo, valeram **as duas formas**, com um aviso. Depois, só a nova. Quem corrigiu os textos nesse período nem sentiu. Quem deixou para o fim corrigiu tudo na véspera.

```animacao
reforma-ortografica-fastify
```

## O caminho, em ordem

1. Suba para a **última 4.x** e rode os testes.
2. Corrija cada `DeprecationWarning`. Com `node --trace-deprecation`, o aviso mostra a linha.
3. Confira se o Node é o 20 ou mais novo.
4. Suba o `fastify` e **todos** os `@fastify/*` de uma vez.
5. Rode os testes e o servidor. Os erros de partida vêm primeiro.

## Os que param a partida

Este arquivo tenta quatro hábitos da versão 4 e mostra a queixa da 5:

```ts quebras.ts
import Fastify from 'fastify'
import pino from 'pino'

async function tentar(nome: string, fazer: () => unknown) {
  try {
    await fazer()
    console.log(nome, 'passou')
  } catch (erro) {
    const { code, message } = erro as { code?: string; message: string }
    console.log(`${nome}: ${code}\n  ${message}`)
  }
}

await tentar('schema pela metade', async () => {
  const app = Fastify()
  app.get('/', { schema: { querystring: { pagina: { type: 'integer' } } as object } }, async () => 'ok')
  await app.ready()
})

await tentar('objeto no decorateRequest', () => {
  Fastify().decorateRequest('usuario', {} as never)
})

await tentar('logger pronto', () => {
  Fastify({ logger: pino() as object })
})

await tentar('async com done', async () => {
  const app = Fastify()
  app.register((async (_app: unknown, _opts: unknown, done: () => void) => done()) as never)
  await app.ready()
})
```

```bash
node quebras.ts
```

```text
schema pela metade: FST_ERR_SCH_VALIDATION_BUILD
  Failed building the validation schema for GET: /, due to error strict mode: unknown keyword: "pagina"
objeto no decorateRequest: FST_ERR_DEC_REFERENCE_TYPE
  The decorator 'usuario' of type 'object' is a reference type. Use the { getter, setter } interface instead.
logger pronto: FST_ERR_LOG_INVALID_LOGGER_CONFIG
  logger options only accepts a configuration object.
async com done: FST_ERR_PLUGIN_INVALID_ASYNC_HANDLER
  The null plugin being registered mixes async and callback styles. Async plugin should not mix async and callback style.
```

| Na 4 | Na 5 |
| --- | --- |
| `querystring: { pagina: {…} }` | `querystring: { type: 'object', properties: { pagina: {…} } }` |
| `decorateRequest('usuario', {})` | `decorateRequest('usuario', null)` e preencher num hook |
| `Fastify({ logger: meuPino })` | `Fastify({ loggerInstance: meuPino })` |
| Plugin `async` com `done` | Um ou outro |
| `listen(3000)` | `listen({ port: 3000 })` |

## Os que mudam calados

Estes não param a partida, e por isso pedem mais atenção:

| Na 4 | Na 5 |
| --- | --- |
| `reply.redirect(302, '/x')` | `reply.redirect('/x', 302)` |
| `request.hostname` trazia a porta | `hostname` sem porta, e `host` com ela |
| `request.connection` | `request.socket` |
| `reply.getResponseTime()` | `reply.elapsedTime` |
| `request.routerPath` | `request.routeOptions.url` |
| `reply.sent = true` | `reply.hijack()` |
| `;` separava parâmetros na URL | Só `&`, a não ser que você ligue `useSemicolonDelimiter` |
| `date-time` sem fuso passava | O fuso é obrigatório: `2026-12-27T09:00:00Z` |
| `DELETE` com `content-type` JSON e corpo vazio | Responde erro. Tire o cabeçalho do cliente |

O `redirect` com a ordem antiga responde 500 na hora do clique. Procure por `redirect(` no projeto todo.

## Já pensando na 6

A primeira prévia do **Fastify 6** (`6.0.0-rc.0`) saiu em 23 de dezembro de 2026. Ela não é para produção. A versão 5 já avisa do que vai sair:

- `disableRequestLogging` e `requestIdLogLabel` vão para o [`logController`](/conceitos/logs-em-producao-no-fastify);
- `ignoreTrailingSlash`, `caseSensitive` e parecidas vão para dentro de `routerOptions`;
- dois `setErrorHandler` no mesmo contexto passam a ser erro.

> [!nao] Um plugin preso na versão velha
>
> Se aparecer `FST_ERR_PLUGIN_VERSION_MISMATCH`, um plugin pede outra versão do Fastify. Atualize-o. Se ele foi abandonado, veja se há um par oficial em [@fastify](/conceitos/cheat-sheet-de-plugins-do-fastify).

> [!sim] Uma busca que rende
>
> Procure no projeto por `redirect(`, `hostname`, `.connection`, `getResponseTime` e `routerPath`. São as trocas que nenhum erro de partida denuncia. Com TypeScript, o `tsc` aponta quase todas.

> [!atencao] Não pule os avisos
>
> Um aviso de obsoleto é um erro com data marcada. Quem corrige um por semana chega à versão nova sem mutirão.
