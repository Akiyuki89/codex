## Definição

> [!definicao]
>
> O **Factory Method** (Método Fábrica) é uma estratégia em que você estabelece um “comando padrão” para criar algo, mas deixa que as ramificações do seu código (as subclasses) decidam **qual** versão específica desse algo será construída.

> [!analogia] A analogia do app de delivery
>
> Imagine um aplicativo de celular que gerencia pedidos. Ele tem uma ação padrão chamada “Preparar Refeição”. No entanto, o que sai dessa ação depende de qual restaurante o usuário acessou. Se for uma pizzaria, a fábrica cria uma pizza; se for uma lanchonete, cria um hambúrguer.
>
> O código principal do aplicativo não conhece a receita de nenhum dos dois e nem precisa: ele só sabe que, ao acionar aquele comando, o restaurante específico vai fabricar o prato certo.

Na programação, a diferença é esta:

> [!nao] Espalhar decisões pelo código principal
>
> “Se for pizzaria, faça isso; se for lanchonete, faça aquilo.”

> [!sim] Criar uma interface única que diz “Crie o Produto”
>
> E delegar para as classes específicas a responsabilidade de saber o que e como criar.

---

> [!sim] Por que ele é útil?
>
> - **Facilita a expansão:** se amanhã você quiser adicionar comida japonesa ao sistema, basta plugar uma nova “Fábrica de Sushi”. Você não precisa alterar, reescrever ou correr o risco de quebrar o código que já funciona para as pizzas.
> - **Separa as responsabilidades:** o código principal fica limpo e leve, pois não precisa carregar um manual de instruções (as lógicas de criação) para todos os tipos possíveis de produtos que o sistema oferece.
> - **Padroniza as ações:** o resto do sistema interage sempre da mesma forma (chamando o método “Preparar Refeição”), independentemente da complexidade do que está sendo gerado nos bastidores.

## Código de exemplo

Cada arquivo tem um papel no pattern:

- **Interface do produto:** `notification.interface.ts`
- **Produtos concretos:** `notifications.ts`
- **Creator abstrato:** `notification.creator.ts`
- **Creators concretos:** `concrete-creators.ts`
- **Configuração no módulo:** `notifications.module.ts`
- **Cliente:** `notifications.controller.ts`

```ts notification.interface.ts
export interface Notification {
  send(message: string): Promise<void>;
}
```

```ts notifications.ts
import { Injectable } from '@nestjs/common';
import { Notification } from './notification.interface';

@Injectable()
export class EmailNotification implements Notification {
  async send(message: string): Promise<void> {
    console.log(`E-mail enviado: ${message}`);
  }
}

@Injectable()
export class SmsNotification implements Notification {
  async send(message: string): Promise<void> {
    console.log(`SMS enviado: ${message}`);
  }
}
```

```ts notification.creator.ts
import { Notification } from './notification.interface';

export const NOTIFICATION_CREATOR = Symbol('NOTIFICATION_CREATOR');

export abstract class NotificationCreator {
  abstract create(): Notification;

  async notify(message: string): Promise<void> {
    const notification = this.create();

    await notification.send(message);
  }
}
```

```ts concrete-creators.ts
import { Injectable } from '@nestjs/common';
import { NotificationCreator } from './notification.creator';
import { Notification } from './notification.interface';
import { EmailNotification, SmsNotification } from './notifications';

@Injectable()
export class EmailNotificationCreator extends NotificationCreator {
  constructor(
    private readonly emailNotification: EmailNotification,
  ) {
    super();
  }

  create(): Notification {
    return this.emailNotification;
  }
}

@Injectable()
export class SmsNotificationCreator extends NotificationCreator {
  constructor(
    private readonly smsNotification: SmsNotification,
  ) {
    super();
  }

  create(): Notification {
    return this.smsNotification;
  }
}
```

```ts notifications.module.ts
import { Module } from '@nestjs/common';
import {
  EmailNotificationCreator,
  SmsNotificationCreator,
} from './concrete-creators';
import { NOTIFICATION_CREATOR } from './notification.creator';
import { EmailNotification, SmsNotification } from './notifications';
import { NotificationsController } from './notifications.controller';

@Module({
  controllers: [NotificationsController],
  providers: [
    EmailNotification,
    SmsNotification,
    EmailNotificationCreator,
    SmsNotificationCreator,
    {
      provide: NOTIFICATION_CREATOR,
      useExisting: EmailNotificationCreator,
    },
  ],
  exports: [NOTIFICATION_CREATOR],
})
export class NotificationsModule {}
```

```ts notifications.controller.ts
import { Body, Controller, Inject, Post } from '@nestjs/common';
import {
  NOTIFICATION_CREATOR,
  NotificationCreator,
} from './notification.creator';

@Controller('notifications')
export class NotificationsController {
  constructor(
    @Inject(NOTIFICATION_CREATOR)
    private readonly creator: NotificationCreator,
  ) {}

  @Post()
  async send(@Body('message') message: string) {
    await this.creator.notify(message);

    return { sent: true };
  }
}
```

Para trocar para SMS, altere apenas esta linha do módulo:

```ts
useExisting: SmsNotificationCreator,
```

### A essência do Factory Method

```ts
const notification = this.create();

await notification.send(message);
```

O cliente conhece apenas `NotificationCreator`, que trabalha apenas com o contrato `Notification`. Quem decide se será e-mail ou SMS é a subclasse concreta.

E, como estamos no NestJS, deixamos o container criar as instâncias, em vez de espalhar `new` pelo código como se [injeção de dependência](/conceitos/injecao-de-dependencia) fosse decoração.

## Animação de exemplo

```animacao
factory-method
```
