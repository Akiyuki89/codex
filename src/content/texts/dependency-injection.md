## Definição

> [!definicao]
>
> Na **Injeção de Dependência** (Dependency Injection), a regra de ouro é simples: um pedaço de código não deve fabricar as próprias ferramentas de que precisa para funcionar. Em vez disso, essas ferramentas devem ser **entregues (injetadas)** a ele.

> [!analogia] A analogia do chef de cozinha
>
> Imagine um chef profissional chegando para trabalhar. Quando ele vai preparar um prato, ele não precisa forjar a própria faca, não constrói o próprio fogão e não planta os tomates. Ele simplesmente chega na bancada e todas essas ferramentas e ingredientes já foram providenciados e colocados (injetados) ali pela gerência do restaurante.
>
> Se amanhã o restaurante trocar o fogão a gás por um elétrico, o chef não precisa reaprender a cozinhar ou alterar toda a sua rotina. Ele apenas recebe a nova ferramenta e continua focando no que importa: fazer o prato.

---

> [!atencao] Ela tem um detalhe importante
>
> Ela não é um padrão de projeto clássico (como os anteriores), mas sim uma técnica para aplicar um princípio de arquitetura: a [Inversão de Dependência](/conceitos/solid#dependency-inversion-principle), o **D** do SOLID.

Na programação (e frameworks modernos como o NestJS são inteiramente construídos em cima disso), se a sua classe “Carrinho de Compras” precisa se conectar ao “Banco de Dados” para salvar um pedido, ela não deve criar essa conexão sozinha.

O sistema principal cria a conexão e a “injeta” dentro do Carrinho. O Carrinho só usa a conexão, sem se importar com a complexidade de como ela foi criada.

> [!sim] Por que ela é útil?
>
> - **Salva a sua vida nos testes (testabilidade):** é a maior vantagem de todas. Você pode testar o código injetando ferramentas de “mentirinha” (mocks). Por exemplo, você testa o Carrinho injetando um banco de dados falso que não altera os dados reais do sistema.
> - **Reduz o acoplamento:** as partes do seu código deixam de ser “coladas” umas nas outras de forma rígida. Se você decidir trocar o sistema de envio de e-mails, você não precisa reescrever os arquivos que usavam o e-mail antigo; basta injetar a nova ferramenta.
> - **Reaproveitamento:** você cria uma conexão de banco de dados ou um serviço de autenticação apenas uma vez na inicialização, e injeta a mesma cópia em 50 arquivos diferentes que precisarem dela.

## Código de exemplo

O **Dependency Injection** faz a classe receber suas dependências de fora, em vez de criá-las com `new`.

> [!nao] Sem DI
>
> ```ts
> @Injectable()
> export class OrderService {
>   private readonly repository = new PrismaOrderRepository();
>
>   create(order: Order) {
>     return this.repository.save(order);
>   }
> }
> ```
>
> O `OrderService` fica preso ao `PrismaOrderRepository`.

Com DI, cada arquivo tem um papel:

- **Contrato:** `order.repository.ts`
- **Implementação:** `prisma-order.repository.ts`
- **Serviço com DI:** `order.service.ts`
- **Configuração no módulo:** `order.module.ts`

```ts order.repository.ts
export interface Order {
  id: string;
}

export interface OrderRepository {
  save(order: Order): Promise<void>;
}

export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');
```

```ts prisma-order.repository.ts
import { Injectable } from '@nestjs/common';
import { Order, OrderRepository } from './order.repository';

@Injectable()
export class PrismaOrderRepository implements OrderRepository {
  async save(order: Order): Promise<void> {
    console.log('Pedido salvo no banco');
  }
}
```

```ts order.service.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  ORDER_REPOSITORY,
  type Order,
  type OrderRepository,
} from './order.repository';

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
  ) {}

  create(order: Order): Promise<void> {
    return this.repository.save(order);
  }
}
```

```ts order.module.ts
import { Module } from '@nestjs/common';
import { ORDER_REPOSITORY } from './order.repository';
import { OrderService } from './order.service';
import { PrismaOrderRepository } from './prisma-order.repository';

@Module({
  providers: [
    OrderService,
    PrismaOrderRepository,
    {
      provide: ORDER_REPOSITORY,
      useExisting: PrismaOrderRepository,
    },
  ],
})
export class OrderModule {}
```

### A essência da Injeção de Dependência

```ts
constructor(
  private readonly dependency: Dependency,
) {}
```

O NestJS cria e injeta a dependência. Assim, o serviço depende de um contrato, podendo trocar banco, implementação ou mock sem reescrever a regra de negócio.

Uma solução consideravelmente melhor do que espalhar `new` pelo sistema e depois fingir surpresa quando os testes viram um sofrimento.

## Animação de exemplo

```animacao
dependency-injection
```
