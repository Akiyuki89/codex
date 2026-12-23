> [!definicao]
>
> **Autenticação** responde a uma pergunta só: **quem é?** O que a pessoa pode fazer é outro assunto, a [autorização](/conceitos/autorizacao-no-nestjs).

> [!analogia] A recepção do prédio
>
> Você mostra o documento uma vez e recebe um crachá. Dali em diante, mostra só o crachá.

## As opções

| Opção | O que é | Bom para |
| --- | --- | --- |
| **Session** | O servidor guarda o login; o navegador leva só um cookie | Site com back-end próprio |
| **JWT** | Um token assinado, que a API confere sem ir ao banco | App móvel, várias APIs |
| **OAuth2 / OIDC** | Outro serviço confirma quem é a pessoa | “Entrar com Google” |
| **SSO** | Um login só para vários sistemas, geralmente com OIDC ou SAML | Empresas |

> [!atencao] JWT não é automaticamente mais seguro que session
>
> A session você apaga, e o acesso acaba na hora. O JWT vale até expirar, mesmo roubado. Para um site comum, a session costuma ser a escolha mais simples.

## Access token e refresh token

Se o JWT dura muito, um roubo dura muito. Se dura pouco, a pessoa faz login toda hora. A saída são **dois tokens**:

| | Access token | Refresh token |
| --- | --- | --- |
| **Serve para** | Chamar a API | Pedir um access token novo |
| **Dura** | Minutos | Dias |
| **Formato** | JWT | Texto aleatório, sem significado |
| **No servidor** | Nada guardado | Só o hash, para poder cancelar |

```animacao
refresh-token-roubado
```

## No Nest

Desde o Nest 12 existe o pacote oficial `@nestjs/authentication`. Ele já traz hash de senha, tokens, rotação e login com Google.

```bash
npm i @nestjs/authentication
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthModule } from './auth.module';

@Module({
  imports: [
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: {
          key: process.env.JWT_SECRET!, // gere com: openssl rand -base64 32
          issuer: 'https://api.example.com', // quem emite
          audience: 'app', // para quem é
          ttl: '15m',
        },
        refreshToken: { ttl: '30d', absoluteTtl: '90d' },
      }),
    }),
    AuthModule,
  ],
})
export class AppModule {}
```

```ts jwt-auth.provider.ts
import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { type User, UsersRepository } from './users.repository';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  // Só roda depois que o token foi conferido.
  // Devolver null (conta apagada ou bloqueada) recusa o acesso.
  validate({ sub }: JwtClaims) {
    return sub ? this.users.findById(sub) : null;
  }
}
```

```ts tokens.controller.ts
import { Body, Controller, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, Public, TokenService } from '@nestjs/authentication';
import { SignInDto } from './sign-in.dto';
import { UsersRepository } from './users.repository';

@Public() // estas rotas não exigem login
@Controller('auth/token')
export class TokensController {
  constructor(
    private readonly users: UsersRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  @Post()
  @HttpCode(200)
  async signIn(@Body() body: SignInDto) {
    const found = await this.users.findCredentials(body.email);
    // Sem conta, compara com um hash falso: a resposta leva o mesmo tempo
    const valid = await this.hasher.verify(body.password, found?.passwordHash);

    if (!found || !valid) throw new UnauthorizedException('E-mail ou senha inválidos');
    return this.tokens.issue(found.id, { method: 'password' });
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.tokens.refresh(refreshToken); // gasta o antigo e devolve um par novo
  }
}
```

```ts me.controller.ts
import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from './users.repository';

@Controller('me')
export class MeController {
  @Get()
  me(@CurrentUser() user: User) {
    return user;
  }
}
```

```ts auth.module.ts
import { Module } from '@nestjs/common';
import { JwtAuth } from './jwt-auth.provider';
import { MeController } from './me.controller';
import { TokensController } from './tokens.controller';
import { UsersRepository } from './users.repository';

@Module({
  controllers: [TokensController, MeController],
  providers: [JwtAuth, UsersRepository],
})
export class AuthModule {}
```

O módulo registra um guard global: **toda rota passa a exigir login**, menos as marcadas com `@Public()`. Esquecer o decorator deixa a rota fechada, não aberta.

> [!atencao] Em produção, guarde os tokens no banco
>
> Por padrão, os refresh tokens ficam na memória. Com `NODE_ENV=production`, a aplicação nem sobe até você registrar um `RefreshTokenStore` ligado ao seu banco.

---

> [!dominio] Em versões anteriores ao Nest 12
>
> Use `@nestjs/jwt` para assinar e conferir os tokens, e escreva o seu [guard](/conceitos/guards-do-nestjs). A rotação do refresh token fica por sua conta.

