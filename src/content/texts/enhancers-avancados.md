> [!definicao]
>
> **Enhancers** é o nome que o Nest dá a guards, interceptors, pipes e filters: o que roda **em volta** do seu método. No nível avançado, eles recebem opções, usam a injeção e servem a várias rotas.

> [!analogia] A porta giratória do banco
>
> Ela não sabe quem você é nem o que veio fazer. Serve para todos, e a sensibilidade é ajustável.
>
> Se cada agência fizesse a sua, uma delas teria um buraco.

## Qual usar

```ramos
O que você precisa fazer?
Decidir se entra: guard
Conferir ou converter um valor: pipe
Agir antes e depois, ou mudar a resposta: interceptor
Traduzir um erro: filter
```

A ordem entre eles está em [lifecycle das requisições](/conceitos/lifecycle-das-requisicoes).

## Um guard com opções

Quando duas rotas precisam do mesmo guard com números diferentes, não copie a classe. A **mixin** é uma função que devolve uma classe:

```ts signed-request.guard.ts
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  mixin,
  type Type,
} from '@nestjs/common';
import { Secrets } from './secrets';

export function SignedRequest(partner: string): Type<CanActivate> {
  @Injectable()
  class SignedRequestGuard implements CanActivate {
    constructor(private readonly secrets: Secrets) {}

    canActivate(context: ExecutionContext) {
      const request = context.switchToHttp().getRequest();
      return this.secrets.matches(partner, request.headers['x-partner-key']);
    }
  }

  return mixin(SignedRequestGuard);
}
```

O uso fica `@UseGuards(SignedRequest('acme'))`. Mas cada chamada cria uma classe nova. Na maioria dos casos, prefira a combinação de [decorator com metadata](/conceitos/decorators-e-metadata): **um** guard, e cada rota com a sua etiqueta.

```animacao
um-guard-varias-etiquetas
```

## Um pipe que busca

O pipe pode usar a injeção. Este troca o id pela entidade, ou responde 404 antes de o método começar:

```ts order-by-id.pipe.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  type PipeTransform,
} from '@nestjs/common';
import { type Order, OrdersRepository } from './orders.repository';

@Injectable()
export class OrderByIdPipe implements PipeTransform<string, Promise<Order>> {
  constructor(private readonly orders: OrdersRepository) {}

  async transform(value: string) {
    if (!/^\d+$/.test(value)) throw new BadRequestException('Id inválido');

    const order = await this.orders.findById(value);
    if (!order) throw new NotFoundException();
    return order;
  }
}
```

> [!atencao] Ele não sabe quem está pedindo
>
> Um pipe recebe o valor, não o usuário. A verificação de **dono** continua sendo sua, no use case. Sem ela, qualquer um lê qualquer pedido.

## Um interceptor com opções e metadata

Registrar quem fez o quê, só nas rotas marcadas:

```ts audited.interceptor.ts
import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { concatMap, type Observable } from 'rxjs';
import { AuditLog } from './audit-log';

export const Audited = Reflector.createDecorator<string>();

@Injectable()
export class AuditedInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly log: AuditLog,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get(Audited, context.getHandler());
    if (!action) return next.handle();

    const { user } = context.switchToHttp().getRequest();
    return next.handle().pipe(
      // Espera gravar antes de responder. Se falhar, a resposta também falha
      concatMap(async (body) => {
        await this.log.write({ action, userId: user?.id });
        return body;
      }),
    );
  }
}
```

Com `tap(async ...)`, ninguém esperaria, e a falha derrubaria o processo. O `concatMap` espera.

## Onde registrar

| Forma | Alcance | Usa injeção? |
| --- | --- | --- |
| `@UseGuards(X)` | Rota ou controller | Sim |
| `app.useGlobalGuards(new X())` | Tudo | **Não**: foi você quem criou |
| `{ provide: APP_GUARD, useClass: X }` | Tudo | Sim |

Prefira a última para o que é global. E, se for preciso trocar o guard nos testes, registre com `useExisting`: o motivo está em [testando módulos](/conceitos/testando-modulos-do-nestjs).

```ts app.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuditLog } from './audit-log';
import { AuditedInterceptor } from './audited.interceptor';
import { OrdersController } from './orders.controller';
import { OrdersRepository } from './orders.repository';
import { Secrets } from './secrets';

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersRepository,
    Secrets,
    AuditLog,
    AuditedInterceptor,
    { provide: APP_INTERCEPTOR, useExisting: AuditedInterceptor },
  ],
})
export class AppModule {}
```

## Erros comuns

### 1. Passar a instância sem precisar

`@UseGuards(new AuthGuard())` cria sem injeção. Passe a **classe**: `@UseGuards(AuthGuard)`.

### 2. Estado no enhancer

Ele é um só para todas as requisições. Um `this.user = ...` mistura usuários.

### 3. Regra de negócio escondida

Se o desconto é calculado em um interceptor, ninguém vai achar. Enhancer cuida do que é **comum**: acesso, formato, registro.
