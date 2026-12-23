> [!definicao]
>
> **Backpressure** é o recado de quem recebe para quem envia: **“mais devagar, eu não estou dando conta”**. Sem esse recado, a diferença se acumula em algum lugar, até transbordar.

> [!analogia] A pia
>
> A torneira despeja mais do que o ralo engole. Por um tempo, a cuba aguenta. Depois, molha a cozinha.
>
> Uma cuba maior só adia. O que resolve é fechar um pouco a torneira.

## A conta não fecha

Chegam 1.000 por segundo, e você processa 100. Sobram 900 **a cada segundo**. Em um minuto, são 54 mil à espera, e nenhuma fila do mundo resolve isso:

```animacao
fila-que-so-cresce
```

Você precisa escolher o que fazer com o excesso:

| Estratégia | Como fica |
| --- | --- |
| **Limitar** | Um número fixo de trabalhos ao mesmo tempo |
| **Rejeitar** | Responde “agora não” na entrada |
| **Pausar** | Quem envia espera |
| **Priorizar** | O pagamento passa na frente do relatório |
| **Degradar** | Uma resposta mais simples, sem as recomendações |

Se você não escolher, a memória escolhe por você.

## Em streams

Uma exportação de 500 mil linhas não cabe na memória, e o navegador do cliente pode ser lento. O stream lê **no ritmo de quem recebe**:

> [!nao] Tudo de uma vez
>
> `const rows = await repo.find()`. Os 500 mil objetos ficam na memória, vezes o número de usuários exportando.

> [!sim] Aos pedaços
>
> Um cursor lê 500, envia, e só busca os próximos quando o cliente tiver recebido.

```ts orders-export.controller.ts
import { Controller, Get, Header } from '@nestjs/common';
import { DataSource, MoreThan } from 'typeorm';
import { Order } from './order.entity';

const BATCH = 500;

@Controller('orders')
export class OrdersExportController {
  constructor(private readonly dataSource: DataSource) {}

  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async *export() {
    yield 'id,status,total\n';

    let lastId = 0;
    while (true) {
      const rows = await this.dataSource.getRepository(Order).find({
        where: { id: MoreThan(lastId) },
        order: { id: 'ASC' },
        take: BATCH,
      });
      if (rows.length === 0) return;

      // O Nest só pede o próximo pedaço quando o cliente recebeu este
      yield rows.map((row) => `${row.id},${row.status},${row.total}\n`).join('');
      lastId = rows[rows.length - 1].id;
    }
  }
}
```

Devolver um `async *generator` funciona a partir do Nest 12.4. Com streams do Node, use `pipeline()`, que cuida do ritmo e dos erros. O `.pipe()` sozinho não trata os erros, e um `.write()` em laço ignora o ritmo.

## Em filas

A fila **absorve picos**. Ela não aumenta a sua capacidade. No worker, diga quantos ao mesmo tempo e quantos por segundo:

```ts emails.processor.ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';
import { Mailer } from './mailer';

@Processor('emails', {
  concurrency: 10, // por processo
  limiter: { max: 100, duration: 1_000 }, // o provedor aceita 100 por segundo
})
export class EmailsProcessor extends WorkerHost {
  constructor(private readonly mailer: Mailer) {
    super();
  }

  async process(job: Job<{ to: string }>) {
    await this.mailer.send(job.data.to);
  }
}
```

E observe a **idade do trabalho mais antigo**, não só o tamanho. Uma fila de 10 mil que anda rápido está bem. Uma de 50, parada há uma hora, não.

## Em HTTP: load shedding

Quando a API está cheia, aceitar mais um pedido atrasa **todos**. Eles estouram o timeout, os clientes tentam de novo, e a carga aumenta. Recusar cedo salva os que já entraram:

```ts load-shedding.middleware.ts
import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const MAX_IN_FLIGHT = 200;

@Injectable()
export class LoadSheddingMiddleware implements NestMiddleware {
  private inFlight = 0;

  use(_request: Request, response: Response, next: NextFunction) {
    if (this.inFlight >= MAX_IN_FLIGHT) {
      response.setHeader('Retry-After', '2');
      response.status(503).json({ message: 'Servidor ocupado. Tente em instantes.' });
      return;
    }

    this.inFlight++;
    // close dispara sempre: resposta completa ou cliente que desistiu
    response.once('close', () => this.inFlight--);
    next();
  }
}
```

Deixe de fora as rotas de [health check](/conceitos/health-checks). Se a verificação for recusada, o orquestrador tira a réplica do ar, e as outras recebem ainda mais.

O número certo sai de um teste de carga: aumente até o p99 começar a subir, e fique um pouco abaixo.

## Erros comuns

### 1. `Promise.all` em uma lista sem limite

Dez mil itens viram dez mil consultas ao mesmo tempo. Processe em lotes ou use `p-limit`.

### 2. Aumentar os workers sem olhar o banco

O gargalo só muda de lugar. Agora são 10 vezes mais [conexões](/conceitos/connection-pooling).

### 3. Fila sem limite de idade

Enviar hoje o código de login pedido ontem não ajuda ninguém. Descarte o que perdeu o sentido.
