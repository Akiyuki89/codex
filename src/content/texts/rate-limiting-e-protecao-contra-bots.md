> [!definicao]
>
> **Rate limiting** limita quantas vezes alguém pode fazer algo em um período. **Proteção contra bots** tenta descobrir se esse alguém é uma pessoa.

> [!analogia] A catraca e o segurança
>
> A catraca conta quantos passam. O segurança repara em quem está estranho. Você precisa dos dois.

A configuração básica do `@nestjs/throttler` está em [CORS, Helmet e rate limit](/conceitos/cors-helmet-rate-limit-e-compression). Aqui, o assunto é o que contar, onde contar e o que fazer quando contar não basta.

## Por quem contar?

| Contar por | Bom para | Fraqueza |
| --- | --- | --- |
| **IP** | Rotas públicas | Um escritório inteiro divide o mesmo; um robô usa milhares |
| **Conta (e-mail)** | Login e recuperação de senha | Alguém pode travar a conta de outra pessoa |
| **Usuário logado** | API em geral | Só vale depois do login |
| **Tenant** | SaaS: um cliente não derruba os outros | Precisa de limite por plano |

Escolha pelo risco, e combine. No login, o IP sozinho falha:

```animacao
limite-por-conta
```

## Login com três limites

```ts app.module.ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { minutes, normalizeIp, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller';
import { accountEmail, hasNoEmail } from './account-email';
import { RedisThrottlerStorage } from './redis-throttler.storage';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        storage: new RedisThrottlerStorage(process.env.REDIS_URL!),
        throttlers: [
          // Por IP, em todas as rotas
          { name: 'default', ttl: minutes(1), limit: 100 },
          // Por conta e IP: segura quem insiste na mesma conta
          {
            name: 'account',
            ttl: minutes(15),
            limit: 5,
            skipIf: hasNoEmail,
            getTracker: (req) => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
          },
          // Por conta, somando todos os IPs: segura o ataque espalhado
          {
            name: 'accountTotal',
            ttl: minutes(60),
            limit: 50,
            skipIf: hasNoEmail,
            getTracker: (req) => accountEmail(req),
          },
        ],
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
```

```ts account-email.ts
import type { ExecutionContext } from '@nestjs/common';

// O guard roda antes da validação: o e-mail ainda pode ser qualquer coisa
export function accountEmail(req: { body?: { email?: unknown } }): string {
  const email = req.body?.email;
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export const hasNoEmail = (context: ExecutionContext) =>
  !accountEmail(context.switchToHttp().getRequest());
```

> [!atencao] O limite por conta precisa de folga
>
> Se 5 erros travassem a conta para todos, qualquer pessoa trancaria a sua, de propósito. Por isso, o limite curto junta conta **e** IP, e o que soma todos os IPs é bem mais alto.

## Várias instâncias — conte no Redis

Na memória, cada instância tem a sua contagem. Com 4 réplicas, o limite de 5 vira até 20.

```bash
npm i redis
```

```ts redis-throttler.storage.ts
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { type ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import { createClient } from 'redis';

// Soma 1 e marca o prazo em um passo só: não há corrida entre instâncias
const SCRIPT = `
  local hits = redis.call('INCR', KEYS[1])
  if hits == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
  return { hits, redis.call('PTTL', KEYS[1]) }
`;

export class RedisThrottlerStorage implements ThrottlerStorage, OnModuleDestroy {
  private readonly logger = new Logger(RedisThrottlerStorage.name);
  private readonly memory = new ThrottlerStorageService();
  private readonly client;

  constructor(url: string) {
    // Sem fila: com o Redis fora, o comando falha na hora em vez de esperar
    this.client = createClient({ url, disableOfflineQueue: true });
    this.client.on('error', (error: Error) => this.logger.error(error.message));
    void this.client.connect().catch(() => undefined);
  }

  async increment(key: string, ttl: number, limit: number, block: number, name: string) {
    try {
      const reply = await this.client.eval(SCRIPT, {
        keys: [`throttle:${key}`],
        arguments: [String(ttl)],
      });
      const [hits, left] = reply as [number, number];
      const seconds = Math.ceil(left / 1000);
      return {
        totalHits: hits,
        timeToExpire: seconds,
        isBlocked: hits > limit,
        timeToBlockExpire: seconds,
      };
    } catch {
      // Redis fora: melhor contar por instância do que não contar
      return this.memory.increment(key, ttl, limit, block, name);
    }
  }

  onModuleDestroy() {
    this.client.destroy();
  }
}
```

