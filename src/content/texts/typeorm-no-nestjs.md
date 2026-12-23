> [!definicao]
>
> O **TypeORM** liga as classes do seu código às tabelas do banco. Você trabalha com objetos, e ele cuida do SQL.

Em 19 de maio de 2026, ele chegou na **1.0**, a primeira versão major. No Nest, a integração é o pacote `@nestjs/typeorm`. Três mudanças importam para qualquer código que você escrever hoje:

- O alias `Connection` foi removido. Use `DataSource`.
- Os métodos `findByIds` e `findOneById` saíram.
- Um `undefined` ou `null` perdido no `where` agora lança erro, em vez de ser ignorado em silêncio.

Os exemplos usam **PostgreSQL**. O conceito vale igual para MySQL, MariaDB e SQL Server.

## Setup — DataSource, forRoot e forFeature

```bash
npm i @nestjs/typeorm typeorm pg @nestjs/config
```

O ponto de entrada no Nest é o `TypeOrmModule`. Você registra a conexão uma vez e depois expõe os repositórios módulo a módulo.

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        // Carrega as entities declaradas em cada forFeature
        autoLoadEntities: true,
        // NUNCA true em produção: altera o schema sem aviso
        synchronize: false,
        // Pool de conexões
        extra: { max: 20, idleTimeoutMillis: 30_000 },
      }),
    }),
    UsersModule,
  ],
})
export class AppModule {}
```

```ts users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { Wallet } from './wallet.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Wallet])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

- **`forRootAsync`:** é o que você vai usar de fato, porque injeta o `ConfigService` e mantém a credencial fora do código.
- **`forFeature`:** registra os repositórios daquelas entities como providers injetáveis **só naquele módulo**. Isso casa bem com bounded contexts: cada contexto declara as entities que possui.

> [!sim] Fique no Data Mapper
>
> O TypeORM também suporta Active Record, em que a entity tem métodos como `user.save()`. Isso vaza persistência para o domínio. No Nest, com injeção de dependência, use os repositórios injetados.

## Entities

Uma entity é uma classe decorada que representa uma tabela.

```ts user.entity.ts
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { Wallet } from './wallet.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // unique já cria o índice
  @Column({ length: 255, unique: true })
  email: string;

  @Column({ name: 'display_name', length: 120, nullable: true })
  displayName?: string;

  @Column({ type: 'enum', enum: ['active', 'banned'], default: 'active' })
  status: 'active' | 'banned';

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>;

  // Aumenta a cada update
  @VersionColumn()
  version: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  // Soft delete: preenche a data em vez de apagar a linha
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt?: Date;

  @OneToMany(() => Wallet, (wallet) => wallet.user)
  wallets: Wallet[];
}
```

```ts wallet.entity.ts
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // O lado ManyToOne é o dono: a chave estrangeira fica aqui
  @ManyToOne(() => User, (user) => user.wallets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 })
  balance: string;
}
```

### Dinheiro

Use `numeric`, nunca `float`. O driver devolve o valor como **string**, para não perder precisão. Trate isso explicitamente.

### Soft delete

Com `@DeleteDateColumn`, o `softDelete(id)` preenche a data, e as consultas passam a ignorar a linha. Para incluir os apagados, use `withDeleted: true`.

---

> [!atencao] `@VersionColumn` sozinho não protege
>
> Ele conta as versões, mas o `save` não confere. Se duas pessoas leem a mesma linha e salvam, a segunda apaga a mudança da primeira, sem erro.
>
> Para travar, inclua a versão lida no `where` do `update` e confira o `affected`. Se der 0, alguém mudou antes.

### Relações

| Relação | Exemplo | Quem guarda a referência |
| --- | --- | --- |
| **`@ManyToOne` / `@OneToMany`** | Carteiras de um usuário | O lado `@ManyToOne` |
| **`@OneToOne`** | Usuário e perfil | O lado com `@JoinColumn()` |
| **`@ManyToMany`** | Usuários e papéis | Uma tabela de junção, com `@JoinTable()` |

Cuidados de produção:

- **`eager: true`:** carrega a relação em *todo* `find`. Tentador, mas gera joins e respostas gigantes rápido.
- **Relação lazy:** faz uma consulta a cada acesso. Dentro de um loop, vira [N+1](/conceitos/performance-de-consultas-no-nestjs).
- **`cascade`:** propaga o `save` para os filhos. Faz sentido em agregados bem definidos; espalhado pelo schema, vira fonte de bug.

> [!sim] Prefira o carregamento explícito
>
> Peça a relação só onde precisa, com `relations` ou com o QueryBuilder.

> [!atencao] `onDelete` e `cascade` são coisas diferentes
>
> `onDelete: 'CASCADE'` é regra da chave estrangeira, e o banco garante. `cascade: true` é do ORM, e quem executa é o TypeORM.

## Repositories

O repositório é a API de persistência da entity. Você injeta com `@InjectRepository`:

