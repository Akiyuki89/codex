## Definição

> [!definicao]
>
> O **Singleton** é uma regra que garante que exista **apenas uma única cópia** de algo na sua aplicação. Se qualquer parte do código precisar desse “algo”, ela sempre receberá exatamente a mesma cópia, em vez de criar uma nova.

> [!analogia] A analogia do presidente
>
> Imagine a presidência de um país. Não importa quantas pessoas (ou ministérios) precisem de uma decisão do governo, não se “cria” um novo presidente para cada pedido. Existe apenas um presidente.
>
> Se você tentar chamar a autoridade máxima, o sistema sempre vai te direcionar para a mesma e única pessoa que ocupa aquele cargo.

Na programação, o Singleton age como um segurança de porta: quando o seu código pede um objeto (como uma conexão com o banco de dados), o Singleton verifica a sala.

- **Sala vazia:** ele cria o objeto e o coloca lá.
- **Sala ocupada:** ele bloqueia a criação e te entrega o objeto que já estava pronto.

> [!sim] Por que ele é útil?
>
> - **Ponto único de verdade:** garante que todas as partes do seu sistema estejam olhando para exatamente a mesma informação (como as configurações globais de um aplicativo).
> - **Economia de memória:** impede o sistema de desperdiçar recursos criando várias cópias pesadas de algo que só precisa existir uma vez (como uma conexão de rede).
> - **Controle de acesso:** concentra em um só objeto o acesso a um recurso importante, em vez de deixar cada parte do código mexer nele de forma bagunçada.

## Código de exemplo

```ts shared-counter.service.ts
import { Injectable, Scope } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

@Injectable({
  scope: Scope.DEFAULT,
})
export class SharedCounterService {
  private readonly instanceId = randomUUID();
  private executions = 0;

  execute(origin: string) {
    this.executions++;

    return {
      origin,
      instanceId: this.instanceId,
      executions: this.executions,
    };
  }
}
```

```ts first-consumer.service.ts
import { Injectable } from '@nestjs/common';
import { SharedCounterService } from './shared-counter.service';

@Injectable()
export class FirstConsumerService {
  constructor(
    private readonly sharedCounterService: SharedCounterService,
  ) {}

  execute() {
    return this.sharedCounterService.execute('FirstConsumerService');
  }
}
```

```ts second-consumer.service.ts
import { Injectable } from '@nestjs/common';
import { SharedCounterService } from './shared-counter.service';

@Injectable()
export class SecondConsumerService {
  constructor(
    private readonly sharedCounterService: SharedCounterService,
  ) {}

  execute() {
    return this.sharedCounterService.execute('SecondConsumerService');
  }
}
```

```ts singleton.controller.ts
import { Controller, Get } from '@nestjs/common';
import { FirstConsumerService } from './first-consumer.service';
import { SecondConsumerService } from './second-consumer.service';

@Controller('singleton')
export class SingletonController {
  constructor(
    private readonly firstConsumerService: FirstConsumerService,
    private readonly secondConsumerService: SecondConsumerService,
  ) {}

  @Get()
  demonstrateSingleton() {
    const firstExecution = this.firstConsumerService.execute();
    const secondExecution = this.secondConsumerService.execute();

    return {
      firstExecution,
      secondExecution,
      sameInstance:
        firstExecution.instanceId === secondExecution.instanceId,
      explanation:
        'Os dois consumers receberam a mesma instância do provider.',
    };
  }
}
```

```ts singleton.module.ts
import { Module } from '@nestjs/common';
import { FirstConsumerService } from './first-consumer.service';
import { SecondConsumerService } from './second-consumer.service';
import { SharedCounterService } from './shared-counter.service';
import { SingletonController } from './singleton.controller';

@Module({
  controllers: [SingletonController],
  providers: [
    SharedCounterService,
    FirstConsumerService,
    SecondConsumerService,
  ],
  exports: [SharedCounterService],
})
export class SingletonModule {}
```

O `Scope.DEFAULT` foi colocado explicitamente apenas para deixar o padrão visível. Poderia ser somente:

```ts
@Injectable()
export class SharedCounterService {}
```

Providers são encapsulados pelo módulo. Quando outro módulo precisar usar esse singleton, importe o módulo que o exporta, em vez de registrar a classe novamente em todo canto, como quem espalha configuração duplicada esperando serenidade futura.

### Resultado esperado

Na primeira chamada a `GET /singleton`:

```json
{
  "firstExecution": {
    "origin": "FirstConsumerService",
    "instanceId": "9225a198-b99d-4f52-85fd-e74c1b71eb87",
    "executions": 1
  },
  "secondExecution": {
    "origin": "SecondConsumerService",
    "instanceId": "9225a198-b99d-4f52-85fd-e74c1b71eb87",
    "executions": 2
  },
  "sameInstance": true,
  "explanation": "Os dois consumers receberam a mesma instância do provider."
}
```

O mesmo `instanceId` e o contador compartilhado comprovam que existe uma única instância.

---

> [!atencao] Limitação importante
>
> Esse singleton existe **por processo da aplicação**. Se sua aplicação estiver executando em 3 pods Kubernetes, com 2 processos PM2 por pod, você terá:
>
> ```fluxo
> 3 pods
> 2 processos por pod
> 3 × 2 = 6 instâncias
> ```
>
> Para estado realmente compartilhado entre réplicas, use [Redis](/conceitos/chaves-e-expiracao-no-redis), banco de dados ou outro armazenamento externo. Singleton não transforma memória local em sistema distribuído. Seria conveniente demais.

## Animação de exemplo

```animacao
singleton
```
