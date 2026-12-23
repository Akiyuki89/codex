> [!definicao]
>
> **Teste de integração** verifica se o seu código funciona **com a tecnologia de verdade**: o banco, o Redis, a fila. Ele responde o que nenhum mock sabe: “o Postgres aceita isto?”.

> [!analogia] A chave e a fechadura
>
> A chave está perfeita no desenho. Você só sabe se ela abre a porta quando a coloca na fechadura.

## Por que não um banco de mentira

```animacao
mock-nao-tem-constraint
```

Um repositório em memória não tem `UNIQUE`, transação, trava nem fuso horário. O SQLite tem, mas **diferentes**. Se o comportamento do banco importa para a regra, teste com o mesmo banco da produção, na mesma versão.

## Testcontainers

Ele sobe um container de verdade para o teste e o apaga no fim. Funciona igual na sua máquina e no CI. Só precisa do Docker.

```bash
npm i -D @testcontainers/postgresql testcontainers
```

```ts stock.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Column, Entity, PrimaryColumn, Repository } from 'typeorm';

@Entity('stock')
export class Stock {
  @PrimaryColumn()
  productId: string;

  @Column()
  available: number;
}

@Injectable()
export class StockRepository {
  constructor(@InjectRepository(Stock) private readonly stock: Repository<Stock>) {}

  // Verifica e desconta em um só comando. Dois ao mesmo tempo não passam juntos
  async reserve(productId: string, quantity: number): Promise<boolean> {
    const result = await this.stock
      .createQueryBuilder()
      .update()
      .set({ available: () => 'available - :quantity' })
      .where('productId = :productId AND available >= :quantity')
      .setParameters({ productId, quantity })
      .execute();

    return result.affected === 1;
  }
}
```

```ts stock.repository.spec.ts
import { Test, type TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Stock, StockRepository } from './stock.repository';

describe('StockRepository', () => {
  let container: StartedPostgreSqlContainer;
  let moduleRef: TestingModule;
  let repository: StockRepository;
  let dataSource: DataSource;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          url: container.getConnectionUri(),
          entities: [Stock],
          synchronize: true, // no projeto real: migrationsRun, para testá-las também
        }),
        TypeOrmModule.forFeature([Stock]),
      ],
      providers: [StockRepository],
    }).compile();

    repository = moduleRef.get(StockRepository);
    dataSource = moduleRef.get(DataSource);
  }, 60_000); // a primeira vez baixa a imagem

  afterAll(async () => {
    await moduleRef?.close();
    await container?.stop();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE stock');
    await dataSource.getRepository(Stock).insert({ productId: 'p1', available: 3 });
  });

  it('não vende mais do que existe, mesmo com dez ao mesmo tempo', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => repository.reserve('p1', 1)),
    );

    expect(results.filter(Boolean)).toHaveLength(3);
    const { available } = await dataSource.getRepository(Stock).findOneByOrFail({
      productId: 'p1',
    });
    expect(available).toBe(0);
  });
});
```

Esse teste é impossível com mock. É o banco que garante a regra, então é ele que precisa estar lá.

## Pegando um N+1

Conte as consultas. Se o número **cresce com a quantidade de itens**, há um [N+1](/conceitos/performance-de-consultas-no-nestjs):

```ts count-queries.ts
import type { DataSource } from 'typeorm';

export async function countQueries(
  dataSource: DataSource,
  run: () => Promise<unknown>,
) {
  const original = dataSource.logger;
  let count = 0;
  const silent = () => undefined;

  dataSource.logger = {
    logQuery: () => count++,
    logQueryError: silent,
    logQuerySlow: silent,
    logSchemaBuild: silent,
    logMigration: silent,
    log: silent,
  };
  try {
    await run();
    return count;
  } finally {
    dataSource.logger = original;
  }
}
```

```ts orders-list.spec.ts
// Dentro de um describe com o banco já montado
it('faz o mesmo número de consultas com 2 ou com 20 pedidos', async () => {
  await seedOrders(2);
  const few = await countQueries(dataSource, () => service.list());

  await seedOrders(18);
  const many = await countQueries(dataSource, () => service.list());

  expect(many).toBe(few);
});
```

## Rápido o bastante

- **Um container por suíte:** subir um a cada teste custa segundos.
- **`TRUNCATE` entre os testes:** muito mais rápido que recriar o banco.
- **Uma transação com rollback:** ainda mais rápida, mas não serve quando o próprio código abre transações.
- **Um schema por arquivo:** necessário se eles rodam em paralelo.

## Erros comuns

### 1. Banco compartilhado pelo time

Dois rodam juntos, e um apaga os dados do outro. Cada execução tem o seu.

### 2. Testar o ORM

“Salvei e consegui ler” testa o TypeORM. Teste a **sua** consulta, a sua trava, a sua constraint.

### 3. Dormir para esperar

`sleep(2000)` é lento, e um dia falha. Pergunte em laço até acontecer, com um limite: o Vitest tem `vi.waitFor`.
