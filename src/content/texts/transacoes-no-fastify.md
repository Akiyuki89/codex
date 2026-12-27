> [!definicao]
>
> Uma **transação** é um grupo de comandos que o banco trata como um só: **ou todos valem, ou nenhum**. No Fastify, quem cuida disso é o `app.pg.transact`, do plugin `@fastify/postgres`.

> [!analogia] A troca de figurinhas
>
> Duas crianças trocam figurinhas. Cada uma segura a sua com firmeza até ver a outra na mão. Aí as duas **soltam juntas**. Se uma desiste no meio, cada figurinha volta para o seu dono. O que não pode acontecer é uma ficar com as duas.

```animacao
troca-de-figurinhas-fastify
```

## Dois passos que andam juntos

Uma encomenda mexe em dois lugares: **baixa o estoque** e **grava o pedido**. Se o servidor cair entre um e outro, somem sonhos sem encomenda nenhuma.

```sql
CREATE TABLE produtos (
  id integer PRIMARY KEY, nome text NOT NULL,
  estoque integer NOT NULL CHECK (estoque >= 0)
);
CREATE TABLE encomendas (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produto_id integer NOT NULL REFERENCES produtos,
  quantidade integer NOT NULL,
  cliente text NOT NULL CHECK (cliente <> '')
);
INSERT INTO produtos VALUES (1, 'Sonho', 5);
```

```ts servidor.ts
import postgres from '@fastify/postgres'
import Fastify from 'fastify'

const app = Fastify()
app.register(postgres, { connectionString: process.env.DATABASE_URL })

type Encomenda = { produto: number; quantidade: number; cliente: string }

app.post<{ Body: Encomenda }>('/encomendas', {
  schema: {
    body: {
      type: 'object',
      required: ['produto', 'quantidade', 'cliente'],
      properties: {
        produto: { type: 'integer' },
        quantidade: { type: 'integer', minimum: 1 },
        cliente: { type: 'string' },
      },
    },
  },
}, async (request, reply) => {
  const { produto, quantidade, cliente } = request.body

  const encomenda = await app.pg.transact(async (banco) => {
    const baixa = await banco.query(
      'UPDATE produtos SET estoque = estoque - $2 WHERE id = $1 AND estoque >= $2',
      [produto, quantidade],
    )
    if (baixa.rowCount === 0) {
      throw Object.assign(new Error('Sem estoque para esse pedido'), { statusCode: 409 })
    }
    const { rows } = await banco.query(
      'INSERT INTO encomendas (produto_id, quantidade, cliente) VALUES ($1, $2, $3) RETURNING id',
      [produto, quantidade, cliente],
    )
    return rows[0]
  })

  return reply.code(201).send(encomenda)
})

app.get('/estoque', async () => (await app.pg.query('SELECT nome, estoque FROM produtos')).rows)

await app.listen({ port: 3000 })
```

```bash
curl --json '{"produto":1,"quantidade":2,"cliente":"Ana"}' http://localhost:3000/encomendas
curl http://localhost:3000/estoque
curl --json '{"produto":1,"quantidade":9,"cliente":"Bia"}' http://localhost:3000/encomendas
```

```json
{"id":1}
[{"nome":"Sonho","estoque":3}]
{"statusCode":409,"error":"Conflict","message":"Sem estoque para esse pedido"}
```

O estoque foi de 5 para 3. O pedido de nove não passou no `WHERE`, nenhuma linha mudou, e o `throw` encerrou a transação.

## O segundo passo falha

A tabela recusa cliente em branco, e o schema da rota deixou passar. A baixa do estoque **já tinha sido feita** quando o `INSERT` falhou:

```bash
curl -o /dev/null -w '%{http_code}' --json '{"produto":1,"quantidade":1,"cliente":""}' http://localhost:3000/encomendas
curl http://localhost:3000/estoque
```

```text
500
[{"nome":"Sonho","estoque":3}]
```

O estoque continua em 3. O banco desfez a baixa sozinho. O status 500 mostra que falta um `minLength: 1` no schema, mas os dados não se estragaram.

## O que o transact faz

| Passo | Comando no banco |
| --- | --- |
| Pega uma conexão do pool | |
| Abre | `BEGIN` |
| Roda a sua função | os seus comandos |
| Terminou bem | `COMMIT` |
| Lançou erro | `ROLLBACK`, e o erro sobe para a rota |
| Devolve a conexão | |

> [!nao] Use o cliente que chegou
>
> Dentro da função, use `banco.query`. Um `app.pg.query` ali vai por **outra conexão**, fora da transação, e o que ele gravar não se desfaz.

## Duas pessoas, um sonho

Muita gente escreve assim: consulta o estoque, compara no JavaScript, depois atualiza. Entre a consulta e a gravação, outro pedido passa na frente, e os dois vendem a mesma unidade. O exemplo junta tudo num comando, `WHERE … AND estoque >= $2`, e o banco atende **um de cada vez** naquela linha:

```bash
for i in 1 2 3 4 5; do
  curl -o /dev/null -w '%{http_code}' --json '{"produto":1,"quantidade":1,"cliente":"Fila"}' http://localhost:3000/encomendas &
done; wait
curl http://localhost:3000/estoque
```

```text
201
201
201
409
409
[{"nome":"Sonho","estoque":0}]
```

Cinco pedidos ao mesmo tempo para três sonhos: três conseguiram, dois ouviram não. A ordem das respostas varia. A conta, não. Este teste rodou no PGlite, que já atende uma transação por vez. Num PostgreSQL comum, quem forma a fila é a [trava da linha](/conceitos/locks-no-postgresql).

> [!sim] Atalho na rota
>
> Com `{ pg: { transact: true } }` nas opções da rota, a transação cobre a rota inteira, e você consulta com `request.pg.query`. Ela desfaz quando a rota **lança** erro. Se você capturar o erro e responder normalmente, ela confirma.

> [!atencao] Transação curta
>
> Enquanto dura, ela segura uma conexão e trava as linhas que mudou. Não chame outro serviço, não envie e-mail e não espere o cartão ser aprovado lá dentro. Faça isso antes ou depois.
