> [!definicao]
>
> No App Router, o componente de servidor fala **direto** com o banco. Você cria um arquivo com a conexão, um com as consultas, e o componente chama a consulta.

> [!analogia] As linhas de telefone do escritório
>
> A empresa tem **vinte linhas**. Quem precisa ligar pega uma, fala e **devolve**. Se cada funcionário mandasse instalar uma linha nova a cada ligação, a central pararia no primeiro dia. Conexão com banco é igual: poucas, compartilhadas e devolvidas.

```animacao
linhas-de-telefone-nextjs
```

## Três arquivos

```arvore
lib/
├── banco.ts     # a conexão, uma só
└── pratos.ts    # as consultas
app/
└── page.tsx     # quem mostra
```

O exemplo usa o SQLite que já vem no Node.js, para rodar sem instalar nada:

```ts lib/banco.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

const guardado = globalThis as unknown as { banco?: DatabaseSync };

export const banco = guardado.banco ?? new DatabaseSync("restaurante.db");

if (process.env.NODE_ENV !== "production") guardado.banco = banco;
```

```ts lib/pratos.ts
import "server-only";
import { io } from "next/cache";
import { banco } from "./banco";

export type Prato = { id: number; nome: string; preco: number };

export async function pratosAte(precoMaximo: number) {
  await io(); // consulta síncrona: diga que é para fazer a cada visita
  return banco
    .prepare("SELECT id, nome, preco FROM pratos WHERE preco <= ? ORDER BY preco")
    .all(precoMaximo) as Prato[];
}
```

```tsx app/page.tsx
import { Suspense } from "react";
import { pratosAte } from "@/lib/pratos";

async function Baratos() {
  const pratos = await pratosAte(50);
  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>{`${prato.nome}: R$ ${prato.preco}`}</li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Consultando…</p>}>
      <Baratos />
    </Suspense>
  );
}
```

```text
Tapioca: R$ 18
Feijoada: R$ 48
```

## Por que o globalThis?

No `next dev`, cada salvamento **recarrega** os arquivos. Sem esse cuidado, `new DatabaseSync()` rodaria de novo e deixaria a conexão velha aberta. Depois de uma tarde de trabalho, o PostgreSQL responde “too many clients”. `globalThis` sobrevive à recarga, e a conexão é reaproveitada.

## Com Prisma ou Drizzle

A ideia é a mesma, e só muda o arquivo da conexão:

```ts lib/prisma.ts
import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const guardado = globalThis as unknown as { prisma?: PrismaClient };

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = guardado.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") guardado.prisma = prisma;
```

Com essas bibliotecas a consulta é assíncrona. O `await` já diz ao Next.js que é uma espera, e `io()` não é necessário.

## A regra que não pode falhar

Nunca cole texto da pessoa dentro do SQL:

```ts
banco.prepare(`SELECT * FROM pratos WHERE nome = '${nome}'`); // perigo
banco.prepare("SELECT * FROM pratos WHERE nome = ?").all(nome); // certo
```

Na primeira linha, quem escrever `' OR 1=1 --` no campo de busca recebe a tabela inteira. Isso se chama [injeção de SQL](/conceitos/sql-injection).

## Onde deixar as consultas

| Tamanho do projeto | Sugestão |
| --- | --- |
| Pequeno | Um arquivo `lib/pratos.ts` por assunto |
| Com login e permissões | Uma [camada de acesso a dados](/conceitos/data-access-layer) que confere quem pede |

## Erro comum: abrir conexão demais no ar

Em hospedagens que criam **muitas cópias** pequenas do seu servidor, cada cópia abre as suas conexões. Vinte cópias com dez conexões são duzentas. Use o [pool](/conceitos/pool-de-conexoes-no-postgresql) do provedor, que fica na frente do banco e as divide.

> [!atencao] Peça só as colunas que usa
>
> `SELECT *` traz `senha_hash` junto, e um descuido manda tudo ao navegador como [prop](/conceitos/props-serializaveis). Liste as colunas. O banco trabalha menos e você dorme melhor.
