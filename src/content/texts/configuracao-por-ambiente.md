> [!definicao]
>
> **Configuração por ambiente** é tudo o que muda entre desenvolvimento, homologação e produção: endereços, limites, chaves. O **código** é o mesmo em todos.

> [!analogia] A mesma receita, outra cozinha
>
> A receita do bolo não muda quando você muda de casa. O que muda é o forno, e você ajusta o botão.
>
> Se cada casa tem a sua receita, você testou um bolo e serviu outro.

## Uma imagem, vários ambientes

```animacao
mesma-imagem
```

Construa **uma vez** e promova a mesma imagem. Se cada ambiente tem o seu build, o que foi testado não é o que foi para o ar.

## O que é configuração

| É configuração | É código |
| --- | --- |
| Endereço do banco | O nome da tabela |
| Tamanho do pool | O algoritmo de senha |
| Nível do log | As regras de desconto |
| Chaves, que são [segredos](/conceitos/gestao-de-segredos-no-nestjs) | As rotas |

Teste rápido: eu poderia publicar o repositório agora, sem vazar nada? Se sim, a separação está certa.

## Validar ao iniciar

A variável que falta precisa derrubar o **deploy**, e não o primeiro cliente:

```ts env.ts
import { z } from 'zod';

const bool = z.enum(['true', 'false']).transform((value) => value === 'true');

export const envSchema = z
  .object({
    APP_ENV: z.enum(['development', 'test', 'staging', 'production']), // sem padrão
    PORT: z.coerce.number().int().default(3000),
    DATABASE_URL: z.url(),
    DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    SWAGGER_ENABLED: bool.default(false),
    PAYMENTS_URL: z.url(),
  })
  .refine(
    ({ APP_ENV, PAYMENTS_URL }) =>
      APP_ENV !== 'production' || PAYMENTS_URL.startsWith('https://'),
    { path: ['PAYMENTS_URL'], message: 'Em produção, use https' },
  );

export type Env = z.infer<typeof envSchema>;
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './env';
import { PaymentsClient } from './payments.client';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: process.env.APP_ENV === 'production', // lá, só variáveis reais
      validationSchema: envSchema,
    }),
  ],
  providers: [PaymentsClient],
})
export class AppModule {}
```

```ts payments.client.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from './env';

@Injectable()
export class PaymentsClient {
  readonly baseUrl: string;

  constructor(config: ConfigService<Env, true>) {
    this.baseUrl = config.get('PAYMENTS_URL', { infer: true });
  }
}
```

> [!atencao] O texto “false” é verdadeiro
>
> Toda variável chega como texto. `Boolean('false')` é `true`, e o `z.coerce.boolean()` faz a mesma coisa. Por isso o `bool` do exemplo compara o texto.

## Comportamento, não ambiente

> [!nao] Pergunta onde está
>
> `if (env === 'production') enableCache()`
>
> E em homologação? E no ambiente novo? A produção tem um caminho que ninguém testou.

> [!sim] Pergunta o que fazer
>
> `if (config.cacheEnabled) enableCache()`
>
> Cada ambiente escolhe, e qualquer um pode imitar a produção.

O `NODE_ENV` também confunde. Ele diz às **bibliotecas** se devem otimizar: use `production` também em homologação. Para saber **onde** você está, use outra variável, como `APP_ENV`.

## O que pode e o que não pode ser diferente

| Pode | Não deveria |
| --- | --- |
| Número de réplicas | A versão do banco |
| Tamanho das máquinas | O tipo do banco: SQLite aqui, Postgres lá |
| Dados, sempre fictícios fora da produção | O jeito de fazer deploy |
| Provedor em modo de teste | As migrations |

## Erros comuns

### 1. `.env` de produção no repositório

Apagar depois não resolve: ele está no histórico. Troque as chaves.

### 2. Um padrão perigoso

`DATABASE_URL ?? 'localhost'` faz a aplicação subir em produção, saudável, ligada a lugar nenhum. O que é obrigatório não tem padrão.

### 3. Homologação esquecida

Se ninguém confia nela, todos testam em produção. Trate a quebra dela como um defeito.
