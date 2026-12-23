> [!definicao]
>
> Se os Pipes são a triagem, os **Guards** (guardas) são os seguranças na porta VIP. Eles têm uma única responsabilidade: determinar se uma requisição pode ou não prosseguir para o Controller.

A decisão se baseia em condições como:

- **Autenticação:** quem você é?
- **Autorização:** o que você pode fazer?

O grande diferencial dos Guards em relação aos middlewares tradicionais é o acesso ao `ExecutionContext`. Isso significa que o Guard sabe exatamente qual método será executado e quais decorators ele possui.

## A anatomia de um Guard

Um Guard é uma classe que implementa a interface `CanActivate`. Ela precisa retornar um booleano: `true` (pode passar) ou `false` (acesso negado, `403 Forbidden`).

```ts auth.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    // Lógica simplificada: só checa se existe um header de autorização
    if (!request.headers.authorization) {
      throw new UnauthorizedException(); // 401: não sabemos quem é
    }

    return true;
  }
}
```

O retorno também pode ser uma `Promise<boolean>` ou um `Observable<boolean>`, quando a checagem é assíncrona.

> [!atencao] 401 ou 403?
>
> Retornar `false` sempre gera **403** (sei quem é, mas não pode). Para “não sei quem é”, lance uma `UnauthorizedException`, que gera **401**.

## RBAC (Role-Based Access Control)

No mundo real, não basta estar logado; você precisa ter a “função” (role) certa. Para isso, usamos **decorators customizados** e **metadata** para marcar as rotas que precisam de proteção especial.

- **Passo A — o decorator:** “etiqueta” a rota com as roles necessárias.
- **Passo B — o Guard:** usa o `Reflector` para ler as etiquetas dos métodos.
- **Passo C — o Controller:** protege a classe inteira ou métodos específicos, de forma muito elegante.

```ts roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

// Este decorator vai "etiquetar" a rota com as roles necessárias
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

```ts roles.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Quais roles são necessárias para esta rota específica?
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // Sem o decorator @Roles, a rota não exige role
    }

    // 2. Quem é o usuário, e quais roles ele tem?
    const { user } = context.switchToHttp().getRequest();

    // 3. O usuário tem ao menos uma das roles?
    return requiredRoles.some((role) => user?.roles?.includes(role));
  }
}
```

```ts products.controller.ts
import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

@Controller('products')
@UseGuards(AuthGuard, RolesGuard) // Aplica os dois guards em sequência
export class ProductsController {
  @Post()
  @Roles('admin', 'manager') // Apenas administradores ou gerentes podem criar
  create() {
    return 'Produto criado!';
  }

  @Get()
  @Roles('user', 'admin') // Usuários comuns podem listar
  findAll() {
    return 'Lista de produtos';
  }
}
```

## Dica de ouro — onde colocar o usuário?

Normalmente, o seu `AuthGuard` (ou uma estratégia do Passport.js) valida um JWT. Se o token for válido, o Guard deve “anexar” o usuário ao objeto `request`. É daí que o `RolesGuard` lê as roles.

```ts
// Dentro do seu AuthGuard
const payload = this.jwtService.verify(token);
request['user'] = payload; // Agora o RolesGuard e o Controller podem acessar
```

Para deixar isso ainda mais limpo, você pode criar um **param decorator** customizado e receber o usuário direto no método:

```ts user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const User = createParamDecorator((data: string | undefined, ctx: ExecutionContext) => {
  const { user } = ctx.switchToHttp().getRequest();
  return data ? user?.[data] : user;
});
```

```ts me.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { User } from './user.decorator';

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  @Get('me')
  getProfile(@User() user: { id: string; roles: string[] }) {
    return user;
  }
}
```

## Ordem de execução

É vital entender onde o Guard se encaixa, para não tentar validar dados dentro dele (lugar de Pipe) nem manipular a resposta (lugar de Interceptor).

1. **Middleware:** geral (CORS, logging).
2. **Guards:** autorização.
3. **Interceptors:** antes da lógica (transformação da entrada).
4. **Pipes:** validação e transformação de tipos.
5. **Controller:** recebe os dados e chama a lógica de negócio.
6. **Interceptors:** depois da lógica (formatação da resposta final).

## Resumo

> [!sim] Use Guards para
>
> - Autenticação.
> - Autorização por roles.
> - Verificação de API keys.

> [!nao] Não use Guards para
>
> - Validar se um ID é número: use Pipes.
> - Carregar dados do banco para o Controller: use Pipes ou Services.
