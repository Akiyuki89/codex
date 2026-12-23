> [!definicao]
>
> Se os Interceptors são os assistentes de pós-produção, os **Exception Filters** (filtros de exceção) são a **equipe de limpeza e o departamento de relações públicas**.

Quando algo dá errado em qualquer lugar do seu código (seja no Service, no Pipe ou no Guard), uma exceção é lançada. Se você não a capturar, o NestJS tem um “filtro global” básico, que retorna um JSON de erro genérico. Mas, em uma aplicação profissional, você quer controlar exatamente o que o usuário vê (e o que o desenvolvedor loga).

## Por que usar Exception Filters?

- **Padronização:** todo erro da API tem o mesmo formato, como sempre incluir um `errorCode` interno ou um link para a documentação.
- **Segurança:** erros internos do banco ou da aplicação (como “Cannot read properties of undefined”) não vazam para o cliente, o que poderia revelar vulnerabilidades. O filtro padrão já cuida disso; o seu precisa manter.
- **Logging:** centraliza o registro de erros em ferramentas como Sentry ou Datadog.

## Criando um filtro customizado

Para criar um filtro, você implementa a interface `ExceptionFilter`. O ponto-chave aqui é o `ArgumentsHost`, que dá acesso aos objetos nativos de `request` e `response` (do Express ou do Fastify).

```ts all-exceptions.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

// Vazio, captura TUDO. Com @Catch(HttpException), captura só as exceções HTTP do Nest.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determina o status: se for uma HttpException conhecida, usa o dela; senão, é 500.
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException ? exception.getResponse() : 'Internal server error';

    // O detalhe fica no log, para o desenvolvedor
    if (status >= 500) {
      this.logger.error(exception);
    }

    // Aqui você formata a "cara" do erro para o seu front-end
    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      error: message,
      suggestion: 'Consulte a documentação em /api/docs para mais detalhes.',
    });
  }
}
```

## Aplicando o filtro

Assim como os outros componentes, você pode aplicar em vários níveis, mas **o filtro que captura tudo é quase sempre global**.

- **Global:** `app.useGlobalFilters(new AllExceptionsFilter())` no `main.ts`.
- **Controller ou rota:** `@UseFilters(AllExceptionsFilter)` em cima da classe ou do método.

> [!atencao] A ordem é o contrário dos outros
>
> O Nest procura primeiro o filtro da rota, depois o do controller e, por último, o global. Só um deles trata cada exceção.

## Dica de ouro — erros de banco de dados

Muitas vezes, o ORM (TypeORM, Prisma) lança erros próprios, como o `QueryFailedError`. Você pode criar um filtro específico para eles e transformar um erro 500 do banco em um **409 Conflict** amigável, no caso de um registro duplicado (como um e-mail repetido).

```ts database-error.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';

const UNIQUE_VIOLATION = '23505'; // Código do PostgreSQL para registro duplicado

@Catch(QueryFailedError)
export class DatabaseErrorFilter implements ExceptionFilter {
  catch(exception: QueryFailedError<Error & { code?: string }>, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception.driverError.code === UNIQUE_VIOLATION) {
      response.status(409).json({
        message: 'Este registro já existe em nossa base.',
        code: 'DB_DUPLICATE_ENTRY',
      });
      return;
    }

    // Os outros erros do banco continuam sendo 500
    response.status(500).json({ message: 'Internal server error' });
  }
}
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { AppModule } from './app.module';
import { DatabaseErrorFilter } from './database-error.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // O que captura tudo vem primeiro; os específicos vêm depois
  app.useGlobalFilters(new AllExceptionsFilter(), new DatabaseErrorFilter());

  await app.listen(3000);
}
void bootstrap();
```

> [!nao] Na ordem inversa
>
> O `AllExceptionsFilter` engole o erro do banco, e o filtro específico nunca roda.

## O ciclo de vida completo

Agora que passamos por tudo, veja como uma requisição viaja pelo NestJS:

1. A **request** entra.
2. **Middleware:** faz logs básicos ou manipula o `req` bruto.
3. **Guards:** “Você tem permissão para estar aqui?” (authz).
4. **Interceptors (antes):** “Vou começar a cronometrar essa rota.”
5. **Pipes:** “O ID é um número? O e-mail é válido?” (validação e transformação).
6. **Controller:** “Vou chamar o Service para processar isso.”
7. **Service:** lógica de negócio e banco de dados.
8. **Interceptors (depois):** “Vou encapsular o resultado em um objeto `{ data: ... }`.”
9. A **response** sai.

> [!nao] E se der erro no meio do caminho?
>
> O resto do caminho é pulado, e entram os **Exception Filters**: “Ih, deu erro? Deixa que eu formato uma mensagem bonita.”
