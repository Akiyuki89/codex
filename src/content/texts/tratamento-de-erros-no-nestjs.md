> [!definicao]
>
> É fazer **toda** falha da API sair no mesmo formato, com o status certo e sem vazar detalhe interno.

Os [Exception Filters](/conceitos/filters-do-nestjs) são a ferramenta. Aqui, você vê como organizar os erros em volta deles.

```fluxo
Service lança o erro
Filter traduz
Cliente recebe problem+json
```

## Três tipos de erro

| Tipo | Exemplo | Quem lança | Status |
| --- | --- | --- | --- |
| **Domínio** | Estoque insuficiente | A regra de negócio | 404, 409, 422 |
| **Aplicação** | Payload inválido, sem permissão | Pipes, guards e controllers | 400, 401, 403 |
| **Inesperado** | Banco fora do ar, bug | Ninguém planejou | 500 |

> [!sim] A regra principal
>
> O domínio diz **o que** deu errado. Só a borda HTTP decide **qual status** isso vira.

Assim, a mesma regra funciona em uma rota, em uma fila ou em um comando de terminal.

## O formato do erro

Em vez de inventar um JSON de erro, use o padrão da **RFC 9457**. O tipo da resposta é `application/problem+json`:

```json
{
  "type": "https://api.example.com/erros/OUT_OF_STOCK",
  "title": "Estoque insuficiente",
  "status": 409,
  "detail": "Restam 2 unidades do produto 7.",
  "instance": "/orders",
  "code": "OUT_OF_STOCK"
}
```

| Campo | Para que serve |
| --- | --- |
| `type` | Identifica o tipo do problema com um endereço, que pode ser a página que o explica. |
| `title` | Resume o problema. É igual em todas as ocorrências. |
| `status` | Repete o status HTTP. |
| `detail` | Explica este caso específico. |
| `instance` | Diz onde aconteceu. |
| `code` | Campo extra nosso. O padrão permite incluir outros. |

> [!sim] O front-end decide pelo `code`
>
> Texto muda, é traduzido e ganha vírgula. Código não.

## Implementação

### 1. Os erros do domínio

Não importam nada do Nest:

```ts domain.error.ts
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly title: string;
}

export class OutOfStockError extends DomainError {
  readonly code = 'OUT_OF_STOCK';
  readonly title = 'Estoque insuficiente';

  constructor(productId: number, available: number) {
    super(`Restam ${available} unidades do produto ${productId}.`);
  }
}
```

### 2. O filtro que traduz

É o único lugar que conhece os status:

```ts problem.filter.ts
import { STATUS_CODES } from 'node:http';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { DomainError } from './domain.error';

// Código do domínio → status HTTP
const STATUS: Record<string, number> = {
  OUT_OF_STOCK: 409,
};

@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const problem = this.toProblem(exception);

    // O detalhe do erro inesperado fica no log, nunca na resposta
    if (problem.status >= 500) this.logger.error(exception);

    http
      .getResponse<Response>()
      .status(problem.status)
      .type('application/problem+json')
      .json({ ...problem, instance: http.getRequest<Request>().path });
  }

  private toProblem(exception: unknown) {
    if (exception instanceof DomainError) {
      return {
        type: `https://api.example.com/erros/${exception.code}`,
        title: exception.title,
        status: STATUS[exception.code] ?? 422,
        detail: exception.message,
        code: exception.code,
      };
    }

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const hasMessage = typeof body === 'object' && 'message' in body;
      const messages = hasMessage ? body.message : undefined;

      return {
        type: 'about:blank',
        title: STATUS_CODES[exception.getStatus()],
        status: exception.getStatus(),
        // O ValidationPipe manda uma lista de mensagens
        ...(Array.isArray(messages)
          ? { errors: messages as string[] }
          : { detail: exception.message }),
      };
    }

    return { type: 'about:blank', title: 'Internal Server Error', status: 500 };
  }
}
```

### 3. O service e o registro

O service só fala a língua do negócio:

```ts orders.service.ts
import { Injectable } from '@nestjs/common';
import { OutOfStockError } from './domain.error';

@Injectable()
export class OrdersService {
  create(productId: number, quantity: number) {
    const available = 2;

    if (quantity > available) {
      throw new OutOfStockError(productId, available);
    }

    return { productId, quantity };
  }
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ProblemFilter } from './problem.filter';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, { provide: APP_FILTER, useClass: ProblemFilter }],
})
export class AppModule {}
```

## Qual status usar?

- **400:** o formato está errado.
- **401:** não sei quem é você.
- **403:** sei quem é, mas você não pode.
- **404:** não existe.
- **409:** conflita com o estado atual, como e-mail repetido ou estoque esgotado.
- **422:** o formato está certo, mas a regra de negócio não aceita.
- **500:** o erro é nosso.

## Erros comuns

### 1. Lançar `NotFoundException` no domínio

A regra de negócio passa a depender do HTTP e perde o sentido fora de uma rota.

### 2. Devolver 200 com `success: false`

Monitoramento, cache e bibliotecas HTTP acham que deu certo.

### 3. Mostrar o erro do banco

Nome de tabela e trecho de SQL ajudam quem ataca, não quem usa.

### 4. Engolir o erro

Um `catch` vazio não resolve o problema, só esconde. Trate, relance ou registre no log.
