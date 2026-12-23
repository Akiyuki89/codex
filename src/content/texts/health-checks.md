> [!definicao]
>
> **Health check** é uma rota que responde se a aplicação está bem. Quem pergunta é o orquestrador, a cada poucos segundos, e ele **age** conforme a resposta.

> [!analogia] O garçom
>
> Há duas perguntas diferentes: “ele está acordado?” e “ele pode pegar mais uma mesa?”.
>
> Quem está ocupado não precisa ir para o hospital. Só não deve receber mais mesas agora.

## Duas perguntas, duas consequências

| | Liveness | Readiness |
| --- | --- | --- |
| **Pergunta** | O processo está vivo? | Pode receber tráfego? |
| **Se falhar** | O container é **reiniciado** | Ele só **sai do balanceador** |
| **Verifica o banco?** | **Nunca** | Sim, o que for indispensável |

```animacao
liveness-com-banco
```

Reiniciar a API não conserta o banco. Se o liveness depende dele, uma oscilação de dez segundos vira **todos** os pods reiniciando juntos. É o **restart storm**.

## Na prática

```bash
npm i @nestjs/terminus
```

```ts health.controller.ts
import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { RedisHealthIndicator } from './redis.health';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
    private readonly redis: RedisHealthIndicator,
  ) {}

  @Get('live')
  @HealthCheck()
  live() {
    return this.health.check([]); // respondeu, está vivo
  }

  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      // Sem banco, não há o que atender
      () => this.database.pingCheck('database').withTimeout('1s'),
      // Sem cache fica lento, mas funciona: avisa e continua no ar
      () => this.redis.isHealthy('redis').degradedOnFailure(),
    ]);
  }
}
```

```ts redis.health.ts
import { Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import { Redis } from 'ioredis';

@Injectable()
export class RedisHealthIndicator {
  constructor(
    private readonly indicator: HealthIndicatorService,
    private readonly redis: Redis,
  ) {}

  isHealthy(key: string) {
    return this.indicator
      .check(key)
      .attempt(() => this.redis.ping())
      .withTimeout('500ms');
  }
}
```

```ts health.module.ts
import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { Redis } from 'ioredis';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './redis.health';

@Module({
  imports: [
    // Ao receber SIGTERM: responde 503 e ainda atende por 10 s
    TerminusModule.forRoot({ gracefulShutdownTimeoutMs: 10_000 }),
  ],
  controllers: [HealthController],
  providers: [
    RedisHealthIndicator,
    {
      provide: Redis,
      useFactory: () => {
        const redis = new Redis(process.env.REDIS_URL!, { maxRetriesPerRequest: 1 });
        redis.on('error', () => undefined); // o health check já conta esta história
        return redis;
      },
    },
  ],
})
export class HealthModule {}
```

O encerramento só funciona com `app.enableShutdownHooks()` no `main.ts`.

## No Kubernetes

```yaml
startupProbe: # dá tempo de iniciar: até 60 s
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 2
  failureThreshold: 30
livenessProbe:
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3
readinessProbe:
  httpGet: { path: /health/ready, port: 3000 }
  periodSeconds: 5
  timeoutSeconds: 2 # maior que o timeout das verificações
  failureThreshold: 2
```

E um `terminationGracePeriodSeconds` maior que os 10 segundos de despedida mais o tempo da requisição mais longa.

## O que entra no readiness

```ramos
Sem esta dependência, a API ainda serve para algo?
Não: entra, e a falha tira do ar
Sim: entra como degradada, ou fica de fora
É a API de um terceiro: fica de fora, use circuit breaker
```

> [!atencao] Se todos saem juntos, não sobra ninguém
>
> O banco é o mesmo para todas as réplicas. Quando ele oscila, **todas** ficam indisponíveis ao mesmo tempo. Por isso, exija duas ou três falhas seguidas, e não uma.

## Erros comuns

### 1. A verificação que pesa

Ela roda a cada 5 segundos, em cada pod. Um `SELECT 1` basta. Um `count(*)` na tabela de pedidos, não.

### 2. Contar demais para quem é de fora

A resposta mostra nomes e erros internos. Não publique essa rota na internet.

### 3. Exigir login

O orquestrador não tem token. Marque a rota como [pública](/conceitos/autenticacao-no-nestjs).
