> [!definicao]
>
> Quando uma rota valida, decide, consulta o banco e monta a resposta, fica difícil mexer nela sem quebrar algo. A saída comum é dividir em três **camadas**: a **rota** conversa com o cliente, o **serviço** toma as decisões e o **repositório** fala com o banco.

> [!analogia] O restaurante
>
> O **garçom** anota o pedido e traz o prato, mas não cozinha. O **cozinheiro** sabe a receita e não atende mesa. O **estoquista** busca o ingrediente e não opina no tempero. Trocou o fornecedor, só o estoquista precisa saber. Abriu entrega por aplicativo, muda o garçom, e a cozinha segue igual.

```animacao
restaurante-em-camadas-fastify
```

## As três peças

```arvore
src/
  servidor.ts
  plugins/
    banco.ts
  encomendas/
    repositorio.ts  # SQL
    servico.ts      # regras
    index.ts        # liga tudo e declara as rotas
```

A pasta é por **assunto**, e não por tipo de arquivo. Para mexer em encomendas, você abre uma pasta só.

O repositório só sabe guardar e buscar:

```ts encomendas/repositorio.ts
import type { DatabaseSync } from 'node:sqlite'

export type Encomenda = { id: number; cliente: string; quantidade: number }

export type Repositorio = {
  totalDoDia(): number
  salvar(cliente: string, quantidade: number): Encomenda
}

export function criarRepositorio(db: DatabaseSync): Repositorio {
  return {
    totalDoDia: () =>
      Number(db.prepare('SELECT coalesce(sum(quantidade), 0) AS total FROM encomendas').get()?.total),
    salvar: (cliente, quantidade) =>
      db.prepare('INSERT INTO encomendas (cliente, quantidade) VALUES (?, ?) RETURNING *')
        .get(cliente, quantidade) as Encomenda,
  }
}
```

O serviço guarda a regra da padaria: o forno dá conta de cem unidades por dia.

```ts encomendas/servico.ts
import createError from '@fastify/error'
import type { Repositorio } from './repositorio.ts'

export const FornoCheio = createError<[number]>('FORNO_CHEIO', 'Hoje só cabem mais %d unidades', 409)

const LIMITE = 100

export function criarServico(repositorio: Repositorio) {
  return {
    encomendar(cliente: string, quantidade: number) {
      const livres = LIMITE - repositorio.totalDoDia()
      if (quantidade > livres) throw new FornoCheio(livres)
      return repositorio.salvar(cliente, quantidade)
    },
  }
}
```

Não há `request`, `reply` nem SQL. A regra se lê em três linhas. O `index.ts` liga as peças e cuida do HTTP:

```ts encomendas/index.ts
import type { FastifyPluginAsync } from 'fastify'
import { criarRepositorio } from './repositorio.ts'
import { criarServico } from './servico.ts'

const encomendas: FastifyPluginAsync = async (app) => {
  const servico = criarServico(criarRepositorio(app.db))

  app.post<{ Body: { cliente: string; quantidade: number } }>('/', {
    schema: {
      body: {
        type: 'object',
        required: ['cliente', 'quantidade'],
        properties: {
          cliente: { type: 'string', minLength: 1 },
          quantidade: { type: 'integer', minimum: 1 },
        },
      },
    },
  }, async (request, reply) => {
    const { cliente, quantidade } = request.body
    return reply.code(201).send(servico.encomendar(cliente, quantidade))
  })
}

export default encomendas
```

```ts servidor.ts
import Fastify from 'fastify'
import encomendas from './encomendas/index.ts'
import banco from './plugins/banco.ts'

const app = Fastify()
app.register(banco)
app.register(encomendas, { prefix: '/encomendas' })
await app.listen({ port: 3000 })
```

```bash
curl --json '{"cliente":"Ana","quantidade":95}' http://localhost:3000/encomendas
curl --json '{"cliente":"Bia","quantidade":10}' http://localhost:3000/encomendas
```

```json
{"id":1,"cliente":"Ana","quantidade":95}
{"statusCode":409,"code":"FORNO_CHEIO","error":"Conflict","message":"Hoje só cabem mais 5 unidades"}
```

O [plugin do banco](/conceitos/banco-de-dados-no-fastify) é o de sempre.

## Quem pode conhecer quem

| Camada | Conhece | Não conhece |
| --- | --- | --- |
| Rota | Serviço, `request`, `reply` | SQL |
| Serviço | Repositório, regras | HTTP, SQL |
| Repositório | Banco | HTTP, regras |

O serviço recebe o repositório **de fora**, como parâmetro. É a [injeção de dependência](/conceitos/injecao-de-dependencia), sem biblioteca nenhuma. O ganho aparece no teste, que entrega um repositório de mentira:

```ts regra.ts
import { criarServico } from './encomendas/servico.ts'

const servico = criarServico({
  totalDoDia: () => 98,
  salvar: (cliente, quantidade) => ({ id: 1, cliente, quantidade }),
})

try {
  servico.encomendar('Ana', 3)
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node regra.ts
```

```text
Hoje só cabem mais 2 unidades
```

Nem servidor, nem banco, e a regra foi conferida.

Com o SQLite do Node, nada acontece entre somar o dia e gravar. Num banco assíncrono, cabe outro pedido no meio: aí a conferência e a gravação vão juntas para uma [transação com trava](/conceitos/locks-no-postgresql).

> [!sim] Outros plugins precisam do serviço?
>
> Se só esta pasta usa o serviço, deixe-o numa constante, como aqui. Se outras rotas precisam, ofereça com `app.decorate` num plugin com `fp`.

> [!atencao] Só quando doer
>
> Uma rota que lê uma tabela e devolve não precisa de três arquivos. Comece com tudo na rota. Separe quando a mesma regra aparecer em dois lugares, ou quando testar der trabalho demais.