## O que conferir em um JWT

O pacote já confere tudo isso. Se escrever o seu, não pule nenhum:

| Item | Pergunta | Se pular |
| --- | --- | --- |
| **Assinatura** | Fui eu que emiti? | Qualquer um inventa um token |
| **`iss`** | Veio do emissor certo? | Vale o token de outro sistema |
| **`aud`** | É para esta API? | Vale o token de outro aplicativo |
| **`exp`** | Ainda está no prazo? | Um token roubado vale para sempre |
| **`alg`** | É o algoritmo que eu escolhi? | O atacante escolhe um mais fraco, ou nenhum |

> [!nao] Não deixe o token escolher o algoritmo
>
> O `alg` vem dentro do próprio token, escrito por quem o enviou. A lista de algoritmos aceitos fica fixa no servidor.

---

> [!atencao] JWT é assinado, não é secreto
>
> Qualquer pessoa com o token lê o conteúdo. Nada de senha, CPF ou segredo ali dentro.

## Como cuidar do refresh token

Trate-o como uma senha: quem tem o refresh token tem a conta.

- **Rotação:** cada um serve uma vez. Usou, recebe outro.
- **Detecção de reuso:** um token já gasto voltou? Existem duas cópias. A família inteira é cancelada.
- **Revogação:** sair da conta, ou trocar a senha, cancela os tokens.
- **Armazenamento:** no servidor, só o hash. No navegador, em [cookie `HttpOnly`](/conceitos/cookies-sessions-e-csrf), nunca no `localStorage`.

## Entrar com Google — OAuth2 e OIDC

> [!definicao]
>
> - **OAuth2** é **autorização**: deixa um app acessar algo seu em outro serviço.
> - **OIDC** é a camada de **identidade** sobre ele: informa quem você é, em um ID token assinado.

```fluxo
Botão “Entrar com Google”
Login no Google
Google devolve um código
API troca o código pelo ID token
API cria a session
```

```ts oidc.controller.ts
import { Controller, Get, Param, Query, Redirect } from '@nestjs/common';
import { OidcService, Public } from '@nestjs/authentication';

@Public()
@Controller('auth/oidc')
export class OidcController {
  constructor(private readonly oidc: OidcService) {}

  @Get(':provider/login')
  @Redirect()
  login(@Param('provider') provider: string) {
    return this.oidc.start(provider); // cuida de state, nonce e PKCE
  }

  @Get(':provider/callback')
  @Redirect()
  callback(@Param('provider') provider: string, @Query() query: Record<string, string>) {
    return this.oidc.finish(provider, query);
  }
}
```

```ts account-linker.ts
import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthenticationRegistry, OidcAccountResolver, type OidcProfile } from '@nestjs/authentication';
import { UsersRepository } from './users.repository';

@Injectable()
export class AccountLinker extends OidcAccountResolver {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('oidc', this);
  }

  async resolveUser({ provider, subject, email, emailVerified }: OidcProfile) {
    // O subject é o id fixo no Google. O e-mail pode mudar.
    const linked = await this.users.findByIdentity(provider, subject);
    if (linked) return linked;

    if (!email || !emailVerified) return null; // 403
    if (await this.users.findCredentials(email)) {
      throw new ForbiddenException('Entre com a senha e conecte o Google na sua conta');
    }
    return this.users.createFromIdentity(email, provider, subject);
  }
}
```

```ts app.module.ts
// Dentro do useFactory do AuthenticationModule
oidc: {
  callbackUrl: `${process.env.APP_URL}/auth/oidc/:provider/callback`,
  providers: {
    google: google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  },
},
```

O login termina em uma session com cookie. Por isso, registre também um `SessionCookieProvider`, do mesmo jeito que o `JwtAuth`.

> [!atencao] Não junte contas só porque o e-mail é igual
>
> Alguém pode ter criado antes uma conta com o e-mail da vítima. Quando ela entrar com o Google, os dois dividem a conta.

## Erros comuns

### 1. Guardar a senha sem hash próprio

SHA-256 e MD5 são rápidos demais. Use scrypt, argon2 ou bcrypt. O `PasswordHasher` usa scrypt.

### 2. Contar o que estava errado

“Senha incorreta” confirma que o e-mail existe. Responda sempre a mesma frase.

### 3. Colocar as permissões no token

A pessoa perde o cargo, mas o token continua dizendo que ela é admin. Leve só o id e busque o resto.

### 4. Login sem limite de tentativas

É convite para força bruta. Veja [rate limiting](/conceitos/rate-limiting-e-protecao-contra-bots).
