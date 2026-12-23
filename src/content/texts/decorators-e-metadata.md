> [!definicao]
>
> **Metadata** é uma anotação grudada em uma classe ou em um método. O **decorator** escreve. O **Reflector** lê. Nenhum dos dois faz mais nada.

> [!analogia] A etiqueta da mala
>
> “Frágil” não protege a mala. É um aviso.
>
> Quem protege é a pessoa que **lê** a etiqueta e decide carregar com cuidado.

## Quem escreve e quem lê

```animacao
etiqueta-e-leitor
```

Essa é a parte que confunde. `@Permissions(['orders:read'])` sozinho **não bloqueia ninguém**. Sem um guard que leia, é só um enfeite.

## Na prática

O jeito atual cria o decorator já com o tipo certo:

```ts permissions.decorator.ts
import { Reflector } from '@nestjs/core';

export type Permission = 'orders:read' | 'orders:refund';

export const Permissions = Reflector.createDecorator<Permission[]>();
```

```ts permissions.guard.ts
import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permissions } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    // O método ganha da classe
    const required = this.reflector.getAllAndOverride(Permissions, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest();
    return required.every((permission) => user?.permissions?.includes(permission));
  }
}
```

```ts orders.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { Permissions } from './permissions.decorator';

@Controller('orders')
@Permissions(['orders:read']) // vale para todos os métodos
export class OrdersController {
  @Get()
  list() {
    return [];
  }

  @Post('refund')
  @Permissions(['orders:refund']) // aqui, só esta
  refund() {
    return { ok: true };
  }
}
```

Você ainda vai encontrar a forma antiga, `SetMetadata('permissions', ['orders:read'])`. Funciona igual, mas a chave é um texto, e o tipo se perde.

| Método do Reflector | O que devolve |
| --- | --- |
| `get` | A etiqueta de um lugar só |
| `getAllAndOverride` | A primeira que encontrar: o método ganha da classe |
| `getAllAndMerge` | As duas, juntas |

## Os três tipos de decorator que você vai criar

| Tipo | Faz | Exemplo |
| --- | --- | --- |
| **Anotar** | Guarda um valor para alguém ler depois | `@Permissions([...])` |
| **Extrair** | Entrega um pedaço da requisição já pronto | `@CurrentUser()` |
| **Compor** | Junta vários que sempre andam juntos | `@Requires(...)` |

```ts current-user.decorator.ts
import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

export interface AuthUser {
  id: string;
  permissions: string[];
}

export const CurrentUser = createParamDecorator(
  (field: keyof AuthUser | undefined, context: ExecutionContext) => {
    const user = context.switchToHttp().getRequest().user as AuthUser | undefined;
    return field ? user?.[field] : user;
  },
);
```

```ts requires.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiForbiddenResponse } from '@nestjs/swagger';
import { type Permission, Permissions } from './permissions.decorator';
import { PermissionsGuard } from './permissions.guard';

// A etiqueta e quem a lê, sempre juntos. Impossível esquecer um dos dois
export const Requires = (...permissions: Permission[]) =>
  applyDecorators(
    Permissions(permissions),
    UseGuards(PermissionsGuard),
    ApiForbiddenResponse({ description: 'Sem permissão' }),
  );
```

## Como o Nest usa isso por dentro

O `@Controller('orders')` grava o caminho. O `@Get()` grava o verbo. E o TypeScript, com `emitDecoratorMetadata`, grava os **tipos do construtor**. Ao iniciar, o Nest lê tudo e monta as rotas e as dependências.

> [!atencao] Por isso interface não é injetável
>
> Interface some na compilação, e não sobra tipo para gravar. Use uma classe abstrata ou um [token](/conceitos/custom-providers).

## Quando vale a pena

| Bom | Ruim |
| --- | --- |
| `@Permissions(...)`: diz **o quê** | `@ProcessOrder()`: esconde a regra |
| `@CurrentUser()`: tira repetição | `@Transactional()` caseiro: esconde quando começa e termina |
| `@Public()`: uma exceção visível | Seis decorators empilhados |

O teste: quem lê o método entende **o que vai acontecer** sem abrir o decorator?

## Erros comuns

### 1. Etiqueta sem leitor

O guard não foi registrado. A rota parece protegida, e está aberta. O decorator composto evita isso.

### 2. Ler só o método

Com `get` e `getHandler()`, a etiqueta da classe é ignorada, em silêncio.

### 3. Regra de negócio no decorator

Ele roda quando a classe é **carregada**, uma vez, sem injeção e sem requisição. Ali só cabe anotação.
