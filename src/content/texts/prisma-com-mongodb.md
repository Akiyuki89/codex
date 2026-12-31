> [!definicao]
>
> O **Prisma** é um ORM para TypeScript: você descreve os dados em um arquivo, o **contrato**, e ele gera um cliente com os tipos prontos.

> [!analogia] Planta da casa
>
> Com a planta aprovada, o pedreiro, o eletricista e o encanador trabalham **sobre o mesmo desenho**. Mudou uma parede? Muda a planta, e todos recebem a nova. Só que esta edição da planta ainda leva o carimbo "**versão de testes**".

```animacao
planta-da-casa-mongodb
```

## Qual versão

| Versão | MongoDB |
| --- | --- |
| 6 | Funciona |
| 7 | **Não** funciona |
| 8 | Funciona, em **acesso antecipado** (dezembro de 2026) |

"Acesso antecipado" quer dizer que a forma de usar ainda pode mudar. Teste bem antes de colocar em um sistema importante. É preciso o MongoDB 8.0 ou mais novo.

## O contrato

```prisma contract.prisma
// use prisma-8

type Endereco {
  cidade String
  rua    String?
}

model Cliente {
  id       ObjectId  @id @map("_id")
  nome     String
  email    String    @unique
  pontos   Int
  tags     String[]
  endereco Endereco?
  pedidos  Pedido[]
  @@map("clientes")
}

model Pedido {
  id        ObjectId @id @map("_id")
  total     Int
  cliente   Cliente  @relation(fields: [clienteId], references: [id])
  clienteId ObjectId
  @@index([clienteId])
  @@map("pedidos")
}
```

`type` é uma ficha de dentro. `model` é uma coleção. `@map("_id")` liga o `id` do código ao `_id` do banco.

```ts prisma.config.ts
import { definePrismaConfig } from "prisma/config";
import { defineConfig } from "@prisma/orm-mongo/config";

export default definePrismaConfig({
  orm: defineConfig({
    contract: "./contract.prisma",
    db: { connection: process.env.DATABASE_URL! },
  }),
});
```

## Gerar e preparar o banco

```bash
npx prisma contract emit
npx prisma db init
```

```text saída
✔ Applied 4 operation(s) across 1 contract space
├─ Create collection clientes
├─ Create collection pedidos
├─ Create index email_1 on clientes (email:1)
├─ Create index clienteId_1 on pedidos (clienteId:1)
```

Ele criou as coleções, os índices e também uma [validação](/conceitos/validacao-com-json-schema-no-mongodb) no banco, a partir do contrato.

## Usar

```ts usa.ts
import "temporal-polyfill/global";
import mongo from "@prisma/orm-mongo/runtime";
import { contractFromJson } from "@prisma/orm-mongo/static";
import type { Contract } from "./contract.d.ts";
import contrato from "./contract.json" with { type: "json" };

const db = mongo({ contract: contractFromJson<Contract>(contrato), url: process.env.DATABASE_URL! });

const ana = await db.orm.clientes.create({
  nome: "Ana", email: "ana@exemplo.com", pontos: 10, tags: ["vip"],
  endereco: { cidade: "Santos", rua: null },
});
await db.orm.pedidos.create({ total: 65, clienteId: ana.id });

await db.orm.clientes.where({ email: "ana@exemplo.com" }).updateAll((c) => [c.pontos.inc(5)]);

const lida = await db.orm.clientes
  .where({ email: "ana@exemplo.com" })
  .select("nome", "pontos", "endereco")
  .include("pedidos")
  .first();
console.log(lida?.nome, lida?.pontos, lida?.endereco, lida?.pedidos.map((p) => p.total));
await db.close();
```

```bash
npx tsx usa.ts
```

```text saída
Ana 15 { cidade: 'Santos', rua: null } [ 65 ]
```

O editor completa os nomes dos campos e recusa um que não existe.

## O que ainda falta

- **Transações e change streams** não têm um comando próprio. Dá para entregar ao Prisma um `MongoClient` seu e usar o driver nessas partes.
- Agregações mais complexas usam `db.query`, um construtor à parte.

> [!nao] Seguir um tutorial antigo
>
> `prisma generate`, `new PrismaClient()` e `provider = "mongodb"` são da versão 6. Na 8, nada disso existe. Confira a versão do texto antes de copiar.

> [!atencao] Vale começar um projeto com ele?
>
> Se você já usa Prisma com outros bancos e gosta, acompanhe. Para produção hoje, o [driver com tipos](/conceitos/mongodb-com-typescript) e o [Mongoose](/conceitos/mongoose-esquema-e-modelo) são escolhas mais assentadas.
