> [!definicao]
>
> **Autorização** responde: **essa identidade pode executar esta ação neste recurso?** Ela vem sempre depois da [autenticação](/conceitos/autenticacao-no-nestjs).

> [!analogia] O crachá do hotel
>
> Ele prova que você é hóspede. Mesmo assim, só abre a porta do **seu** quarto.

## RBAC ou ABAC?

| | RBAC | ABAC / policies |
| --- | --- | --- |
| **Decide por** | Cargo | Regras sobre os dados |
| **Exemplo** | “Gerente pode reembolsar” | “Gerente reembolsa pedido **pago**, da **própria loja**” |
| **Vantagem** | Simples de entender e auditar | Preciso |
| **Limite** | Não olha **qual** recurso | Mais regras para manter |

O RBAC, com o decorator `@Roles()`, está pronto em [Guards](/conceitos/guards-do-nestjs). Ele é simples, mas pode ser insuficiente. Uma policy considera:

- **Usuário:** quem pede, e com qual cargo.
- **Recurso:** o pedido 42, e de quem ele é.
- **Tenant:** a qual cliente os dois pertencem.
- **Ação:** ver, editar, reembolsar.
- **Contexto:** horário, valor, segundo fator.

## O erro mais comum em APIs

A rota confere se a pessoa está logada, mas não se o **recurso** é dela. Basta trocar o número na URL.

```animacao
acesso-por-recurso
```

Esse é o primeiro item da [lista da OWASP para APIs](/conceitos/owasp-para-apis), com o nome de **BOLA**. Também é chamado de **IDOR**.

## Policies no Nest

O pacote oficial `@nestjs/authorization`, do Nest 12, transforma cada regra em um método:

```bash
npm i @nestjs/authorization
```

```ts order.policy.ts
import { Policy } from '@nestjs/authorization';
import type { Order } from './order';
import type { User } from './user';

@Policy()
export class OrderPolicy {
  view(user: User, order: Order) {
    if (order.tenantId !== user.tenantId) return false;
    return order.userId === user.id || user.roles.includes('staff');
  }

  // Cargo + tenant + estado do pedido: isso o RBAC sozinho não expressa
  refund(user: User, order: Order) {
    return (
      order.tenantId === user.tenantId && user.roles.includes('staff') && order.status === 'paid'
    );
  }
}
```

```ts orders.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthorizationError, AuthorizationService } from '@nestjs/authorization';
import { OrderPolicy } from './order.policy';
import { OrdersRepository } from './orders.repository';
import type { User } from './user';

@Injectable()
export class OrdersService {
  constructor(
    private readonly orders: OrdersRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async findOne(user: User, id: string) {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundException('Pedido não encontrado');

    try {
      await this.authorization.authorize(OrderPolicy, 'view', user, order);
    } catch (error) {
      // Não é seu: a mesma resposta de quando não existe, para não revelar nada
      if (error instanceof AuthorizationError) throw new NotFoundException('Pedido não encontrado');
      throw error;
    }
    return order;
  }

  async refund(user: User, id: string) {
    const order = await this.findOne(user, id);
    await this.authorization.authorize(OrderPolicy, 'refund', user, order); // 403 se não puder
    return this.orders.markAsRefunded(order.id);
  }
}
```

```ts orders.controller.ts
import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { OrdersService } from './orders.service';
import type { User } from './user';

@Controller('orders')
@Can.Anyone() // basta estar logado; a regra fina está no service
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.orders.findOne(user, id);
  }

  @Post(':id/refund')
  @HttpCode(200)
  refund(@CurrentUser() user: User, @Param('id') id: string) {
    return this.orders.refund(user, id);
  }
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { AuthModule } from './auth.module';
import { authenticationOptions } from './authentication.options';
import { OrdersModule } from './orders.module';

@Module({
  imports: [
    // A ordem importa: primeiro descobre quem é, depois decide se pode
    AuthenticationModule.forRootAsync({ useFactory: authenticationOptions }),
    AuthorizationModule.forRoot(),
    AuthModule,
    OrdersModule, // aqui a OrderPolicy entra em providers
  ],
})
export class AppModule {}
```

| Método | Quando nega |
| --- | --- |
| `authorize()` | Lança o erro: 401 para visitante, 403 para quem está logado |
| `can()` | Só pergunta e devolve `false`. Bom para esconder um botão |

> [!sim] Negado por padrão
>
> Rota sem `@Can()`, `@Can.Anyone()` ou `@Public()` responde 403. Esquecer a regra fecha a porta, em vez de abrir.

## Guard ou service?

Os guards são adequados para decisões de acesso na entrada. Mas eles não têm o recurso em mãos.

| Onde | O que decidir | Exemplo |
| --- | --- | --- |
| **Guard** | O que dá para saber sem ir ao banco | “Só staff entra em `/admin`” |
| **Service** | O que depende do recurso | “Este pedido é da sua loja?” |

> [!atencao] A regra crítica fica perto do recurso
>
> O mesmo service pode ser chamado por uma fila, um WebSocket ou um comando no terminal. Se a regra só existe no guard HTTP, esses caminhos passam sem ela.

## Listas

Não busque tudo para filtrar depois: é lento e quebra a paginação. Coloque a regra na própria consulta:

```ts
return this.orders.findBy({
  tenantId: user.tenantId,
  // Quem não é staff vê só os seus
  ...(user.roles.includes('staff') ? {} : { userId: user.id }),
});
```

## 403 ou 404?

| Resposta | O que revela | Quando usar |
| --- | --- | --- |
| **403** | Existe, mas você não pode | A pessoa já sabe que o recurso existe |
| **404** | Nada | Dado de outra pessoa ou de outro tenant |

## Prove com um teste

O teste mais importante deste módulo é curto:

```ts orders.service.spec.ts
describe('OrdersService', () => {
  it('não mostra o pedido de outro tenant, nem para o staff', async () => {
    const intruso = { id: 'u9', tenantId: 'beta', roles: ['staff'] };
    await expect(service.findOne(intruso, pedidoDaAcme.id)).rejects.toThrow(NotFoundException);
  });

  it('não reembolsa um pedido já enviado', async () => {
    const staff = { id: 'u2', tenantId: 'acme', roles: ['staff'] };
    await expect(service.refund(staff, pedidoEnviado.id)).rejects.toThrow(AuthorizationError);
  });
});
```

## Erros comuns

### 1. Confiar no que veio do cliente

`userId` e `tenantId` saem do token, nunca do corpo da requisição.

### 2. Esconder o botão e parar aí

O front-end melhora a experiência. Quem protege é a API.

### 3. Um `if` de admin em cada método

Um dia alguém esquece. Deixe a regra em um lugar só, na policy.

### 4. Id difícil de adivinhar como proteção

UUID ajuda, mas vaza em links, logs e prints. A checagem continua obrigatória.
