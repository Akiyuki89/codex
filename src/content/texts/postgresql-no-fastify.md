> [!definicao]
>
> O **@fastify/postgres** liga o Fastify ao PostgreSQL usando o pacote `pg`. Ele cria um **pool**: um grupo de conexões abertas que as rotas pegam emprestado e devolvem.

> [!analogia] Os carrinhos do mercado
>
> Na porta há vinte carrinhos. Você pega um, faz a compra e **devolve**. Se todos estão em uso, espera um voltar. Se cada cliente levasse o seu para casa, em uma hora o mercado parava, mesmo com as prateleiras cheias. Conexões são carrinhos: poucas, reusadas e sempre devolvidas.

```animacao
carrinhos-do-mercado-fastify
```

## Conectar

É preciso um PostgreSQL [no ar](/conceitos/instalar-o-postgresql). O endereço vem do ambiente, e não do código:

```bash
npm install @fastify/postgres pg
npm install -D @types/pg
```

```ini .env
DATABASE_URL=postgres://ana:troque-esta-senha@localhost:5432/padaria
```

```ts servidor.ts
import postgres from '@fastify/postgres'
import Fastify from 'fastify'

const app = Fastify()

app.register(postgres, {
  connectionString: process.env.DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 3000,
})

type Produto = { id: number; nome: string; centavos: number }

app.get<{ Params: { id: number } }>('/produtos/:id', {
  schema: { params: { type: 'object', properties: { id: { type: 'integer' } } } },
}, async (request, reply) => {
  const { rows } = await app.pg.query<Produto>(
    'SELECT id, nome, centavos FROM produtos WHERE id = $1',
    [request.params.id],
  )
  return rows[0] ?? reply.code(404).send({ erro: 'Produto não encontrado' })
})

//@POST
await app.listen({ port: 3000 })
```

No PostgreSQL, os [parâmetros](/conceitos/sql-injection) são `$1`, `$2`, e não `?`. O `<Produto>` conta ao TypeScript o formato da linha. Ele **confia** em você: quem confere os dados é o banco.

## Criar a tabela

Uma vez, com um arquivo à parte:

```ts preparar.ts
import { Client } from 'pg'

const banco = new Client({ connectionString: process.env.DATABASE_URL })
await banco.connect()
await banco.query(`
  CREATE TABLE produtos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome text NOT NULL UNIQUE,
    centavos integer NOT NULL CHECK (centavos > 0)
  )
`)
await banco.query('INSERT INTO produtos (nome, centavos) VALUES ($1, $2)', ['Sonho', 650])
await banco.end()
```

```bash
node --env-file=.env preparar.ts
node --env-file=.env servidor.ts
```

```bash
curl http://localhost:3000/produtos/1
curl http://localhost:3000/produtos/99
```

```json
{"id":1,"nome":"Sonho","centavos":650}
{"erro":"Produto não encontrado"}
```

## O erro do banco vira resposta

Dois produtos com o mesmo nome: a coluna é `UNIQUE`, e o banco recusa. Sem cuidado, isso sai como 500, com nomes internos à mostra. O erro traz um **código**, e é por ele que se decide:

```ts servidor.ts
app.post<{ Body: { nome: string; centavos: number } }>('/produtos', async (request, reply) => {
  const { nome, centavos } = request.body
  try {
    const { rows } = await app.pg.query<Produto>(
      'INSERT INTO produtos (nome, centavos) VALUES ($1, $2) RETURNING *', [nome, centavos],
    )
    return reply.code(201).send(rows[0])
  } catch (erro) {
    if ((erro as { code?: string }).code === '23505') {
      return reply.code(409).send({ erro: 'Já existe um produto com esse nome' })
    }
    throw erro
  }
})
```

```bash
curl --json '{"nome":"Sonho","centavos":700}' http://localhost:3000/produtos
```

```json
{"erro":"Já existe um produto com esse nome"}
```

Consultar antes "já existe?" não resolve: dois pedidos podem perguntar juntos, ouvir "não" e gravar os dois. Quem garante é o `UNIQUE`.

| Código | O que houve | Status comum |
| --- | --- | --- |
| `23505` | Valor repetido em coluna única | 409 |
| `23503` | Aponta para algo que não existe | 409 ou 422 |
| `23502` | Faltou um campo obrigatório | 400 |
| `23514` | Quebrou um `CHECK` | 400 |

## Quando o carrinho não volta

O `app.pg.query` devolve a conexão sozinho. Com o `connect`, a conexão fica com você. Aqui o pool tem só duas, e ninguém devolve:

```ts vazamento.ts
import postgres from '@fastify/postgres'
import Fastify from 'fastify'

const app = Fastify()
await app.register(postgres, {
  connectionString: process.env.DATABASE_URL, max: 2, connectionTimeoutMillis: 500,
})

const presas = [await app.pg.connect(), await app.pg.connect()]
try {
  await app.pg.query('SELECT 1')
} catch (erro) {
  console.log((erro as Error).message)
}
for (const conexao of presas) conexao.release()
await app.close()
```

```bash
node --env-file=.env vazamento.ts
```

```text
timeout exceeded when trying to connect
```

Sem o `connectionTimeoutMillis`, a espera **não teria fim**, e o servidor pareceria travado sem erro nenhum. Se precisar do `connect`, ponha o `release()` num `finally`.

> [!sim] Quantas conexões
>
> Comece com 10 por processo e meça. Quatro processos com 10 são 40 no banco, e ele tem um máximo. O [tamanho do pool](/conceitos/tamanho-do-pool) quase sempre é menor do que se imagina.

> [!atencao] Como este exemplo foi testado
>
> As saídas desta página vieram do PGlite, que é o próprio PostgreSQL compilado para rodar dentro do Node. Ele fala com o `pg` pela mesma porta de rede. Num servidor PostgreSQL comum, o código é o mesmo, e só o endereço muda.
