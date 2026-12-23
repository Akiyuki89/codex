> [!definicao]
>
> Se os Guards são os seguranças e os Pipes são a triagem, os **Interceptors** são os **assistentes de pós-produção**. Eles têm o poder de observar o que entra, mas o verdadeiro brilho está no que fazem com o que **sai** do seu Controller.

Eles são inspirados na Programação Orientada a Aspectos (AOP) e permitem que você:

1. Vincule lógica extra antes ou depois da execução de um método.
2. Transforme o resultado retornado por uma função.
3. Transforme a exceção lançada.
4. Estenda o comportamento básico de uma função, como adicionar timeouts.

## Transform — formatando a resposta global

Muitas empresas exigem que todas as respostas da API sigam um padrão, como tudo dentro de um objeto `{ data: ... }`. Em vez de fazer isso manualmente em cada Controller, você usa um Interceptor.

```ts transform.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable } from 'rxjs';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // .handle() executa o método do Controller.
    // O que passa pelo .pipe() é a resposta que o Controller devolveu.
    return next.handle().pipe(
      map((data) => ({
        data,
        timestamp: new Date().toISOString(),
        status: 'success',
      })),
    );
  }
}
```

**Resultado:** se o seu Controller retornar `['User1', 'User2']`, o cliente receberá:

```json
{
  "data": ["User1", "User2"],
  "timestamp": "2026-02-09T12:00:00.000Z",
  "status": "success"
}
```

## Timeout — protegendo a sua API da lentidão

Às vezes, um serviço externo ou uma consulta pesada pode travar a sua requisição. O Interceptor de timeout desiste da espera se ela demorar mais do que o esperado, e o cliente recebe `408 Request Timeout`.

```ts timeout.interceptor.ts
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
} from '@nestjs/common';
import { catchError, Observable, throwError, timeout, TimeoutError } from 'rxjs';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      timeout(5000), // 5 segundos de limite
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutException('A requisição demorou demais!'));
        }
        return throwError(() => err);
      }),
    );
  }
}
```

> [!atencao] O trabalho em andamento não para sozinho
>
> O cliente é liberado, mas a consulta que já começou continua rodando no servidor. Para interrompê-la de verdade, configure também o timeout do banco ou do cliente HTTP.

## Cache — performance sem esforço

Entender como um Interceptor de cache funciona é fundamental. Ele verifica se o dado já existe; se sim, ele **interrompe** o ciclo e retorna o valor na hora, sem nem chegar ao Controller.

```ts http-cache.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, of, tap } from 'rxjs';

@Injectable()
export class HttpCacheInterceptor implements NestInterceptor {
  private readonly cache = new Map<string, unknown>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();

    if (request.method !== 'GET') {
      return next.handle(); // Só leituras podem vir do cache
    }

    const key = request.url;

    if (this.cache.has(key)) {
      return of(this.cache.get(key)); // Retorna do cache instantaneamente
    }

    return next.handle().pipe(
      tap((response) => this.cache.set(key, response)), // Salva a resposta no cache
    );
  }
}
```

> [!nao] Não leve este exemplo para produção
>
> Aqui, os dados nunca expiram, e a chave é só a URL: em uma rota com dados pessoais, um usuário veria a resposta de outro. Prefira o `CacheInterceptor` nativo, do pacote `@nestjs/cache-manager`, e só em rotas com resposta igual para todos.

## Um toque de mestre — logging de performance

Um uso muito comum de Interceptors, para times de alta performance, é medir quanto tempo cada rota leva:

```ts logging.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { finalize, Observable } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const now = Date.now();
    return next.handle().pipe(
      // finalize roda no sucesso e também no erro
      finalize(() => console.log(`Duração da rota ${context.getHandler().name}: ${Date.now() - now}ms`)),
    );
  }
}
```

## Como aplicar?

Assim como os outros, você pode aplicar em níveis:

- **Global:** `app.useGlobalInterceptors(new TransformInterceptor())` no `main.ts`.
- **Controller ou método:** `@UseInterceptors(TransformInterceptor)` em cima da classe ou da rota.

## Quando usar cada um? — o guia rápido

| Recurso | Use quando quiser… |
| --- | --- |
| **Interceptor** | Manipular a **resposta final** ou adicionar lógica de tempo e log. |
| **Guard** | Bloquear ou permitir o acesso (autorização). |
| **Pipe** | Validar ou transformar os **dados de entrada** (input). |

```fluxo
Guards
Interceptors
Pipes
Controller
Interceptors
```

Agora que você domina essa ordem, já consegue construir APIs extremamente robustas.
