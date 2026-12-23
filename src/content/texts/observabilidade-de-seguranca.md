> [!definicao]
>
> **Observabilidade de segurança** é conseguir perceber um ataque **enquanto ele acontece** e reconstruir o caminho depois.

> [!analogia] As câmeras do prédio
>
> Gravar não basta. As imagens precisam ter hora certa, mostrar o mesmo rosto em todos os andares, e alguém precisa olhar.

Ela tem três partes:

```fluxo
Log estruturado
Correlação
Alerta
```

## 1. Log estruturado

Texto solto é bom para ler e ruim para buscar. Em JSON, cada informação tem o seu campo:

```json
{
  "level": "warn",
  "message": "refresh_token_reused",
  "context": "Security",
  "params": { "userId": "u1" },
  "requestId": "req-reuso"
}
```

> [!sim] Mensagem fixa, dados em campos
>
> `logger.warn('login_failed', { ip })` pode ser contado e vira alerta. Com `Falha no login de ana às 10h`, cada linha é diferente.

## 2. Correlação — o fio que liga tudo

Uma requisição gera muitas linhas, misturadas com as de outras pessoas. Um **request id** em todas elas mostra quais são da mesma história.

```animacao
correlacao-de-logs
```

```ts request-context.ts
import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  requestId: string;
  ip?: string;
}

export const requestContext = new AsyncLocalStorage<RequestContext>();
```

```ts request-context.middleware.ts
import { randomUUID } from 'node:crypto';
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { requestContext } from './request-context';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Aproveita o id do proxy, mas só se tiver cara de id
    const received = req.get('x-request-id');
    const requestId = received && /^[\w-]{8,64}$/.test(received) ? received : randomUUID();

    res.setHeader('x-request-id', requestId); // o suporte pede este número ao cliente
    requestContext.run({ requestId, ip: req.ip }, next);
  }
}
```

```ts app-logger.ts
import { ConsoleLogger } from '@nestjs/common';
import { requestContext } from './request-context';

export class AppLogger extends ConsoleLogger {
  constructor() {
    super({
      json: true,
      // Estes campos saem como [REDACTED], em qualquer nível do objeto
      redact: ['password', 'authorization', 'cookie', 'token', 'refreshToken'],
    });
  }

  protected getJsonLogObject(...args: Parameters<ConsoleLogger['getJsonLogObject']>) {
    // Toda linha escrita durante a requisição ganha o requestId e o ip
    return { ...super.getJsonLogObject(...args), ...requestContext.getStore() };
  }
}
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { AppLogger } from './app-logger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: new AppLogger() });
  await app.listen(3000);
}
void bootstrap();
```

```ts app.module.ts
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { RequestContextMiddleware } from './request-context.middleware';
import { SecurityEventsListener } from './security-events.listener';

@Module({
  providers: [SecurityEventsListener],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*path');
  }
}
```

Os seus services continuam usando o `Logger` de sempre. O id entra sozinho.

> [!atencao] O `redact` não lê dentro de textos
>
> Ele mascara **campos**. Em `logger.log('token: ' + token)`, o segredo vai inteiro para o log.

---

> [!dominio] Mais de um serviço?
>
> Use o cabeçalho padrão `traceparent`, da W3C. O OpenTelemetry cria e repassa sozinho, e o mesmo id liga os [logs e os traces](/conceitos/logs-metricas-e-traces).

## 3. Os eventos que importam

Os pacotes de [autenticação](/conceitos/autenticacao-no-nestjs) e [autorização](/conceitos/autorizacao-no-nestjs) já publicam os seus. Um listener leva tudo para o log:

```ts security-events.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { AuthenticationEvents } from '@nestjs/authentication';
import { AuthorizationEvents } from '@nestjs/authorization';

@Injectable()
export class SecurityEventsListener {
  private readonly logger = new Logger('Security');

  constructor(authentication: AuthenticationEvents, authorization: AuthorizationEvents) {
    authentication.events$.subscribe((event) => {
      if (event.type === 'refresh-token-reused') {
        this.logger.warn('refresh_token_reused', { userId: event.userId });
      }
      if (event.type === 'sign-in') {
        this.logger.log('login_succeeded', { userId: event.userId, method: event.method });
      }
    });

    authorization.events$.subscribe(({ user, policy, ability }) => {
      // Só o id: o evento traz o usuário e o recurso inteiros
      const userId = (user as { id: string } | null)?.id;
      this.logger.warn('access_denied', { userId, policy, ability });
    });
  }
}
```

Senha errada não gera evento no pacote. Registre você mesmo, no controller de login:

```ts
this.logger.warn('login_failed', { emailHash: hash(body.email) });
```

O hash permite contar tentativas na mesma conta sem espalhar o e-mail. Use um HMAC com chave: hash simples de e-mail se descobre por tentativa.

## O que vira alerta

| Sinal | Pode ser | Reação |
| --- | --- | --- |
| Muitos `login_failed` na mesma conta | Força bruta | Pedir o desafio |
| Um IP, muitas contas | Senhas vazadas de outro site | Bloquear o IP |
| `refresh_token_reused` | Token roubado | Encerrar tudo e avisar a pessoa |
| Muitos `access_denied` do mesmo usuário | Alguém testando ids | Investigar na hora |
| Pico de 429 ou de 500 | Ataque ou varredura | Conferir a origem |
| Ninguém mandou log na última hora | O log parou | Tratar como incidente |

> [!sim] Um bom alerta
>
> Diz o que houve, onde olhar e o que fazer. E é raro.

> [!nao] Um mau alerta
>
> Toca 50 vezes por dia. Em uma semana, ninguém mais abre.

## O que nunca vai para o log

- Senha, token, cookie, chave.
- Corpo inteiro da requisição.
- Dado pessoal que você não precisa: prefira o id.

E proteja o próprio log: acesso restrito, prazo de retenção e cópia fora do servidor. É a primeira coisa que um invasor tenta apagar.

## Critério de domínio

Este é o fechamento do módulo. Você domina o assunto quando a **mesma API** tem:

- **Autenticação:** token curto e [refresh rotativo](/conceitos/autenticacao-no-nestjs).
- **Autorização por recurso:** a regra está na [policy](/conceitos/autorizacao-no-nestjs), não só na rota.
- **Rate limit:** por [IP e por conta](/conceitos/rate-limiting-e-protecao-contra-bots) no login.
- **Auditoria:** toda ação sensível deixa [rastro](/conceitos/auditoria-no-nestjs).

---

> [!dominio] A prova final
>
> Entre com um usuário do tenant **beta** e peça um pedido do tenant **acme**. A resposta é 404, a negativa aparece na auditoria, e o log mostra um `access_denied` com o mesmo `requestId` que voltou na resposta.
