> [!definicao]
>
> **Cache** é guardar uma resposta pronta para não calcular ou buscar tudo de novo.

> [!analogia] A anotação na geladeira
>
> É mais rápido que ligar para perguntar. O problema é quando a informação muda e ninguém troca o papel.

```fluxo
Pedido chega
Está no cache?
Se não, busca no banco
Guarda e responde
```

Esse fluxo se chama **cache-aside** e resolve a maioria dos casos.

## Memória ou Redis?

| | Memória | Redis |
| --- | --- | --- |
| **Velocidade** | A maior: está no processo | Rápida, mas passa pela rede |
| **Várias instâncias** | Cada uma tem a sua cópia | Todas veem a mesma |
| **Reinício da API** | Perde tudo | Mantém |
| **Bom para** | Uma instância, dados que mudam pouco | Produção com réplicas |

## Configuração

```bash
npm i @nestjs/cache-manager cache-manager @keyv/redis
```

```ts app.module.ts
import { CacheModule } from '@nestjs/cache-manager';
import { Logger, Module } from '@nestjs/common';
import { createKeyv } from '@keyv/redis';
import { ProductsModule } from './products.module';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => {
        // Redis fora do ar? Desiste em meio segundo e segue sem cache
        const redis = createKeyv(process.env.REDIS_URL, { connectionTimeout: 500 });
        // Sem isso, uma queda do Redis derruba a aplicação
        redis.on('error', (error) => new Logger('Cache').error(error));

        return { stores: [redis], ttl: 60_000 }; // 1 minuto, em milissegundos
      },
    }),
    ProductsModule,
  ],
})
export class AppModule {}
```

> [!dominio] O cache pode cair, a API não
>
> Com essas duas proteções, se o Redis cair, os pedidos vão direto ao banco. Sem o `connectionTimeout`, eles ficam parados esperando a conexão voltar.

Para usar só a memória, troque tudo por `CacheModule.register({ isGlobal: true, ttl: 60_000 })`. O código dos services não muda.

> [!atencao] Sempre defina um `ttl`
>
> Ele é em **milissegundos**. Sem ele, o item nunca expira.

## Uso no service

```ts products.service.ts
import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly products: ProductsRepository,
  ) {}

  findOne(id: number) {
    // Devolve do cache ou executa a função e guarda o resultado
    return this.cache.wrap(`product:${id}`, () => this.products.findOne(id), 60_000);
  }

  async updatePrice(id: number, cents: number) {
    await this.products.updatePrice(id, cents); // 1º grava no banco
    await this.cache.del(`product:${id}`); // 2º apaga a cópia antiga
  }
}
```

## Invalidação — a parte difícil

```animacao
cache-desatualizado
```

| Estratégia | Como funciona | Quando usar |
| --- | --- | --- |
| **TTL** | Expira sozinho depois de um tempo | Sempre, como rede de segurança |
| **Apagar ao gravar** | O update remove a chave | Dado que precisa aparecer logo |
| **Versão na chave** | `products:v7:list`; mudou algo, vira `v8` | Listas com muitos filtros |

> [!sim] Apague depois do commit
>
> Se apagar antes, outra requisição pode ler o valor antigo do banco e guardar de novo.

> [!atencao] Lista também fica velha
>
> Mudou o produto 7? Ele também aparece em `products:list`. Apague as duas ou aceite o atraso do TTL.

## Cache da rota inteira

O `CacheInterceptor` guarda a resposta de rotas `GET` sem você escrever nada:

```ts
@Get('categories')
@UseInterceptors(CacheInterceptor)
@CacheTTL(300_000)
findCategories() {
  return this.categoriesService.findAll();
}
```

> [!nao] Nunca em rota com dados do usuário
>
> A chave é a URL. Em `GET /me`, o segundo usuário recebe os dados do primeiro.

## Erros comuns

### 1. Usar cache para esconder consulta lenta

Quando expira, todos sofrem. Primeiro, [melhore a consulta](/conceitos/performance-de-consultas-no-nestjs).

### 2. Chave incompleta

Faltou o idioma, o tenant ou a página? Alguém vai ver o dado errado.

### 3. Alterar o objeto que veio da memória

O cache em memória pode devolver o mesmo objeto. Copie antes de mudar.

### 4. Todos expirando juntos

Mil requisições chegam no mesmo instante e vão ao banco. O `wrap` junta as da mesma instância; variar um pouco o TTL evita que tudo vença junto.

## O que vale guardar?

> [!sim] Bom candidato
>
> - Lido muitas vezes, alterado poucas.
> - Caro de calcular.
> - Um minuto de atraso não faz mal.

> [!nao] Mau candidato
>
> - Saldo, estoque na hora da compra, permissão.
> - Dado diferente a cada requisição.
