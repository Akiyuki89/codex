> [!definicao]
>
> O Nuxt não tem um banco próprio. Ele tem um **servidor**, e dali você usa o banco que quiser. Para começar sem instalar nada, o Nitro oferece o `useDatabase`, que abre um arquivo **SQLite**.

> [!analogia] O cofre atrás do balcão
>
> O hóspede não abre o cofre. Ele pede no balcão, o funcionário confere quem é, vai lá e traz **só o que foi pedido**. O balcão é a rota de API. Se a página falasse direto com o banco, a senha do cofre estaria no bolso de cada visitante.

```animacao
cofre-do-balcao-nuxtjs
```

## Ligar

```ts nuxt.config.ts
export default defineNuxtConfig({
  nitro: {
    experimental: { database: true },
  },
})
```

Sem mais nada, o banco é o arquivo `.data/db.sqlite`. O Node traz o SQLite embutido, então não há pacote para instalar.

## Criar a tabela

```ts server/utils/banco.ts
import { useDatabase } from 'nitropack/runtime'

let pronta: Promise<unknown> | undefined

export async function banco() {
  const db = useDatabase()
  pronta ??= db.sql`CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    noites INTEGER NOT NULL CHECK (noites > 0)
  )`
  await pronta
  return db
}
```

A tabela é criada na primeira vez que alguém usa. Em um projeto que cresce, isso vira *migração*: um arquivo por mudança, em ordem.

## Gravar e listar

```ts server/api/reservas.post.ts
import { defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'
import { z } from 'zod'

const nova = z.object({ nome: z.string().min(1), noites: z.number().int().positive() })

export default defineHandler(async (event) => {
  const { nome, noites } = await readValidatedBody(event, nova)
  const db = await banco()
  const { rows } = await db.sql`
    INSERT INTO reservas (nome, noites) VALUES (${nome}, ${noites}) RETURNING id, nome, noites`
  setResponseStatus(event, 201)
  return rows?.[0]
})
```

```ts server/api/reservas.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

export default defineHandler(async (event) => {
  const minimo = Number(getQuery(event).minimo ?? 1)
  const db = await banco()
  const { rows } = await db.sql`
    SELECT id, nome, noites FROM reservas WHERE noites >= ${minimo} ORDER BY id`
  return rows
})
```

```bash
curl -s -w '\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"nome":"Ana","noites":3}'
curl -s -w '\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"nome":"D'"'"'Ávila","noites":1}'
curl -s -w '\n' 'http://localhost:3000/api/reservas?minimo=2'
```

```text Resposta
{"id":1,"nome":"Ana","noites":3}
{"id":2,"nome":"D'Ávila","noites":1}
[{"id":1,"nome":"Ana","noites":3}]
```

## Por que o db.sql é seguro

O nome com apóstrofo não quebrou nada. Em `` db.sql`…${nome}…` ``, o valor viaja **separado** do comando. Quem monta o texto na mão abre a porta para a *injeção de SQL*:

```ts Nunca faça isso
await db.exec(`DELETE FROM reservas WHERE nome = '${nome}'`)
```

Se `nome` for `x' OR '1'='1`, a tabela inteira é apagada.

## Outros bancos e ORMs

| Caminho | Quando |
|---|---|
| `useDatabase` com SQLite | Protótipo, painel interno, site em um servidor só |
| `useDatabase` com o conector `postgresql` | Quer SQL direto, com outro banco |
| [Drizzle](https://orm.drizzle.team/) | SQL com tipos do TypeScript |
| [Prisma](https://www.prisma.io/docs) | Modelo próprio e muita ferramenta pronta |

Os dois últimos não dependem do Nuxt. Você cria a conexão em `server/utils/banco.ts` e usa nas rotas, como acima:

```ts Drizzle com PostgreSQL
import { drizzle } from 'drizzle-orm/node-postgres'
import { useRuntimeConfig } from 'nuxt/server'

let db: ReturnType<typeof drizzle> | undefined
export const banco = () => db ??= drizzle(useRuntimeConfig().databaseUrl)
```

O `??=` abre a conexão **uma vez** e reaproveita. Abrir uma por pedido esgota o banco em minutos.

> [!nao] O useDatabase é experimental
>
> O formato pode mudar entre versões. Os dados não: são SQLite comum.

> [!nao] SQLite em funções na nuvem
>
> Ali o disco é apagado a cada execução. Use um banco com endereço próprio.

> [!atencao] O endereço do banco é segredo
>
> Guarde em [runtimeConfig](/conceitos/runtime-config), fora da parte `public`.
