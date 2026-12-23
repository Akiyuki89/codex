## Como o NestJS usa o Redis

O NestJS, um framework Node.js para construir aplicações de servidor eficientes e escaláveis, integra-se ao Redis por meio do seu sistema de módulos e injeção de dependência.

Geralmente, usa-se um pacote da comunidade, como o `@nestjs-modules/ioredis`. Ele configura um cliente, neste caso o `ioredis`, e o disponibiliza dentro do contêiner de injeção de dependência do NestJS.

```fluxo
RedisModule
Contêiner do NestJS
CacheService
```

## Instalação

```bash
npm install @nestjs-modules/ioredis ioredis
```

## Módulo e serviço

O módulo principal configura a conexão, e o serviço recebe o cliente com `@InjectRedis()`.

```ts app.module.ts
import { Module } from '@nestjs/common';
import { RedisModule } from '@nestjs-modules/ioredis';
import { AppController } from './app.controller';
import { CacheService } from './cache.service';

@Module({
  imports: [
    RedisModule.forRoot({
      type: 'single',
      url: 'redis://localhost:6379',
    }),
  ],
  controllers: [AppController],
  providers: [CacheService],
})
export class AppModule {}
```

```ts cache.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import { Redis } from 'ioredis';

@Injectable()
export class CacheService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async set(key: string, value: string): Promise<void> {
    await this.redis.set(key, value, 'EX', 3600); // Expira em 1 hora
  }
}
```
