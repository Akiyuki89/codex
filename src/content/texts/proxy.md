## Definição

> [!definicao]
>
> O **Proxy** (Procurador ou Representante) é um padrão que fornece um substituto ou “dublê” para outro objeto. Ele intercepta as chamadas destinadas a esse objeto principal para controlar o acesso a ele, economizar recursos ou adicionar camadas de segurança.

> [!analogia] A analogia do assistente executivo
>
> Imagine a CEO de uma empresa gigantesca. Você não pode simplesmente abrir a porta da sala dela a qualquer momento para fazer uma pergunta. Em vez disso, você fala com o assistente executivo (o Proxy).
>
> O assistente atende em nome do escritório. Se você faz uma pergunta simples cuja resposta ele já sabe, ele mesmo resolve na hora, poupando o tempo da chefe. Se você for um vendedor inconveniente, ele barra a sua entrada. Ele só vai “incomodar” e repassar o pedido para a CEO de verdade se o assunto for realmente essencial e você tiver autorização para isso.

---

Na programação, você usa um Proxy quando tem um objeto muito “pesado” ou sensível (como uma conexão cara com um banco de dados, ou um carregador de arquivos de vídeo gigantescos).

O resto do aplicativo acha que está conversando diretamente com o objeto real, mas está falando com o Proxy. O Proxy filtra as requisições, faz checagens e só “acorda” o objeto pesado se for estritamente necessário.

> [!sim] Por que ele é útil?
>
> - **Carregamento preguiçoso (lazy loading):** se um objeto exige muita memória para ser criado, o Proxy adia a criação dele até o exato segundo em que ele for de fato utilizado pelo aplicativo, deixando o software mais rápido ao abrir.
> - **Segurança e controle de acesso:** o Proxy pode verificar silenciosamente as credenciais de quem está fazendo o pedido, bloqueando acessos não autorizados antes mesmo de chegarem à área sensível do sistema.
> - **Uso de cache:** o Proxy pode memorizar a resposta de uma operação demorada. Se o sistema pedir a mesma coisa cinco minutos depois, o Proxy devolve a resposta salva instantaneamente, sem acionar o objeto real uma segunda vez.

## Código de exemplo

O **Proxy** implementa o mesmo contrato do serviço real, mas controla o acesso antes de delegar a chamada. Pode adicionar cache, autenticação, logs, rate limit ou lazy loading sem alterar o cliente.

- **Contrato:** `data-service.interface.ts`
- **Serviço real:** `real-data.service.ts`
- **Proxy:** `cached-data.proxy.ts`
- **Módulo:** `data.module.ts`
- **Cliente:** `report.service.ts`

```ts data-service.interface.ts
export interface DataService {
  fetch(id: number): Promise<string>;
}

export const DATA_SERVICE = Symbol('DATA_SERVICE');
```

```ts real-data.service.ts
import { Injectable } from '@nestjs/common';
import { DataService } from './data-service.interface';

@Injectable()
export class RealDataService implements DataService {
  async fetch(id: number): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 2000));

    return `Dados do registro ${id}`;
  }
}
```

```ts cached-data.proxy.ts
import { Injectable } from '@nestjs/common';
import { DataService } from './data-service.interface';
import { RealDataService } from './real-data.service';

@Injectable()
export class CachedDataProxy implements DataService {
  private readonly cache = new Map<number, string>();

  constructor(
    private readonly realService: RealDataService,
  ) {}

  async fetch(id: number): Promise<string> {
    const cached = this.cache.get(id);

    if (cached !== undefined) {
      return cached;
    }

    const result = await this.realService.fetch(id);

    this.cache.set(id, result);

    return result;
  }
}
```

```ts data.module.ts
import { Module } from '@nestjs/common';
import { CachedDataProxy } from './cached-data.proxy';
import { DATA_SERVICE } from './data-service.interface';
import { RealDataService } from './real-data.service';
import { ReportService } from './report.service';

@Module({
  providers: [
    RealDataService,
    CachedDataProxy,
    {
      provide: DATA_SERVICE,
      useExisting: CachedDataProxy,
    },
    ReportService,
  ],
  exports: [DATA_SERVICE, ReportService],
})
export class DataModule {}
```

```ts report.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { DATA_SERVICE, type DataService } from './data-service.interface';

@Injectable()
export class ReportService {
  constructor(
    @Inject(DATA_SERVICE)
    private readonly service: DataService,
  ) {}

  generate(id: number): Promise<string> {
    return this.service.fetch(id);
  }
}
```


### A essência do Proxy

```ts
const result = await proxy.fetch(42);
```

O cliente conhece apenas `DataService`. Ele não sabe se está usando o `RealDataService` ou o `CachedDataProxy`.

O proxy intercepta a chamada, verifica o cache e só acessa o serviço pesado quando necessário. Finalmente, alguém evita consultar o banco por esporte.

## Animação de exemplo

```animacao
proxy
```
