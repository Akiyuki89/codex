> [!definicao]
>
> O Fastify **não tem banco de dados próprio**. Você conecta o que quiser por meio de um [plugin](/conceitos/plugins-do-fastify): ele abre a conexão na partida, guarda em `app.db` para as rotas usarem e fecha na saída.

> [!analogia] A despensa
>
> A padaria tem **uma despensa**. De manhã alguém destranca, e o dia todo os padeiros entram e pegam farinha. À noite, tranca-se. Ninguém constrói uma despensa nova a cada pão. O banco é igual: abre uma vez, serve a todos e fecha no fim.

```animacao
despensa-da-padaria-fastify
```

## O plugin do banco

O Node já vem com o **SQLite**, um banco que mora num arquivo só. Não há nada para instalar:

```ts plugins/banco.ts
import { DatabaseSync } from 'node:sqlite'
import fp from 'fastify-plugin'

declare module 'fastify' {
  interface FastifyInstance {
    db: DatabaseSync
  }
}

export default fp<{ arquivo: string }>(async (app, { arquivo }) => {
  const db = new DatabaseSync(arquivo)
  db.exec(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY,
      nome TEXT NOT NULL UNIQUE,
      centavos INTEGER NOT NULL CHECK (centavos > 0)
    )
  `)

  app.decorate('db', db)
  app.addHook('onClose', async () => db.close())
}, { name: 'banco' })
```

Três passos que valem para **qualquer** banco:

1. **Abrir** dentro do plugin, na partida.
2. **Oferecer** com [decorate](/conceitos/decorators-do-fastify), e com `fp` para todos verem.
3. **Fechar** no [onClose](/conceitos/hooks-da-aplicacao-no-fastify).

## As rotas usam

```ts servidor.ts
import Fastify from 'fastify'
import banco from './plugins/banco.ts'

const app = Fastify()
app.register(banco, { arquivo: 'padaria.db' })

app.get<{ Querystring: { busca?: string } }>('/produtos', async (request) => {
  return app.db
    .prepare('SELECT id, nome, centavos FROM produtos WHERE nome LIKE ?')
    .all(`%${request.query.busca ?? ''}%`)
})

app.post<{ Body: { nome: string; centavos: number } }>('/produtos', {
  schema: {
    body: {
      type: 'object',
      required: ['nome', 'centavos'],
      properties: { nome: { type: 'string', minLength: 1 }, centavos: { type: 'integer', minimum: 1 } },
    },
  },
}, async (request, reply) => {
  const { nome, centavos } = request.body
  const produto = app.db
    .prepare('INSERT INTO produtos (nome, centavos) VALUES (?, ?) RETURNING *')
    .get(nome, centavos)
  return reply.code(201).send(produto)
})

await app.listen({ port: 3000 })
```

```bash
curl --json '{"nome":"Sonho","centavos":650}' http://localhost:3000/produtos
curl --json '{"nome":"Pão francês","centavos":90}' http://localhost:3000/produtos
curl 'http://localhost:3000/produtos?busca=son'
```

```json
{"id":1,"nome":"Sonho","centavos":650}
{"id":2,"nome":"Pão francês","centavos":90}
[{"id":1,"nome":"Sonho","centavos":650}]
```

O preço está em **centavos**, num número inteiro. Contas com casas decimais acumulam erro: em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`.

## A interrogação que protege

O `?` no SQL é um **parâmetro**. O banco recebe a frase e o valor separados, e o valor nunca vira comando:

```bash
curl "http://localhost:3000/produtos?busca='%20OR%201=1%20--"
```

```json
[]
```

O texto do atacante foi procurado como nome de produto, e nenhum se chama assim. Se o código montasse a frase com `'${busca}'`, ele teria recebido a tabela inteira. É a [injeção de SQL](/conceitos/sql-injection), e o schema da rota **não** protege dela: um texto malicioso continua sendo um texto válido.

## Qual ferramenta usar

| Jeito | Você escreve | Bom quando |
| --- | --- | --- |
| Driver (`pg`, `node:sqlite`) | SQL | Você sabe SQL e quer controle |
| *Query builder* (Drizzle, Kysely) | SQL com cara de TypeScript | Quer tipos nos resultados |
| ORM (Prisma, TypeORM) | Objetos e métodos | O time prefere não escrever SQL |

Todos entram no Fastify do mesmo jeito, com os três passos de cima. Esta trilha mostra o [PostgreSQL com o driver](/conceitos/postgresql-no-fastify) e depois o [Drizzle](/conceitos/drizzle-no-fastify).

> [!nao] O SQLite do Node espera parado
>
> O `DatabaseSync` é **síncrono**: enquanto ele procura, o servidor não atende mais ninguém. Em consultas de menos de um milissegundo não se nota. Numa lenta, todos esperam.

> [!sim] Banco de teste
>
> Com `arquivo: ':memory:'`, o SQLite vive só na memória. Cada teste começa com um banco vazio, e nada fica no disco.

> [!atencao] Quando sair do SQLite
>
> Ele aceita uma escrita por vez e mora num arquivo da máquina. Se houver mais de um servidor, ou muita gente gravando junto, é hora de um banco à parte, como o PostgreSQL. As rotas mudam pouco. A troca é no plugin.