```ts users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async findActive(page: number, size: number) {
    const [data, total] = await this.users.findAndCount({
      where: { status: 'active' },
      // A coluna da ordenação precisa estar no select
      select: { id: true, email: true, displayName: true, createdAt: true },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: size,
      skip: (page - 1) * size,
    });

    return { data, total };
  }
}
```

### Leitura

Os principais são `find`, `findOne`, `findOneBy`, `findAndCount`, `count` e `exists`. O `where` aceita operadores:

```ts
await this.users.find({
  where: {
    status: In(['active', 'banned']),
    email: Like('ana%'),
    createdAt: Between(start, end),
    displayName: Not(IsNull()),
  },
});
```

> [!sim] A mudança mais importante da 1.0
>
> Antes, um `undefined` perdido no `where` virava “traz tudo”, uma fonte clássica de vazamento de dados. Agora ele estoura. É mais seguro, mas pode quebrar código antigo que dependia disso.

### Escrita

```ts
// save: INSERT ou UPDATE, conforme a chave primária já existir
const user = this.users.create({ email: 'a@b.com' }); // só instancia
await this.users.save(user);

// SQL direto, sem carregar a entity
await this.users.insert({ email: 'c@d.com' });
await this.users.update({ id }, { status: 'banned' });
await this.users.delete({ id }); // apaga a linha
await this.users.softDelete({ id }); // preenche deleted_at
await this.users.restore({ id }); // desfaz o soft delete

// ON CONFLICT no PostgreSQL
await this.users.upsert(
  { email: 'a@b.com', displayName: 'X' },
  { conflictPaths: ['email'] },
);
```

| | `save` | `insert` / `update` |
| --- | --- | --- |
| **O que faz** | Compara com o que está no banco e grava só a diferença | Vai direto ao banco |
| **`cascade`** | Sim | Não |
| **Consulta antes** | Sim, quando o objeto já tem id | Não |
| **Bom para** | Alterar um objeto e seus filhos | Escrita em volume |

### QueryBuilder

Para joins, agregações, subconsultas e locks:

```ts
const rows = await this.users
  .createQueryBuilder('u')
  .innerJoinAndSelect('u.wallets', 'w')
  .where('u.status = :status', { status: 'active' })
  .andWhere('w.balance > :min', { min: 0 })
  .orderBy('u.createdAt', 'DESC')
  .take(50)
  .getMany();
```

> [!atencao] Com join, use `take`, não `limit`
>
> O `limit` conta linhas do resultado. Um usuário com 50 carteiras ocuparia a página inteira. O `take` conta usuários.

### Repositório customizado

O padrão atual é estender `Repository` e registrar como provider:

```ts users.repository.ts
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersRepository extends Repository<User> {
  constructor(dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  findBannedWithBalance() {
    return this.createQueryBuilder('u')
      .innerJoin('u.wallets', 'w')
      .where('u.status = :status', { status: 'banned' })
      .andWhere('w.balance > 0')
      .getMany();
  }
}
```

As consultas do agregado ficam em um lugar só.

## Migrations

> [!nao] Regra de ouro — `synchronize: true` nunca em produção
>
> Ele compara as entities com o banco e aplica `ALTER` e `DROP` sozinho. Ótimo em um protótipo local, catastrófico em produção: apaga coluna e perde dados, sem revisão.

Em produção, toda mudança de schema passa por uma migration versionada. A CLI precisa de um `DataSource` próprio, separado do `forRoot` do Nest:

```ts src/data-source.ts
import 'dotenv/config';
import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
});
```

```json package.json
{
  "scripts": {
    "migration:generate": "typeorm-ts-node-commonjs migration:generate -d src/data-source.ts",
    "migration:create": "typeorm-ts-node-commonjs migration:create",
    "migration:run": "typeorm-ts-node-commonjs migration:run -d src/data-source.ts",
    "migration:revert": "typeorm-ts-node-commonjs migration:revert -d src/data-source.ts"
  }
}
```

```bash
npm i -D ts-node
npm i dotenv
npm run migration:generate -- src/migrations/AddStatusToUsers
```

| Comando | O que faz |
| --- | --- |
| `migration:generate` | Compara as entities com o banco e gera o SQL. É o que você usa quase sempre: muda a entity, gera e **revisa o arquivo**. |
| `migration:create` | Cria uma migration vazia, para escrever à mão: mover dados, criar índice sem travar a tabela. |
| `migration:run` | Aplica as pendentes. |
| `migration:revert` | Desfaz a última. |

Em um projeto ESM, troque o comando por `typeorm-ts-node-esm`. Toda migration tem um `up`, para aplicar, e um `down`, para reverter:

```ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStatusToUsers1719600000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "status" varchar NOT NULL DEFAULT 'active'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "status"`);
  }
}
```

O TypeORM registra na tabela `migrations` o que já rodou. Por isso ele sabe o que está pendente.

> [!sim] Rode como passo do deploy
>
> Uma tarefa aplica as migrations antes de a versão nova subir. É mais previsível e auditável.

> [!nao] Evite `migrationsRun: true` com várias instâncias
>
> Ele roda no boot. Com várias réplicas subindo juntas, todas tentam migrar ao mesmo tempo.

---

> [!atencao] O `generate` compara com o banco conectado
>
> Ele precisa estar acessível e com as migrations anteriores aplicadas. Senão, o comando gera de novo o que já existe.

## Transactions

Aqui mora a parte mais sutil, e é onde a maioria erra.

```animacao
transacao-no-orm
```

### 1. Callback do `transaction()` — o padrão recomendado

```ts billing.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource, MoreThanOrEqual } from 'typeorm';
import { Wallet } from './wallet.entity';

