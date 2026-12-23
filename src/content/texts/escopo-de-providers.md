> [!definicao]
>
> **Escopo** é quanto tempo a instância de um provider vive. O padrão é o **singleton**: uma só, para todas as requisições, do início ao fim do processo.

> [!analogia] O garçom e a toalha
>
> O garçom atende todas as mesas. A toalha é trocada a cada cliente.
>
> Contratar um garçom novo por cliente funcionaria. Só não faria sentido.

## Os três

| Escopo | Uma instância por | Use |
| --- | --- | --- |
| `DEFAULT` | Aplicação | Quase sempre |
| `REQUEST` | Requisição | Raramente |
| `TRANSIENT` | Quem injeta | Um logger que sabe o nome do dono |

## Singleton não guarda dado do usuário

```animacao
singleton-com-usuario
```

O Node atende várias requisições **ao mesmo tempo**. Enquanto uma espera o banco, a outra escreve na mesma variável. Este é um dos defeitos mais sérios que existem: um cliente vê o dado do outro, e só sob carga.

## O contágio

O escopo de requisição **sobe**. Se o repositório é `REQUEST`, o service que o usa vira, e o controller também:

```fluxo
TenantConnection: REQUEST
OrdersRepository: vira REQUEST
OrdersService: vira REQUEST
OrdersController: vira REQUEST
```

Uma palavra em um arquivo, e a cadeia inteira passa a ser recriada **a cada chamada**. O custo pode ser pequeno ou não, depende do tamanho da cadeia. Meça antes de aceitar.

E há efeitos menos óbvios:

- **`onModuleInit` não roda** em providers por requisição.
- **`@Cron()` e `@OnEvent()`** não têm requisição. Eles precisam de um provider estático.
- **Uma conexão no construtor** vira uma conexão por chamada.

## O que usar no lugar

Quase sempre, a vontade é só uma: saber **quem** está fazendo a requisição. O `AsyncLocalStorage` resolve, e tudo continua singleton:

```ts request-context.ts
import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { AsyncLocalStorage } from 'node:async_hooks';

interface Store {
  requestId: string;
}

@Injectable()
export class RequestContext {
  private readonly storage = new AsyncLocalStorage<Store>();

  run<T>(store: Store, callback: () => T) {
    return this.storage.run(store, callback);
  }

  get requestId() {
    const store = this.storage.getStore();
    if (!store) throw new Error('Fora de uma requisição');
    return store.requestId;
  }
}

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(private readonly context: RequestContext) {}

  use(request: Request, _response: Response, next: NextFunction) {
    const requestId = request.header('x-request-id') ?? crypto.randomUUID();
    this.context.run({ requestId }, () => next());
  }
}
```

```ts orders.service.ts
import { Injectable } from '@nestjs/common';
import { setTimeout as sleep } from 'node:timers/promises';
import { RequestContext } from './request-context';

@Injectable()
export class OrdersService {
  constructor(private readonly context: RequestContext) {}

  async create() {
    await sleep(10); // mesmo depois de esperar, cada um vê o seu
    return { createdBy: this.context.requestId };
  }
}
```

O mesmo recurso aparece em [multi-tenancy](/conceitos/multi-tenancy-no-nestjs), guardando a empresa.

## Qual escolher

| Preciso de | Escolha |
| --- | --- |
| Usuário, empresa ou id da requisição | `AsyncLocalStorage` |
| Um dado, em um só método | Passe como **parâmetro** |
| Um logger com o nome da classe | `new Logger(X.name)`, ou `TRANSIENT` |
| Um cache que dura uma requisição | `REQUEST`: é o caso certo, como o DataLoader do GraphQL |

> [!dominio] A primeira opção
>
> Antes de qualquer mecanismo, tente o parâmetro. `create(userId, dto)` é explícito, fácil de testar e não tem segredo.

## Erros comuns

### 1. `REQUEST` por precaução

“Assim não mistura.” Não mistura, e toda a cadeia paga. Um singleton **sem estado** também não mistura.

### 2. `get()` em um provider por requisição

O `ModuleRef.get()` só conhece os estáticos, e lança um erro. Use `resolve()`, que é assíncrono.

### 3. Estado em um singleton, “só por um instante”

Entre dois `await`, cabem cem requisições.
