> [!definicao]
>
> O **Prisma** é um ORM em que você descreve as tabelas em um arquivo de schema, e ele **gera um cliente TypeScript** sob medida para elas.

> [!analogia] A planta e a casa
>
> O `schema.prisma` é a planta. As migrations constroem a casa, e o client é a chave, que só abre as portas que existem na planta.

```fluxo
schema.prisma
Migration cria as tabelas
Client gerado e tipado
Service consulta
```

## Instalação

```bash
npm i -D prisma@7 dotenv
npm i @prisma/client@7 @prisma/adapter-pg@7
npx prisma init --datasource-provider postgresql --output ../src/generated/prisma
```

> [!atencao] Fixe a versão 7
>
> `npm i prisma`, sem versão, já traz a CLI da 8, que é outra ferramenta. A CLI e o `@prisma/client` precisam estar na mesma versão principal.

## Schema

```prisma prisma/schema.prisma
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "cjs" // só em projeto CommonJS
}

datasource db {
  provider = "postgresql"
}

model User {
  id      Int      @id @default(autoincrement())
  email   String   @unique
  name    String?
  wallet  Wallet?
  posts   Post[]
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int

  @@index([authorId, createdAt])
}

model Wallet {
  id      Int  @id @default(autoincrement())
  cents   Int  @default(0)
  user    User @relation(fields: [userId], references: [id])
  userId  Int  @unique
}
```

- **`?`:** campo opcional.
- **`@id`, `@unique`, `@default`:** regras de um campo.
- **`@@index`:** regra do model inteiro, com dois `@`.
- **`@relation`:** diz qual campo guarda a chave estrangeira.

O endereço do banco não fica no schema. Ele vem da variável `DATABASE_URL`, no `.env`.

## Client no Nest

O Prisma não tem pacote próprio para o Nest. Você cria um service que estende o client:

```ts prisma.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(config: ConfigService) {
    const connectionString = config.getOrThrow<string>('DATABASE_URL');
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    await this.$connect(); // falha na subida, não na primeira requisição
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

```ts prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

```ts posts.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.post.findMany({
      where: { published: true },
      // Traz só o necessário, inclusive da relação
      select: { id: true, title: true, author: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }
}
```

O retorno já vem com o tipo exato do `select`. Se você tentar ler `post.author.email`, o TypeScript reclama antes de rodar.

## Migrations

| Comando | Onde | O que faz |
| --- | --- | --- |
| `prisma migrate dev` | Na sua máquina | Compara o schema, gera o SQL e aplica |
| `prisma migrate deploy` | Em produção | Só aplica o que já foi gerado |
| `prisma generate` | Em ambos | Recria o client |

```bash
npx prisma migrate dev --name create-posts
npx prisma generate
```

> [!atencao] Mudou o schema? Rode o `generate`
>
> Na versão 7, o `migrate dev` não recria mais o client. Sem o `generate`, o TypeScript continua vendo a versão antiga.

> [!nao] Nunca use `migrate dev` em produção
>
> Se achar diferença no histórico, ele pede para **apagar o banco** e recomeçar.

## Transactions

### Lista — operações independentes

```ts
const [posts, total] = await this.prisma.$transaction([
  this.prisma.post.findMany({ where: { published: true }, take: 20 }),
  this.prisma.post.count({ where: { published: true } }),
]);
```

### Interativa — um passo depende do outro

```ts
async transfer(fromId: number, toId: number, cents: number) {
  await this.prisma.$transaction(async (tx) => {
    // Desconta só se houver saldo
    const debit = await tx.wallet.updateMany({
      where: { id: fromId, cents: { gte: cents } },
      data: { cents: { decrement: cents } },
    });
    if (debit.count === 0) throw new BadRequestException('Saldo insuficiente');

    await tx.wallet.update({
      where: { id: toId },
      data: { cents: { increment: cents } },
    });
  });
}
```

Se algo lançar erro, tudo é desfeito.

> [!nao] Erro comum
>
> Usar `this.prisma` dentro do callback. Essa consulta roda **fora** da transação. Use sempre o `tx`.

## Erros comuns

### 1. Não tratar o e-mail repetido

O Prisma lança um erro com `code: 'P2002'`. Converta em 409 no seu [tratamento de erros](/conceitos/tratamento-de-erros-no-nestjs).

### 2. Chamar API externa dentro da transação

A interativa tem limite de 5 segundos por padrão. E, enquanto espera, segura uma conexão.

### 3. Usar o tipo gerado como DTO

Ele só existe na compilação, então o `ValidationPipe` não valida nada. Crie uma classe.

### 4. Criar um client por requisição

Cada um abre o próprio pool. Use o `PrismaService`, que é um só.

## Prisma ou TypeORM?

| | Prisma | TypeORM |
| --- | --- | --- |
| **Modelo** | Arquivo de schema | Classes com decorators |
| **Tipos** | Exatos, até no `select` | Os da classe inteira |
| **SQL complexo** | SQL puro, com `$queryRaw` | QueryBuilder |
| **Passo extra** | Gerar o client | Nenhum |

Os dois atendem bem. Escolha um e use o mesmo no projeto inteiro.