Existe um pacote da comunidade para isso, o `@nest-lab/throttler-storage-redis`. A versão 1.2 ainda não declara suporte ao Nest 12.

## Como contar o tempo

| Algoritmo | Ideia | Característica |
| --- | --- | --- |
| **Janela fixa** | Zera a cada minuto | Simples; aceita o dobro na virada da janela |
| **Janela deslizante** | Olha sempre os últimos 60 segundos | Mais justa; guarda mais dados |
| **Token bucket** | Um balde que enche aos poucos | Aceita um pico curto e segura a média |

O `@nestjs/throttler` usa janela deslizante na memória. O exemplo com Redis usa janela fixa.

## Quando contar não basta

Um robô paciente fica abaixo de qualquer limite. A proteção vem em camadas, da mais barata para a mais cara:

| Camada | O que faz |
| --- | --- |
| **CDN / WAF** | Barra IPs conhecidos e volume, antes de chegar à API |
| **Rate limit** | Segura o excesso por IP, conta e tenant |
| **Desafio** | Pede uma prova de que é gente: Turnstile, reCAPTCHA |
| **Regra de negócio** | Máximo de 4 ingressos por CPF, e-mail confirmado |
| **Comportamento** | Repara em 300 cadastros com o mesmo padrão |

### Desafio com Turnstile

O navegador resolve o desafio e recebe um token. A API confere esse token com a Cloudflare:

```ts turnstile.guard.ts
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { Request } from 'express';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

@Injectable()
export class TurnstileGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.get('x-turnstile-token');

    if (!token || !(await this.verify(token, request.ip))) {
      throw new ForbiddenException('Confirme que você não é um robô');
    }
    return true;
  }

  private async verify(token: string, ip?: string) {
    try {
      const response = await fetch(VERIFY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          secret: process.env.TURNSTILE_SECRET,
          response: token,
          remoteip: ip,
        }),
        signal: AbortSignal.timeout(3_000),
      });
      const { success } = (await response.json()) as { success: boolean };
      return success;
    } catch {
      return false; // sem resposta da Cloudflare, não libera
    }
  }
}
```

O token vale por 5 minutos e serve para uma verificação. Conferir só no navegador não protege nada: o robô chama a API direto.

> [!sim] Peça o desafio só quando desconfiar
>
> Depois de 3 senhas erradas, ou em um cadastro suspeito. Em todo clique, você cansa as pessoas, e não os robôs.

## O que responder

- **429** com o tempo de espera: o cliente honesto sabe quando voltar. O Nest já envia, e o nome do limite entra no cabeçalho: `Retry-After` no `default`, `Retry-After-account` no `account`.
- **A mesma mensagem** para conta que existe e que não existe.
- **Registre o bloqueio:** muitos 429 no login são um sinal de ataque.

## Erros comuns

### 1. Esquecer o `trust proxy`

Todos chegam com o IP do proxy e dividem o mesmo limite. O primeiro robô bloqueia todo mundo.

### 2. Confiar no `X-Forwarded-For` de qualquer um

O atacante inventa um IP por requisição. Aceite o cabeçalho só do seu proxy.

### 3. Limitar por usuário cedo demais

O guard registrado no módulo raiz roda **antes** do login, e o `request.user` ainda não existe. Para contar por usuário ou tenant, registre-o depois da autenticação.

### 4. Um limite só para tudo

Buscar produtos e gerar um relatório não custam o mesmo. Rota cara merece limite menor.
