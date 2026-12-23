> [!definicao]
>
> **Connection pool** é um conjunto de conexões **já abertas** e reaproveitadas. Em vez de abrir uma por consulta, a aplicação pega uma emprestada e devolve.

> [!analogia] As bicicletas do bairro
>
> Há dez no ponto. Você pega uma, usa e devolve. Ninguém fabrica uma bicicleta por passeio.
>
> Se as dez estão na rua, você espera. E se alguém não devolve, o ponto fica com nove para sempre.

## A conta que derruba o banco

O limite não é da sua réplica. É a **soma de todas**:

```text
pods × pool por pod = conexões que podem existir

10 pods × 20 = 200      o Postgres aceita 100, por padrão
```

```animacao
replicas-esgotam-o-banco
```

Some também os workers, as migrations, o painel do administrador e o **deploy**: durante a troca, os pods antigos e os novos existem juntos.

> [!dominio] A regra
>
> `(pods no pico + pods do deploy) × pool + reserva < max_connections`

## Mais conexões não é mais velocidade

O banco tem um número fixo de núcleos e discos. Com conexões demais, elas disputam entre si, e **tudo** fica mais lento. Comece com um pool pequeno, de 10, e só aumente se a medição mostrar fila no pool **e** folga no banco.

## Na prática

```ts app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      extra: {
        max: Number(process.env.DB_POOL_MAX ?? 10), // conexões por processo
        connectionTimeoutMillis: 2_000, // esperou 2 s por uma vaga: erro
        idleTimeoutMillis: 30_000, // parada há 30 s: fecha
        statement_timeout: 10_000, // consulta de mais de 10 s: cancela
        application_name: 'orders-api', // quem é, em pg_stat_activity
      },
    }),
  ],
})
export class AppModule {}
```

> [!atencao] O padrão é esperar para sempre
>
> Sem `connectionTimeoutMillis`, uma requisição sem vaga fica parada até alguém devolver uma conexão. A API parece travada, sem nenhum erro no log.

### Enxergando a fila do pool

```ts pool.monitor.ts
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import type { Pool } from 'pg';
import { DataSource } from 'typeorm';

@Injectable()
export class PoolMonitor {
  private readonly logger = new Logger(PoolMonitor.name);

  constructor(private readonly dataSource: DataSource) {}

  @Interval(10_000)
  report() {
    const { totalCount, idleCount, waitingCount } = this.stats();
    if (waitingCount > 0) {
      this.logger.warn({
        event: 'pool_waiting',
        totalCount,
        idleCount,
        waitingCount,
      });
    }
  }

  stats(): Pick<Pool, 'totalCount' | 'idleCount' | 'waitingCount'> {
    return (this.dataSource.driver as unknown as { master: Pool }).master;
  }
}
```

`waitingCount` acima de zero por muito tempo quer dizer que falta conexão, ou que alguém está segurando demais.

## Quem segura a conexão

Quase sempre o problema não é o tamanho do pool. É o **tempo** que cada um fica com a conexão:

- **Transação com chamada externa dentro:** dois segundos de API são dois segundos de conexão parada.
- **Consulta lenta:** um [índice](/conceitos/performance-de-consultas-no-nestjs) que falta esgota o pool.
- **Transação que pede outra conexão:** dentro da transação, um repositório injetado pega uma **segunda**. Com o pool cheio delas, todas esperam umas pelas outras, e nada anda. Use sempre o `manager`.

## Quando os pods são muitos

Com dezenas de réplicas ou funções serverless, a conta não fecha com pool nenhum. Ponha um **PgBouncer** no meio: centenas de conexões do lado da aplicação, poucas do lado do banco.

No modo mais usado, o `transaction`, a conexão só é sua durante a transação. Recursos ligados à sessão, como `LISTEN` e `SET` fora de transação, deixam de funcionar.

## Não é só o banco

| Recurso | Onde fica o limite |
| --- | --- |
| **Redis** | Uma conexão por cliente atende muitos comandos. Não crie uma por requisição |
| **HTTP** | O `fetch` do Node reaproveita conexões. Limite por destino com um `Agent` do `undici` |
| **Filas** | `concurrency × processos` é o que chega ao banco |

## Erros comuns

### 1. Escalar os pods para resolver lentidão do banco

Mais réplicas são mais conexões no mesmo banco. O problema piora.

### 2. Criar o cliente dentro do método

`new Redis()` a cada chamada abre uma conexão nova e nunca fecha. Cliente é provider, com `onApplicationShutdown`.

### 3. Pool grande “por garantia”

Ele esconde a transação longa até o dia em que nem o pool grande basta.
