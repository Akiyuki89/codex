> [!definicao]
>
> **Feature flag** é uma chave que liga e desliga uma função **sem deploy**. **Rollout** é ligar aos poucos: 1%, 10%, 50%, todos, olhando os números a cada passo.

> [!analogia] A torneira do chuveiro
>
> Ninguém abre tudo e entra. Você abre um pouco, testa com a mão, e só então aumenta.
>
> Se queimar, fecha na hora. Não precisa chamar o encanador.

## Deploy não é lançamento

| | Deploy | Release |
| --- | --- | --- |
| **O que muda** | O código chega ao servidor | O usuário passa a ver |
| **Quem decide** | Engenharia | Produto e engenharia |
| **Voltar atrás** | Minutos | Um clique |

Separar os dois permite publicar código incompleto, **desligado**, e testar em produção só com a equipe.

## Os tipos, e quanto cada um vive

| Tipo | Serve para | Dura |
| --- | --- | --- |
| **Release** | Lançar aos poucos | Semanas. Depois, **apague** |
| **Kill switch** | Desligar o que está dando problema | Para sempre |
| **Experimento** | [Teste A/B](/conceitos/a-b-testing) | Até o resultado |
| **Permissão** | Liberar por plano ou cliente | Para sempre. É regra de negócio |

## Rollout por porcentagem

O usuário não pode ver a função nova em uma tela e a antiga na seguinte. Por isso, a decisão não é um sorteio. É uma **conta** com o id dele, que dá sempre o mesmo resultado:

```animacao
rollout-gradual
```

```ts flags.service.ts
import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { FlagsStore } from './flags.store';

export interface Flag {
  enabled: boolean;
  percentage: number; // de 0 a 100
  allowList: string[]; // a equipe entra primeiro
}

@Injectable()
export class FlagsService {
  constructor(private readonly store: FlagsStore) {}

  isEnabled(name: string, userId: string): boolean {
    const flag = this.store.get(name);
    if (!flag?.enabled) return false; // desconhecida ou desligada: caminho antigo
    if (flag.allowList.includes(userId)) return true;

    return this.bucket(name, userId) < flag.percentage;
  }

  // De 0 a 99,99. O nome entra na conta: os 5% de uma flag não são sempre os mesmos
  private bucket(name: string, userId: string) {
    const hash = createHash('sha256').update(`${name}:${userId}`).digest();

    return (hash.readUInt32BE(0) % 10_000) / 100;
  }
}
```

```ts flags.store.ts
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import type { Flag } from './flags.service';

@Injectable()
export class FlagsStore implements OnModuleInit {
  private readonly logger = new Logger(FlagsStore.name);
  private flags = new Map<string, Flag>();

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.refresh();
  }

  get(name: string) {
    return this.flags.get(name); // memória: não custa nada no hot path
  }

  // Mudou no banco? Vale em até 10 segundos, em todas as réplicas
  @Interval(10_000)
  async refresh() {
    try {
      const rows: ({ name: string } & Flag)[] = await this.dataSource.query(
        'SELECT name, enabled, percentage, allow_list AS "allowList" FROM feature_flags',
      );
      this.flags = new Map(rows.map(({ name, ...flag }) => [name, flag]));
    } catch (error) {
      // Banco fora: continua com o último valor conhecido
      this.logger.error('Falha ao atualizar as flags', (error as Error).stack);
    }
  }
}
```

```ts checkout.controller.ts
import { Controller, Param, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { FlagsService } from './flags.service';

@Controller('checkout')
export class CheckoutController {
  constructor(
    private readonly flags: FlagsService,
    private readonly checkout: CheckoutService,
  ) {}

  @Post(':userId')
  create(@Param('userId') userId: string) {
    // Um lugar só decide. O resto do código não conhece a flag
    return this.flags.isEnabled('new-checkout', userId)
      ? this.checkout.createV2(userId)
      : this.checkout.createV1(userId);
  }
}
```

Quando as regras crescerem, use um serviço pronto, como Unleash, LaunchDarkly ou Flagsmith. O **OpenFeature** é uma interface comum entre eles, com SDK para o Nest: trocar de fornecedor não mexe no seu código.

## Um rollout seguro

```fluxo
Equipe
1%: há erros novos?
10%: o p99 mudou?
50%: o banco aguenta?
100%
Apague a flag
```

Combine **antes** o que faz você voltar: “se a taxa de erro passar de 1%, desligue”. Na hora do problema, ninguém deveria estar discutindo o critério.

E compare **quem tem** com **quem não tem**, no mesmo período. Comparar com ontem mistura a flag com o dia da semana.

> [!atencao] A flag não desfaz o banco
>
> Se a versão nova grava em outro formato, desligar não apaga o que ela já gravou. O código antigo precisa conseguir ler. Primeiro, mude o banco de um jeito compatível. Depois, ligue.

## Erros comuns

### 1. Flag eterna

Cada uma dobra os caminhos do código. Dez são mais de mil combinações, e ninguém testa todas. Crie já com a data de remoção.

### 2. Só testar ligada

O caminho antigo é o seu plano de volta. Se ele quebrou, não há volta.

### 3. Flag no lugar de permissão

Quem esconde o botão não protege a rota. [Autorização](/conceitos/autorizacao-no-nestjs) é outra coisa.

---

> [!dominio] Critério de domínio
>
> Escolha uma rota da sua API e:
>
> - execute um **teste de carga** e anote o p99, o erro e o custo;
> - encontre o **primeiro** gargalo real, com uma prova;
> - aplique **uma** mudança;
> - meça de novo.
>
> Você dominou o módulo quando conseguir mostrar o ganho no p99 sem piorar o erro nem dobrar a conta.
