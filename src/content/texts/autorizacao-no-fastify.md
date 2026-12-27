> [!definicao]
>
> **Autorizar** é decidir se alguém, já identificado, pode fazer aquilo. Há duas conferências. A do **papel**: atendentes não mudam preços. E a do **dono**: a cliente Ana vê as encomendas dela, e não as da Bia.

> [!analogia] O crachá do hospital
>
> Todos ali têm crachá, e a portaria sabe quem é cada um. Mas a porta da farmácia só abre para farmacêuticos. E ser médico não dá direito de ler o prontuário de **qualquer** paciente: só o de quem ele atende. Entrar no prédio, abrir a porta e ver a pasta são três perguntas diferentes.

```animacao
cracha-do-hospital-fastify
```

## O papel fica escrito na rota

Cada rota aceita um `config`, um espaço livre para os seus dados. Um hook lê e decide:

```ts plugins/autorizacao.ts
import sensible from '@fastify/sensible'
import fp from 'fastify-plugin'

export type Papel = 'publico' | 'cliente' | 'admin'

declare module 'fastify' {
  interface FastifyContextConfig {
    papel?: Papel
  }
  interface FastifyRequest {
    usuario: { id: string; papel: Papel } | null
  }
}

export default fp(async (app) => {
  await app.register(sensible)
  app.decorateRequest('usuario', null)

  app.addHook('onRoute', (rota) => {
    if (!rota.config?.papel) throw new Error(`${rota.method} ${rota.url} não diz o papel exigido`)
  })

  app.addHook('onRequest', async (request) => {
    if (request.is404) return
    const exigido = request.routeOptions.config.papel
    if (exigido === 'publico') return
    if (!request.usuario) throw app.httpErrors.unauthorized('Entre primeiro')
    if (exigido === 'admin' && request.usuario.papel !== 'admin') {
      throw app.httpErrors.forbidden('Só para administradores')
    }
  })
}, { name: 'autorizacao' })
```

O hook `onRoute` roda quando uma rota é [declarada](/conceitos/hooks-da-aplicacao-no-fastify). Se alguém esquecer o papel, o servidor **não sobe**. O esquecimento vira erro na sua máquina, e não um buraco em produção.

## O papel e o dono

Para o exemplo caber aqui, quem é a pessoa vem de um cabeçalho. Na vida real, vem da [sessão](/conceitos/cookies-e-sessoes-no-fastify) ou do [token](/conceitos/jwt-no-fastify):

```ts servidor.ts
import Fastify from 'fastify'
import autorizacao, { type Papel } from './plugins/autorizacao.ts'

const pessoas: Record<string, { id: string; papel: Papel }> = {
  ana: { id: 'ana', papel: 'cliente' },
  rita: { id: 'rita', papel: 'admin' },
}
const encomendas = [
  { id: 1, dona: 'ana', item: 'Bolo' },
  { id: 2, dona: 'bia', item: 'Torta' },
]

const app = Fastify()
app.addHook('onRequest', async (request) => {
  request.usuario = pessoas[String(request.headers['x-teste'])] ?? null // só para o exemplo
})
await app.register(autorizacao)

app.get('/produtos', { config: { papel: 'publico' } }, async () => ['Sonho'])

app.get<{ Params: { id: string } }>('/encomendas/:id', {
  config: { papel: 'cliente' },
}, async (request) => {
  const eu = request.usuario!
  const encomenda = encomendas.find((e) => e.id === Number(request.params.id))
  if (!encomenda || (encomenda.dona !== eu.id && eu.papel !== 'admin')) {
    throw app.httpErrors.notFound('Encomenda não encontrada')
  }
  return encomenda
})

app.delete('/produtos/:id', { config: { papel: 'admin' } }, async () => ({ ok: true }))

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/encomendas/1
curl -H 'x-teste: ana' http://localhost:3000/encomendas/1
curl -H 'x-teste: ana' http://localhost:3000/encomendas/2
curl -H 'x-teste: rita' http://localhost:3000/encomendas/2
curl -X DELETE -H 'x-teste: ana' http://localhost:3000/produtos/1
```

```json
{"statusCode":401,"error":"Unauthorized","message":"Entre primeiro"}
{"id":1,"dona":"ana","item":"Bolo"}
{"statusCode":404,"error":"Not Found","message":"Encomenda não encontrada"}
{"id":2,"dona":"bia","item":"Torta"}
{"statusCode":403,"error":"Forbidden","message":"Só para administradores"}
```

A Ana trocou o 1 pelo 2 no endereço, e não viu nada. Esquecer essa conferência é a **falha mais comum em APIs**, segundo a [OWASP](/conceitos/owasp-para-apis).

## 401, 403 ou 404

| Status | Quer dizer | O cliente deve |
| --- | --- | --- |
| 401 | Não sei quem você é | Fazer login |
| 403 | Sei quem é, e não pode | Desistir |
| 404 | Não há nada aqui para você | Nada |

Para dados de outra pessoa, o 404 conta menos: um 403 confirmaria que a encomenda 2 existe.

Num banco de verdade, ponha o dono **na consulta**: `WHERE id = $1 AND dona = $2`. Assim o dado alheio nem chega ao seu código.

> [!nao] O id da pessoa nunca vem do pedido
>
> Um `{ "usuarioId": 7 }` no corpo é só o que o cliente afirma. Use o que a sessão ou o token garantem.

> [!sim] Muitas regras
>
> Quando aparecem "gerente da loja A, só até as 18h", uma biblioteca como a **CASL** organiza as permissões num lugar só. Até lá, um hook e um `WHERE` resolvem.

> [!atencao] Esconder o botão não protege
>
> A tela pode sumir com o botão "Apagar" para quem não é admin. Isso é gentileza com o usuário. Quem quer atacar chama a rota direto, sem tela. A conferência que vale é a do servidor.
