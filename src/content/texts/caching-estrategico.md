> [!definicao]
>
> **Caching estratégico** é decidir **o que** guardar, **em que camada**, **por quanto tempo** e **o que acontece quando vence**. O [cache no NestJS](/conceitos/cache-no-nestjs) mostra como ligar. Aqui, como não se machucar.

> [!analogia] A despensa e o mercado
>
> O sal fica no armário, a dois passos. O arroz, na despensa. O resto, no mercado.
>
> E se o arroz de vinte vizinhos acaba no mesmo dia, um vai ao mercado e traz para todos. Vinte carros na mesma rua não resolvem nada.

## Layered cache: em camadas

```fluxo
L1: memória do processo, microssegundos
L2: Redis, cerca de 1 ms
Origem: banco ou API, dezenas de ms
```

| | L1, memória | L2, Redis |
| --- | --- | --- |
| **Quem enxerga** | Só esta réplica | Todas |
| **Tamanho** | Pequeno, com limite | Grande |
| **Prazo** | Segundos | Minutos ou horas |
| **Guarde nela** | O pouco que é lido o tempo todo | O resto |

O prazo curto no L1 é proposital. Quando um dado muda, você apaga do Redis, mas **não alcança a memória das outras réplicas**. O prazo é o tempo máximo que elas mostram o valor antigo.

```bash
npm i @nestjs/cache-manager cache-manager @keyv/redis keyv cacheable
```

```ts short-memory.ts
import { CacheableMemory } from 'cacheable';

const L1_TTL = 5_000;

export class ShortMemory extends CacheableMemory {
  // Ignora o prazo pedido: na memória, nada passa de 5 s
  override set(key: string, value: unknown) {
    super.set(key, value, L1_TTL);
  }
}
```

```ts app.module.ts
import { createKeyv as createRedis } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Logger, Module } from '@nestjs/common';
import { Keyv } from 'keyv';
import { ShortMemory } from './short-memory';
import { ProductsModule } from './products.module';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => {
        const memory = new Keyv({ store: new ShortMemory({ lruSize: 5_000 }) });
        const redis = createRedis(process.env.REDIS_URL, { connectionTimeout: 500 });
        redis.on('error', (error) => new Logger('Cache').error(error));

        return { stores: [memory, redis] }; // procura nesta ordem
      },
    }),
    ProductsModule,
  ],
})
export class AppModule {}
```

> [!atencao] O prazo vale para todas as camadas
>
> O `cache-manager` grava o prazo do `wrap` no L1 **e** no L2. Sem o `ShortMemory`, um item de 5 minutos ficaria 5 minutos na memória, e as outras réplicas mostrariam o valor antigo durante todo esse tempo.

## Stampede: todos ao mesmo tempo

Um item muito acessado vence. No mesmo instante, 500 requisições não o encontram, e as 500 vão ao banco:

```animacao
cache-stampede
```

Três proteções, que se somam:

| Proteção | O que faz |
| --- | --- |
| **Single flight** | O primeiro busca, e os outros esperam o resultado dele |
| **Renovação antecipada** | Perto de vencer, devolve o valor atual e busca o novo por trás |
| **Prazo com sorteio** | Mil itens criados juntos não vencem juntos |

O `wrap` já faz a primeira **dentro do processo**. A segunda é o quarto parâmetro:

```ts products.service.ts
import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { ProductsRepository } from './products.repository';

const TTL = 5 * 60_000;

// Entre 90% e 110% do prazo
const jitter = (ttl: number) => Math.round(ttl * (0.9 + Math.random() * 0.2));

@Injectable()
export class ProductsService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly products: ProductsRepository,
  ) {}

  findOne(id: string) {
    return this.cache.wrap(
      `product:v1:${id}`,
      () => this.products.findOne(id),
      jitter(TTL),
      30_000, // faltando menos de 30 s, renova por trás
    );
  }

  async rename(id: string, name: string) {
    await this.products.rename(id, name);
    await this.cache.del(`product:v1:${id}`);
  }
}
```

Com dez réplicas, no pior caso, o banco recebe dez consultas, e não 500. Se até dez for demais, use uma [trava distribuída](/conceitos/agendamento-no-nestjs) na busca.

## Uma chave bem feita

A chave precisa conter **tudo o que muda a resposta**:

```text
product:v1:42
orders:v2:tenant-acme:user-7:page-1:status-paid
```

- **Quem é:** faltou o cliente na chave, e um vê os dados do outro.
- **Os filtros:** sempre na mesma ordem.
- **A versão:** mudou o formato do objeto? Troque `v1` por `v2`, e o antigo vence sozinho.

## O cache está ajudando?

Meça a **taxa de acerto**. Abaixo de 50%, ele provavelmente só atrapalha: cada erro custa a ida ao Redis **mais** a ida ao banco. Acompanhe também a memória do Redis e quantos itens ele descarta por falta de espaço.

## Erros comuns

### 1. Guardar o erro

A API caiu, você guardou a resposta vazia, e o problema dela agora dura o seu prazo inteiro. Não guarde falhas.

### 2. Não guardar o “não existe”

Um id que não existe vai ao banco **toda vez**. Guarde o vazio por poucos segundos.

### 3. Depender do cache para ficar de pé

Se o banco não aguenta a carga sem ele, um Redis reiniciado derruba tudo. Teste com o cache vazio.
