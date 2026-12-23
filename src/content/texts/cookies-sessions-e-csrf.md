> [!definicao]
>
> **Cookie** é um dado pequeno que o navegador guarda e devolve sozinho a cada requisição. **Sessão** é a memória do servidor sobre aquele usuário. **CSRF** é o ataque que se aproveita desse envio automático.

> [!analogia] O guarda-volumes
>
> O cookie é a ficha com um número. A sessão é o armário com as suas coisas. CSRF é alguém convencer você a entregar a ficha sem perceber.

## Cookies

Desde o Nest 12.1, ler e gravar cookies é nativo. Antes, era preciso o pacote `cookie-parser`.

```ts preferences.controller.ts
import { Body, Controller, Cookies, Get, Put, Res } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Controller('theme')
export class PreferencesController {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  @Get()
  read(@Cookies('theme') theme?: string) {
    return { theme: theme ?? 'light' };
  }

  @Put()
  save(@Body('theme') theme: string, @Res({ passthrough: true }) res: unknown) {
    this.adapterHost.httpAdapter.setCookie(res, 'theme', theme, {
      maxAge: 60 * 60 * 24 * 30, // 30 dias, em segundos
      sameSite: 'lax',
      secure: true,
    });
    return { theme };
  }
}
```

Em cookie de login, use sempre estas três opções:

| Opção | O que faz |
| --- | --- |
| `httpOnly` | O JavaScript da página não consegue ler. Um script malicioso não rouba o cookie. |
| `secure` | Só viaja por HTTPS. |
| `sameSite` | Limita o envio quando a requisição parte de outro site. `lax` é um bom padrão. |

> [!atencao] Segundos ou milissegundos?
>
> No `setCookie` do Nest, o `maxAge` é em **segundos**. No `res.cookie` do Express e no `express-session`, é em **milissegundos**.

## Sessions

O navegador guarda só um identificador. Os dados ficam no servidor:

```fluxo
Login correto
Servidor cria a sessão
Cookie leva só o ID
Próxima requisição encontra a sessão
```

```bash
npm i express-session connect-redis redis
npm i -D @types/express-session
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { RedisStore } from 'connect-redis';
import session from 'express-session';
import { createClient } from 'redis';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const client = createClient({ url: process.env.REDIS_URL });
  await client.connect();

  app.enableCsrfProtection();
  app.use(
    session({
      store: new RedisStore({ client }),
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false, // não cria sessão para visitante
      cookie: {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000, // 1 hora, em milissegundos
      },
    }),
  );

  await app.listen(3000);
}
void bootstrap();
```

```ts auth.controller.ts
import { Body, Controller, Get, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

declare module 'express-session' {
  interface SessionData {
    userId: number;
  }
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const user = await this.authService.validate(dto);
    if (!user) throw new UnauthorizedException();

    // Troca o ID no login, para ninguém reaproveitar um ID antigo
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => (error ? reject(error) : resolve()));
    });
    req.session.userId = user.id;

    return { id: user.id };
  }

  @Get('me')
  me(@Req() req: Request) {
    if (!req.session.userId) throw new UnauthorizedException();
    return { id: req.session.userId };
  }

  @Post('logout')
  async logout(@Req() req: Request) {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => (error ? reject(error) : resolve()));
    });
    return { ok: true };
  }
}
```

> [!nao] Não use a memória em produção
>
> Sem `store`, as sessões ficam na memória do processo: somem a cada deploy, não são compartilhadas entre instâncias e vazam memória.

Atrás de um proxy, configure também o `trust proxy`. Sem ele, o cookie `secure` não é enviado.

## Sessão ou JWT?

| | Sessão | JWT |
| --- | --- | --- |
| **Onde ficam os dados** | No servidor | No próprio token |
| **Encerrar o acesso na hora** | Fácil: apague a sessão | Difícil: ele vale até expirar |
| **Consulta a cada requisição** | Sim, no Redis | Não |
| **Bom para** | Site com login no navegador | App, API entre serviços |

## CSRF

Você está logado no banco e abre outro site. Esse site dispara um formulário para o banco, e o navegador envia o seu cookie junto.

```animacao
csrf
```

O Nest 12.1 trouxe a proteção pronta:

```ts
app.enableCsrfProtection({
  trustedOrigins: ['https://admin.example.com'], // outros front-ends seus
});
```

Ela lê cabeçalhos que o navegador envia (`Sec-Fetch-Site` e `Origin`) e responde **403** quando a requisição vem de outro site. Não exige token nem mudança no front-end.

## Quando a proteção se aplica

> [!sim] Precisa
>
> - O navegador se autentica por **cookie**, seja com sessão ou com JWT dentro do cookie.

> [!nao] Não precisa
>
> - O token vai no cabeçalho `Authorization`, colocado pelo seu código.
> - Quem chama é um app ou outro servidor.

---

> [!atencao] `GET` não é verificado
>
> Nunca mude dados em uma rota `GET`. E uma origem liberada no CORS não é confiável automaticamente aqui: inclua também em `trustedOrigins`.

## Erros comuns

### 1. Guardar dado sensível no cookie

O usuário consegue ler. Guarde só um identificador.

### 2. Esquecer o `httpOnly` no login

Qualquer script injetado na página leva a sessão embora.

### 3. Achar que `sameSite` resolve tudo

Ele ajuda, mas subdomínios contam como o mesmo site. Use junto com a proteção contra CSRF.

### 4. Desligar a proteção por causa de um webhook

Use a opção `exclude` só para aquela rota.
