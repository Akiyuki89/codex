> [!definicao]
>
> São quatro configurações de borda, feitas uma vez para a API inteira. Três protegem, e uma acelera.

| Configuração | Pergunta que responde |
| --- | --- |
| **CORS** | Quais sites podem ler a minha API pelo navegador? |
| **Helmet** | Quais proteções o navegador deve ligar? |
| **Rate limit** | Quantas requisições cada cliente pode fazer? |
| **Compression** | A resposta pode viajar menor? |

## CORS

Por padrão, o navegador impede que o JavaScript de um site leia a resposta de outro. O CORS é a **autorização** para isso.

```ts
app.enableCors({
  origin: ['https://app.example.com'],
  credentials: true, // só se o front-end enviar cookies
});
```

> [!sim] Faça
>
> Liste os endereços do seu front-end, um por um.

> [!nao] Evite
>
> - `enableCors()` sem opções em API privada: libera para qualquer site.
> - `origin: true` com `credentials: true`: qualquer site age como o usuário logado.

---

> [!atencao] CORS não é autenticação
>
> Só o navegador respeita essa regra. O curl, o Postman e outros servidores chamam a API do mesmo jeito.

## Helmet

O **Helmet** é um pacote que envia cabeçalhos de segurança. Desde o Nest 12.1, o próprio framework faz isso, com os mesmos padrões do Helmet 8:

```ts
app.useSecurityHeaders();
```

Em versões anteriores, instale o pacote e use `app.use(helmet())`. Alguns dos cabeçalhos:

| Cabeçalho | Protege contra |
| --- | --- |
| `Content-Security-Policy` | Scripts de origem desconhecida |
| `Strict-Transport-Security` | Acesso sem HTTPS |
| `X-Frame-Options` | Sua página escondida dentro de outra |
| `X-Content-Type-Options` | O navegador adivinhar o tipo do arquivo |

## Rate limit

Limita as requisições por cliente em um período. Segura robôs, força bruta no login e aquele `useEffect` em loop infinito.

```bash
npm i @nestjs/throttler
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    // 100 requisições por minuto, por IP e por rota (ttl em milissegundos)
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
  ],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
```

```ts auth.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@Controller()
export class AuthController {
  // Mais rígido no login: 5 por minuto
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  login() {
    return { ok: true };
  }

  // Sem limite para o health check
  @SkipThrottle()
  @Get('health')
  health() {
    return { ok: true };
  }
}
```

Quem passa do limite recebe **429 Too Many Requests**, com o cabeçalho `Retry-After` dizendo quantos segundos esperar.

### Atrás de um proxy

Todos parecem ter o mesmo IP, o do proxy, e dividem o mesmo limite. Configure o `trust proxy` do Express com o endereço dele.

### Com várias instâncias

A contagem fica na memória de cada processo. Para um limite único, guarde-a no Redis.

## Compression

Comprime a resposta antes de enviar. JSON é texto repetitivo, então costuma encolher bastante.

> [!sim] De preferência, no proxy
>
> Nginx, CDN ou load balancer fazem isso sem gastar a CPU do Node. Se for o seu caso, não ligue na aplicação também.

Sem proxy, use o pacote `compression`:

```bash
npm i compression
npm i -D @types/compression
```

## Tudo junto

```ts main.ts
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useSecurityHeaders();
  app.enableCors({ origin: ['https://app.example.com'], credentials: true });
  app.set('trust proxy', 'loopback'); // proxy na mesma máquina
  app.use(compression());

  await app.listen(3000);
}
void bootstrap();
```

> [!sim] A ordem importa
>
> Os cabeçalhos de segurança vêm primeiro, para estarem em todas as respostas, inclusive nas de erro.
