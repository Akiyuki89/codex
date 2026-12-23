> [!definicao]
>
> No NestJS, o **versionamento de API** serve para fazer mudanças que quebram o contrato sem destruir os clientes antigos.

Em aplicações HTTP, o framework tem quatro tipos: **URI**, **Header**, **Media Type** e **Custom**. O mecanismo é o mesmo. O que muda é **onde a versão é lida na requisição**.

## Visão rápida

| Tipo | Onde fica a versão | Exemplo |
| --- | --- | --- |
| **URI** | Na própria rota | `GET /v2/users` |
| **Header** | Em um header customizado | `X-API-Version: 2` |
| **Media Type** | No header `Accept` | `Accept: application/json;v=2` |
| **Custom** | Onde você quiser, com uma função `extractor` | Um subdomínio, por exemplo |

A configuração fica no `main.ts`, antes do `app.listen()`.

### URI Versioning

O Nest coloca a versão na URL com o prefixo `v`, por padrão. Ela entra depois do prefixo global e antes da rota do controller.

```ts
app.enableVersioning({
  type: VersioningType.URI,
});
```

### Header Versioning

A URL continua igual, e o header escolhido carrega a versão.

```ts
app.enableVersioning({
  type: VersioningType.HEADER,
  header: 'X-API-Version',
});
```

### Media Type Versioning

O Nest lê a versão em um par chave-valor no `Accept`, como `application/json;v=2`.

```ts
app.enableVersioning({
  type: VersioningType.MEDIA_TYPE,
  key: 'v=',
});
```

## Como declarar as versões nas rotas

Você pode versionar o controller inteiro, uma rota específica ou várias versões ao mesmo tempo. Também pode marcar algo como neutro.

```ts controller-inteiro.ts
import { Controller, Get } from '@nestjs/common';

@Controller({
  path: 'users',
  version: '1',
})
export class UsersV1Controller {
  @Get()
  findAll() {
    return ['user v1'];
  }
}
```

```ts rota-especifica.ts
import { Controller, Get, Version } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Version('1')
  @Get()
  findAllV1() {
    return ['user v1'];
  }

  @Version('2')
  @Get()
  findAllV2() {
    return ['user v2'];
  }
}
```

```ts varias-versoes.ts
import { Controller, Get } from '@nestjs/common';

@Controller({
  path: 'users',
  version: ['1', '2'],
})
export class UsersController {
  @Get()
  findAll() {
    return ['serve v1 e v2'];
  }
}
```

```ts versao-neutra.ts
import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';

@Controller({
  path: 'health',
  version: VERSION_NEUTRAL,
})
export class HealthController {
  @Get()
  check() {
    return { ok: true };
  }
}
```

- **Controller inteiro:** todas as rotas dele ficam na mesma versão.
- **Rota específica:** a versão da rota substitui a do controller.
- **Várias versões:** um array atende mais de uma versão com o mesmo código.
- **Versão neutra:** com header ou media type, responde a qualquer versão. Com URI, a rota fica sem versão na URL (`/health`).

## Qual a diferença real?

### URI

Eu usaria **quase sempre**, em API REST pública tradicional.

> [!sim] Vantagens
>
> - Mais simples de entender.
> - Mais fácil de testar no navegador, no Postman e no curl.
> - Mais fácil para gateway, proxy, cache, logs e documentação.
> - Ótima para times grandes e integrações externas.

> [!nao] Desvantagens
>
> - “Polui” a URL com a versão.
> - A rota muda de fato quando a versão muda.

### Header

Eu usaria em **API interna entre sistemas**, ou para tirar a versão da URL por decisão arquitetural.

> [!sim] Vantagens
>
> - Mantém a URL limpa.
> - Dá mais flexibilidade de negociação, sem mudar o path.
> - Pode ser interessante em ambientes internos controlados.

> [!nao] Desvantagens
>
> - Mais chato de debugar.
> - O consumidor precisa lembrar de mandar o header.
> - Documentação e testes manuais ficam menos óbvios.
> - Caches e ferramentas intermediárias precisam estar bem configurados.

### Media Type

Eu usaria **só com uma razão arquitetural forte** e um ecossistema maduro para isso. Na maioria dos projetos, é refinamento demais para problema de menos.

> [!sim] Vantagens
>
> - É a abordagem mais “purista” em termos de content negotiation.
> - Faz sentido quando a versão é parte da representação do recurso.

> [!nao] Desvantagens
>
> - É a mais esquisita para a maioria dos times.
> - Mais difícil de explicar para front-end, mobile, parceiros e suporte.
> - Menos amigável para testes manuais.
> - Costuma gerar mais confusão operacional do que benefício em APIs comuns.

## Minha recomendação prática

| Cenário | Escolha | Como fica |
| --- | --- | --- |
| **API REST pública ou BFF** | URI | `/api/v1/users` |
| **API interna muito controlada** | Header | `X-API-Version: 2` |
| **Content negotiation específica** | Media Type | `Accept: application/vnd.myapp+json;v=2` |

A URI é a mais previsível, a mais fácil de operar e a menos sujeita a erro humano. O ser humano já consegue estragar coisa demais sem precisar esconder a versão em header.

## Exemplo completo com URI

```ts main.ts
import { VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  await app.listen(3000);
}
void bootstrap();
```

```ts users.controller.ts
import { Controller, Get, Version } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Version('1')
  @Get()
  findAllV1() {
    return [{ id: 1, name: 'old format' }];
  }

  @Version('2')
  @Get()
  findAllV2() {
    return [{ id: 1, fullName: 'new format', active: true }];
  }
}
```

Com isso:

- **`GET /api/v1/users`:** chama a v1.
- **`GET /api/v2/users`:** chama a v2.

O `defaultVersion` aceita uma string, um array ou `VERSION_NEUTRAL`.

## Comportamento importante

| Situação | O que acontece |
| --- | --- |
| **O cliente pede uma versão que não existe** | 404 |
| **A rota não declara versão** | Funciona como neutra. Com URI, responde só no caminho sem versão. |
| **A rota não declara versão, mas há `defaultVersion`** | Assume a versão padrão. |
| **O cliente não manda o header da versão** | 404 nas rotas com versão. |

> [!atencao] O `defaultVersion` é da rota, não do cliente
>
> Ele define a versão das rotas que não declaram nenhuma. Quem esquece o header continua recebendo 404, mesmo com o `defaultVersion` configurado.

## Como isso conversa com DTO

Versionamento não substitui o [DTO](/conceitos/validacao-com-dto). Na prática, cada versão costuma ter os seus:

```arvore
users/
└── dto/
    ├── v1/
    │   ├── create-user.dto.ts
    │   └── user-response.dto.ts
    └── v2/
        ├── create-user.dto.ts
        └── user-response.dto.ts
```

Quando o contrato muda de verdade:

1. Muda a rota ou a versão.
2. Muda o DTO.
3. Muda a documentação.
4. E, idealmente, você mantém a compatibilidade por um tempo.

Se quiser manter o mesmo endpoint em mais de uma versão, mapeie várias versões para a mesma rota.

## Regra de bolso

- **Quer simplicidade operacional?** URI.
- **Quer URL limpa e ambiente controlado?** Header.
- **Quer content negotiation sofisticada e aceita mais complexidade?** Media Type.

Para a maioria dos projetos NestJS sérios, eu escolheria **URI versioning**, sem drama.