@Injectable()
export class BillingService {
  constructor(private readonly dataSource: DataSource) {}

  // amount em texto, como "10.00", para não perder centavos
  async transfer(fromId: string, toId: string, amount: string) {
    await this.dataSource.transaction(async (manager) => {
      // Desconta só se houver saldo. A conta é feita pelo banco.
      const debit = await manager.decrement(
        Wallet,
        { id: fromId, balance: MoreThanOrEqual(amount) },
        'balance',
        amount,
      );
      if (!debit.affected) throw new BadRequestException('Saldo insuficiente');

      const credit = await manager.increment(Wallet, { id: toId }, 'balance', amount);
      if (!credit.affected) throw new BadRequestException('Carteira de destino inválida');
    });
    // Commit automático no fim; rollback automático se lançar erro
  }
}
```

> [!nao] Erro nº 1 — usar o repositório injetado aqui dentro
>
> Ele roda **fora** da transação, em outra conexão. O rollback não desfaz o que ele gravou. Dentro do callback, só use o `manager` recebido.

> [!nao] Erro nº 2 — ler, calcular no código e salvar
>
> Com duas transferências ao mesmo tempo, as duas leem o mesmo saldo, e uma apaga a outra. Deixe a conta com o banco, como no exemplo, ou trave a linha.

### 2. QueryRunner — controle manual

Para quando você precisa travar a linha ou orquestrar passo a passo:

```ts
async withdraw(walletId: string, amount: string) {
  const runner = this.dataSource.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();

  try {
    const wallet = await runner.manager
      .createQueryBuilder(Wallet, 'w')
      .setLock('pessimistic_write') // SELECT ... FOR UPDATE
      .where('w.id = :id', { id: walletId })
      .getOneOrFail();

    if (Number(wallet.balance) < Number(amount)) {
      throw new BadRequestException('Saldo insuficiente');
    }

    await runner.manager.decrement(Wallet, { id: walletId }, 'balance', amount);
    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release(); // SEMPRE devolve a conexão ao pool
  }
}
```

O `FOR UPDATE` segura a linha até o commit: o segundo saque espera o primeiro terminar. Esquecer o `release()` vaza conexões e, uma hora, trava a aplicação.

### 3. O problema real — vários services na mesma transação

Passar o `manager` por toda a pilha de chamadas é feio e polui as assinaturas. A lib `typeorm-transactional` resolve com `AsyncLocalStorage`: você anota o método, e todo repositório usado abaixo dele entra na mesma transação.

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { initializeTransactionalContext, StorageDriver } from 'typeorm-transactional';
import { AppModule } from './app.module';

async function bootstrap() {
  // Antes de criar a aplicação
  initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
void bootstrap();
```

```ts orders.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import { Order } from './order.entity';
import { WalletsService } from './wallets.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    private readonly walletsService: WalletsService,
  ) {}

  @Transactional()
  async place(walletId: string, total: string) {
    const order = await this.orders.save({ walletId, total });
    await this.walletsService.debit(walletId, total); // mesma transação
    return order;
  }
}
```

A lib também precisa conhecer a conexão. Acrescente esta opção ao `forRootAsync`:

```ts
dataSourceFactory: async (options) => addTransactionalDataSource(new DataSource(options!)),
```

> [!sim] É a base do Outbox Pattern
>
> Você grava o evento na tabela `outbox` **na mesma transação** da mudança de domínio. Ou os dois persistem, ou nenhum. Sem isso, o banco grava, a publicação na fila falha, e o sistema fica inconsistente.

### Níveis de isolamento

| Nível | Quando usar |
| --- | --- |
| **`READ COMMITTED`** | É o padrão do PostgreSQL. Basta na maioria dos casos, junto com lock ou conta feita no banco. |
| **`REPEATABLE READ`** | Relatórios que leem várias vezes e precisam da mesma foto. |
| **`SERIALIZABLE`** | Regras que envolvem várias linhas e não cabem em um lock. |

> [!atencao] `SERIALIZABLE` exige nova tentativa
>
> Quando há disputa, o PostgreSQL aborta uma das transações com o erro `40001`. A sua aplicação precisa tentar de novo.

## O que mais quebra em produção

1. `synchronize: true` destrói dados. Use migrations sempre.
2. Dentro de uma transação, use o `manager`, nunca o repositório injetado.
3. Solte o `QueryRunner` no `finally`.
4. Cuidado com relação lazy dentro de loop: vira N+1.
5. Rode migrations como passo do deploy, não no boot.
6. Ao migrar para a 1.0, revise os seus `where`: `undefined` agora estoura.
