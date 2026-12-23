> [!definicao]
>
> Se os **Guards** são os seguranças e os **Pipes** a triagem, os **Middlewares** são os **portões de entrada do condomínio**. No NestJS, o Middleware é uma função executada **antes** dos Guards, Interceptors e Pipes.

Eles são, essencialmente, os mesmos middlewares do Express.

## O que um Middleware pode fazer?

Um middleware tem acesso total aos objetos de **request** (`req`) e **response** (`res`) e à função **`next()`**. Ele pode:

- executar qualquer código;
- fazer mudanças nos objetos de request e response;
- encerrar o ciclo de requisição e resposta;
- chamar o próximo middleware da pilha, com `next()`.

> [!atencao] Não esqueça o `next()`
>
> Se você não chamar o `next()` nem enviar uma resposta, a requisição ficará “pendurada”, e o cliente ficará esperando.

## Implementação — classe ou função?

### Middleware baseado em classe

Ideal quando você precisa de **Injeção de Dependência**, por exemplo, para usar um Service dentro do middleware.

### Middleware funcional

Se o seu middleware não precisa de nenhuma dependência, uma função simples é mais leve e fácil de ler.

---

```ts logger.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { method, ip, originalUrl } = req;
    console.log(`[${new Date().toISOString()}] ${method} ${originalUrl} - IP: ${ip}`);

    // Essencial para continuar o fluxo!
    next();
  }
}
```

```ts functional-logger.ts
import type { NextFunction, Request, Response } from 'express';

export function functionalLogger(req: Request, res: Response, next: NextFunction) {
  console.log('Solicitação funcional recebida...');
  next();
}
```

Use `originalUrl`, e não `url`: em um middleware aplicado a todas as rotas, o `url` pode chegar só como `/`.

## Onde e como aplicar?

Diferentemente de Pipes e Guards, os middlewares não são aplicados com decorators (`@UseMiddlewares` não existe). Eles são configurados no **módulo** da aplicação.

```ts app.module.ts
import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { functionalLogger } from './functional-logger';
import { LoggerMiddleware } from './logger.middleware';

@Module({})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      // Você pode restringir por rota ou método HTTP
      .forRoutes({ path: 'users', method: RequestMethod.GET });

    // Ou aplicar a tudo, exceto algumas rotas
    consumer
      .apply(functionalLogger)
      .exclude({ path: 'auth/login', method: RequestMethod.POST })
      .forRoutes('{*splat}');
  }
}
```

O `{*splat}` significa “qualquer rota”. O antigo `'*'` ainda funciona, mas é a sintaxe das versões anteriores do Express.

## Middleware vs. Interceptor — qual a diferença?

Essa é a pergunta clássica em entrevistas técnicas. Embora pareçam parecidos, o momento de execução e o propósito mudam:

| Característica | Middleware | Interceptor |
| --- | --- | --- |
| **Padrão** | Express nativo | NestJS (RxJS) |
| **Consciência** | Não sabe qual Controller ou método será chamado. | Sabe tudo sobre o método (`ExecutionContext`). |
| **Fim do ciclo** | Pode responder e encerrar a requisição ali mesmo. | Pode manipular a resposta **depois** do Controller. |
| **Uso comum** | Logging, body parsing, CORS, headers. | Transformar dados, cache, logs de tempo. |

## O ciclo de vida definitivo — the big picture

Agora o seu mapa mental do NestJS está completo. Esta é a ordem cronológica de uma requisição:

1. **Incoming request**
2. **Middlewares:** a porta de entrada.
3. **Guards:** a autorização.
4. **Interceptors (pré-processamento)**
5. **Pipes:** a validação dos dados.
6. **Controller (route handler):** recebe os dados e chama o Service.
7. **Service:** a lógica e o banco de dados.
8. **Interceptors (pós-processamento):** a formatação da saída.
9. **Exception Filters:** só se algo deu errado no caminho.
10. **Server response**

Com isso, você domina todo o fluxo de dados dentro do NestJS. Você consegue capturar, validar, proteger, transformar e tratar erros em qualquer ponto da jornada de um bit dentro do seu servidor.
