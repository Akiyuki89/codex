> [!definicao]
>
> Esses cinco projetos resolvem o mesmo problema, **responder pedidos HTTP em JavaScript**, com doses diferentes de decisão pronta. Escolher é decidir **quanto você quer que venha montado**.

> [!analogia] O veículo da viagem
>
> A **bicicleta dobrável** vai em qualquer porta-malas. A **bicicleta comum** todo mundo sabe pedalar. O **carro** já tem cinto, painel e freio de fábrica. O **ônibus fretado** leva um grupo grande por uma rota combinada. O **motorhome** tem até cozinha. Nenhum é “o melhor”: depende de quem vai, para onde e com quanta bagagem.

```animacao
veiculo-da-viagem-fastify
```

## Lado a lado

| | Já vem com | Você decide | Veículo |
| --- | --- | --- | --- |
| [Express](/tecnologias/express) | Rotas e *middlewares* | Validação, logs, organização, testes | Bicicleta comum |
| **Fastify** | Rotas, validação, logs, plugins isolados, testes | Banco, login, desenho das pastas | Carro |
| Hono | Rotas e padrões da web, em pacote bem pequeno | Quase todo o resto | Bicicleta dobrável |
| [NestJS](/tecnologias/nestjs) | Arquitetura com módulos, classes e injeção de dependência | Banco e detalhes | Ônibus fretado |
| [AdonisJS](/tecnologias/adonisjs) | Banco, login, validação, telas, linha de comando | Pouca coisa | Motorhome |

## A mesma rota em três deles

A tarefa: responder `GET /produtos/7`, recusando o que não for número. No Express, a conferência é sua:

```ts com-express.ts
import express from 'express'

const app = express()

app.get('/produtos/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) {
    res.status(400).json({ erro: 'id precisa ser um número' })
    return
  }
  res.json({ id })
})

app.listen(3000)
```

No Hono, também:

```ts com-hono.ts
import { Hono } from 'hono'
import { serve } from '@hono/node-server'

const app = new Hono()

app.get('/produtos/:id', (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ erro: 'id precisa ser um número' }, 400)
  return c.json({ id })
})

serve({ fetch: app.fetch, port: 3000 })
```

No Fastify, você descreve, e ele confere e converte:

```ts com-fastify.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/produtos/:id', {
  schema: {
    params: {
      type: 'object',
      properties: { id: { type: 'integer' } },
    },
  },
}, async (request) => request.params)

await app.listen({ port: 3000 })
```

Os três respondem `{"id":7}`. Para `/produtos/pao`, o Fastify diz sem ajuda:

```bash
curl http://localhost:3000/produtos/pao
```

```json
{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"params/id must be integer"}
```

Com uma rota, tanto faz. Com oitenta rotas, a conferência feita à mão começa a falhar em algum canto.

## Como decidir

```ramos
O que pesa mais no seu projeto?
Aprender o básico ou manter um sistema antigo: Express
Uma API com dados bem conferidos: Fastify
Um time grande que quer regras de organização: NestJS
Um site completo, com telas e login, rápido de montar: AdonisJS
Rodar em Workers, Deno, Bun e Node: Hono
```

## E a velocidade?

O Fastify publica medições próprias em que aparece entre os primeiros. Elas medem uma resposta mínima, sem banco e sem regra de negócio. Serve para saber que o framework **não vai ser o gargalo**. Não serve para prever a velocidade do seu sistema: uma consulta mal feita custa muito mais do que qualquer diferença entre eles.

> [!sim] Bons motivos para o Fastify
>
> Você quer schema como contrato, documentação gerada a partir dele, plugins que não se atropelam e testes que não abrem porta.

> [!nao] Motivos fracos
>
> “Tem o número maior no gráfico” e “é mais moderno”. Trocar de framework custa tempo, e o time precisa ganhar algo com isso.

> [!atencao] Não é um casamento
>
> Quem usa NestJS pode trocar o motor para o Fastify [com poucas linhas](/conceitos/fastify-no-nestjs). E quem vem do Express pode [migrar aos poucos](/conceitos/migrar-do-express-para-fastify), rota por rota.
