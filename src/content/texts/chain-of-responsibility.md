## Definição

> [!definicao]
>
> O **Chain of Responsibility** (Cadeia de Responsabilidade) é um padrão que permite passar um pedido por uma sequência de “avaliadores” (ou filtros). Quando um pedido chega, cada elo dessa corrente avalia a situação e escolhe entre dois caminhos: resolver o problema ali mesmo e encerrar o processo, ou empurrar a batata quente para o próximo da fila.

> [!analogia] A analogia do suporte técnico
>
> Imagine que a sua internet caiu e você liga para a operadora. O robô de atendimento (Nível 0) atende primeiro. Se o seu problema for só pedir a segunda via da conta, ele mesmo resolve e desliga. Mas, como o problema é falta de conexão, ele não sabe o que fazer e passa a ligação para o atendente humano (Nível 1).
>
> O Nível 1 manda você reiniciar o modem. Se não resolver, a alçada dele acaba ali e ele repassa a chamada para o suporte avançado (Nível 2). O Nível 2 descobre que é uma falha na região e envia o técnico.
>
> Note que você fez apenas um pedido (“estou sem internet”), e ele foi subindo a corrente de comando até encontrar o setor que tinha a “responsabilidade” e a capacidade para resolvê-lo.

---

Na programação, esse padrão funciona como uma esteira de fábrica (frameworks de backend como o Express.js utilizam muito esse conceito na prática, na forma de *middlewares*). Quando o seu servidor recebe um pedido do usuário, você não joga o pedido direto no banco de dados. Você o coloca em uma corrente:

1. O Filtro 1 checa se os dados não são maliciosos. Passou? Repassa para o Filtro 2.
2. O Filtro 2 checa se o usuário está logado. Passou? Repassa para o Filtro 3.
3. O Filtro 3 checa se ele é administrador.

Se qualquer um deles encontrar um erro, ele quebra a corrente ali mesmo e devolve um aviso de falha, protegendo o resto do seu sistema.

> [!sim] Por que ele é útil?
>
> - **Desacoplamento total:** quem faz o pedido não precisa saber quem vai resolvê-lo, nem quantas etapas de checagem existem. O usuário só manda a requisição e o sistema se vira para achar o responsável.
> - **Flexibilidade na esteira:** você pode inserir, remover ou reordenar os elos da corrente a qualquer momento. Quer adicionar um novo sistema de proteção contra fraudes? Basta “plugar” mais um filtro no meio da corrente, sem precisar alterar os outros.
> - **Cada um no seu quadrado ([responsabilidade única](/conceitos/solid#single-responsibility-principle)):** em vez de ter uma classe gigante com 50 `if` checando todas as regras de segurança ao mesmo tempo, você quebra isso em vários arquivos pequenos e especializados, onde cada um só se preocupa em testar uma única coisa.

## Código de exemplo

O **Chain of Responsibility** passa a requisição por uma corrente de handlers. Cada elo pode:

- tratar;
- bloquear;
- repassar ao próximo.

Cada arquivo tem um papel no pattern:

- **Contrato e handler base:** `handler.ts`
- **Handlers concretos:** `handlers.ts`
- **Montagem da corrente:** `request.pipeline.ts`
- **Cliente:** `bet.controller.ts`
- **Módulo:** `bet.module.ts`

```ts handler.ts
export type RequestContext = {
  token?: string;
  value?: number;
};

export interface Handler {
  setNext(handler: Handler): Handler;
  handle(request: RequestContext): Promise<void>;
}

export abstract class BaseHandler implements Handler {
  private next?: Handler;

  setNext(handler: Handler): Handler {
    this.next = handler;
    return handler;
  }

  async handle(request: RequestContext): Promise<void> {
    await this.next?.handle(request);
  }
}
```

```ts handlers.ts
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { BaseHandler, type RequestContext } from './handler';

@Injectable()
export class AuthHandler extends BaseHandler {
  async handle(request: RequestContext): Promise<void> {
    if (!request.token) {
      throw new UnauthorizedException('Token obrigatório');
    }

    await super.handle(request);
  }
}

@Injectable()
export class RateLimitHandler extends BaseHandler {
  async handle(request: RequestContext): Promise<void> {
    console.log('Validando limite de requisições');

    await super.handle(request);
  }
}

@Injectable()
export class ValueHandler extends BaseHandler {
  async handle(request: RequestContext): Promise<void> {
    if (request.value !== undefined && request.value <= 0) {
      throw new BadRequestException('Valor inválido');
    }

    await super.handle(request);
  }
}
```

```ts request.pipeline.ts
import { Injectable } from '@nestjs/common';
import { type RequestContext } from './handler';
import { AuthHandler, RateLimitHandler, ValueHandler } from './handlers';

@Injectable()
export class RequestPipeline {
  constructor(
    private readonly auth: AuthHandler,
    private readonly rateLimit: RateLimitHandler,
    private readonly value: ValueHandler,
  ) {
    this.auth
      .setNext(this.rateLimit)
      .setNext(this.value);
  }

  execute(request: RequestContext): Promise<void> {
    return this.auth.handle(request);
  }
}
```

```ts bet.controller.ts
import { Body, Controller, Headers, Post } from '@nestjs/common';
import { RequestPipeline } from './request.pipeline';

@Controller('bets')
export class BetController {
  constructor(
    private readonly pipeline: RequestPipeline,
  ) {}

  @Post()
  async create(
    @Headers('authorization') token: string,
    @Body('value') value: number,
  ) {
    await this.pipeline.execute({ token, value });

    return { success: true };
  }
}
```

```ts bet.module.ts
import { Module } from '@nestjs/common';
import { BetController } from './bet.controller';
import { AuthHandler, RateLimitHandler, ValueHandler } from './handlers';
import { RequestPipeline } from './request.pipeline';

@Module({
  controllers: [BetController],
  providers: [
    AuthHandler,
    RateLimitHandler,
    ValueHandler,
    RequestPipeline,
  ],
})
export class BetModule {}
```


### A essência do Chain of Responsibility

```ts
auth
  .setNext(rateLimit)
  .setNext(value);

await auth.handle(request);
```

Cada handler conhece apenas o próximo. No NestJS, middlewares, guards, pipes e interceptors já aplicam uma lógica parecida, porque reinventar toda a tubulação manualmente seria um desperdício particularmente artístico.

## Animação de exemplo

```animacao
chain-of-responsibility
```
