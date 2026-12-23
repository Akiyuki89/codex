> [!definicao]
>
> **Dynamic module** é um módulo que recebe **configuração** de quem o importa. Em vez de uma lista fixa de providers, uma função devolve a lista pronta.

> [!analogia] A máquina de café
>
> A máquina é a mesma em toda loja. Quem instala escolhe a voltagem e o tamanho do copo.
>
> Ninguém abre a máquina para isso. Há um painel do lado de fora.

## O problema

```animacao
modulo-com-configuracao
```

Você já usa vários: `TypeOrmModule.forRoot(...)`, `ConfigModule.forRoot(...)`. Agora é a vez de escrever um.

## Os nomes, por convenção

| Método | Quer dizer |
| --- | --- |
| `forRoot` | Configura **uma vez**, para a aplicação toda |
| `forFeature` | Usa o que o `forRoot` montou, com um recorte para **este** módulo |
| `register` | Configura só para quem está importando |
| `...Async` | O mesmo, mas a configuração vem da injeção |

É convenção, não regra do framework. Siga, porque é o que todos esperam.

## Na prática

Um módulo de SMS que serve a qualquer projeto. O `ConfigurableModuleBuilder` escreve a parte repetitiva, inclusive a versão assíncrona:

```ts sms.definition.ts
import { ConfigurableModuleBuilder } from '@nestjs/common';

export interface SmsOptions {
  baseUrl: string;
  apiKey: string;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN: SMS_OPTIONS } =
  new ConfigurableModuleBuilder<SmsOptions>()
    .setClassMethodName('forRoot') // cria forRoot e forRootAsync
    .build();
```

```ts sms.client.ts
import { Inject, Injectable } from '@nestjs/common';
import { SMS_OPTIONS, type SmsOptions } from './sms.definition';

@Injectable()
export class SmsClient {
  constructor(@Inject(SMS_OPTIONS) private readonly options: SmsOptions) {}

  async send(from: string, to: string, text: string) {
    const response = await fetch(`${this.options.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${this.options.apiKey}`,
      },
      body: JSON.stringify({ from, to, text }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error(`SMS: ${response.status}`);
  }
}
```

```ts sms.module.ts
import { type DynamicModule, Inject, Module } from '@nestjs/common';
import { SmsClient } from './sms.client';
import { ConfigurableModuleClass } from './sms.definition';

export const smsSenderToken = (name: string) => `SMS_SENDER_${name}`;
export const InjectSmsSender = (name: string) => Inject(smsSenderToken(name));

export interface SmsSender {
  send(to: string, text: string): Promise<void>;
}

@Module({ providers: [SmsClient], exports: [SmsClient] })
export class SmsModule extends ConfigurableModuleClass {
  // Um remetente com nome, para o módulo que pediu
  static forFeature(name: string): DynamicModule {
    const token = smsSenderToken(name);

    return {
      module: SmsFeatureModule,
      providers: [
        {
          provide: token,
          inject: [SmsClient],
          useFactory: (client: SmsClient): SmsSender => ({
            send: (to, text) => client.send(name, to, text),
          }),
        },
      ],
      exports: [token],
    };
  }
}

@Module({})
class SmsFeatureModule {}
```

O `forFeature` precisa enxergar o `SmsClient`. Por isso, o `forRoot` entra como **global**, no módulo raiz:

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AlertsModule } from './alerts.module';
import { SmsModule } from './sms.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    {
      // A configuração vem do ConfigService, quando ele estiver pronto
      ...SmsModule.forRootAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          baseUrl: config.getOrThrow('SMS_URL'),
          apiKey: config.getOrThrow('SMS_API_KEY'),
        }),
      }),
      global: true,
    },
    AlertsModule,
  ],
})
export class AppModule {}
```

```ts alerts.module.ts
import { Injectable, Module } from '@nestjs/common';
import { InjectSmsSender, SmsModule, type SmsSender } from './sms.module';

@Injectable()
export class AlertsService {
  constructor(@InjectSmsSender('alertas') private readonly sms: SmsSender) {}

  warn(to: string) {
    return this.sms.send(to, 'Servidor fora do ar');
  }
}

@Module({
  imports: [SmsModule.forFeature('alertas')],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
```

Se faltar `SMS_API_KEY`, a aplicação **não sobe**. É o que você quer: descobrir no deploy, e não no primeiro alerta.

> [!atencao] Cada chamada cria outro módulo
>
> Importar `SmsModule.forRoot({...})` em dois lugares cria **dois** clientes, mesmo com opções iguais. Chame uma vez, e reutilize.

## Preciso disso?

| Situação | Escolha |
| --- | --- |
| Só um lugar usa, sem opções | Módulo comum |
| Muda só por ambiente | Módulo comum com `ConfigService` |
| Vários projetos, ou várias configurações no mesmo | Dynamic module |

## Erros comuns

### 1. Ler `process.env` dentro do módulo

Ele deixa de ser configurável, e o teste precisa mexer no ambiente. Receba por opção.

### 2. Tudo global

Fica fácil de usar e difícil de entender de onde vem. Reserve para log, configuração e conexões.

### 3. Token como texto solto

Um `'SMS'` em dois pacotes colide em silêncio. Use `Symbol` ou uma função que monta o nome, como no exemplo.
