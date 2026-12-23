> [!definicao]
>
> Por dentro, o Nest é um **container de injeção** e um **montador de rotas**. Quem fala HTTP é outro: o Node, o Express ou o Fastify. O Nest organiza e entrega.

> [!analogia] A tomada e a usina
>
> Você usa a tomada, e não quer saber se a energia veio da água ou do vento.
>
> Mas, no dia em que falta luz, ajuda saber que existe uma usina.

## O que acontece ao iniciar

```fluxo
Lê os decorators e monta o grafo dos módulos
Cria as instâncias, das folhas para a raiz
Registra as rotas no adapter
Roda onModuleInit
Roda onApplicationBootstrap
Abre a porta
```

Os dois primeiros acontecem no `NestFactory.create()`. O resto, no `app.listen()`.

Isso explica alguns mistérios:

- **`Nest can't resolve dependencies`** acontece no segundo passo: falta uma peça no grafo.
- **O construtor só recebe:** a outra peça existe, mas o `onModuleInit` dela ainda não rodou. Não a use ali.
- **Decorator não tem injeção:** ele roda antes de tudo isso, quando a classe é carregada.

Os hooks estão em detalhes em [lifecycle hooks](/conceitos/lifecycle-hooks-do-nestjs).

## Adapters: quem fala HTTP

```animacao
adapter-no-meio
```

| | `platform-express` | `platform-fastify` | `platform-node` |
| --- | --- | --- | --- |
| **Base** | Express | Fastify | O `http` do próprio Node |
| **Middlewares prontos** | A maior coleção | Plugins próprios | Os que usam só o `http` |
| **Escolha se** | Já usa, ou depende de um middleware dele | Já usa o Fastify | Está começando, e quer menos peças |

A diferença de velocidade aparece em rotas que quase não fazem nada. Se a sua consulta ao banco leva 20 ms, trocar o adapter não resolve: comece por [profiling](/conceitos/profiling-no-nestjs).

### O que prende você a um deles

`@Req()` e `@Res()` entregam o objeto **da plataforma**. Cada uso é um ponto que quebra na troca. Prefira `@Headers()`, `@Param()`, `@HttpCode()`, e devolva valores.

Quando precisar da resposta em código comum, use o adapter como intermediário:

```ts catch-all.filter.ts
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class CatchAllFilter implements ExceptionFilter {
  constructor(private readonly host: HttpAdapterHost) {}

  catch(error: unknown, context: ArgumentsHost) {
    if (context.getType() !== 'http') throw error;

    const status = error instanceof HttpException ? error.getStatus() : 500;
    const message = status === 500 ? 'Erro interno' : (error as Error).message;
    // Funciona igual no Express, no Fastify e no Node
    this.host.httpAdapter.reply(
      context.switchToHttp().getResponse(),
      { status, message },
      status,
    );
  }
}
```

## ExecutionContext: de onde veio

O mesmo guard pode atender HTTP, uma mensagem de fila ou um WebSocket. O contexto diz qual é, e como chegar aos dados:

```ts api-key.guard.ts
import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const expected = process.env.API_KEY;
    return Boolean(expected) && this.read(context) === expected;
  }

  private read(context: ExecutionContext): string | undefined {
    switch (context.getType()) {
      case 'http':
        return context.switchToHttp().getRequest().headers['x-api-key'];
      case 'ws':
        return context.switchToWs().getClient().handshake?.auth?.apiKey;
      case 'rpc':
        return context.switchToRpc().getData()?.apiKey;
      default:
        return undefined; // origem desconhecida: não entra
    }
  }
}
```

| Método | Devolve |
| --- | --- |
| `getType()` | `http`, `ws` ou `rpc` |
| `getClass()` | O controller |
| `getHandler()` | O método que vai rodar |
| `switchToHttp()` | Acesso à requisição e à resposta |

`getClass()` e `getHandler()` são o que o [Reflector](/conceitos/decorators-e-metadata) usa para ler as etiquetas.

## Sem HTTP nenhum

Um script ou um worker não precisa de porta. O container funciona sozinho:

```ts worker.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CleanupService } from './cleanup.service';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    await app.get(CleanupService).removeExpired();
  } finally {
    await app.close(); // sem isto, a conexão com o banco segura o processo
  }
}

void run();
```

## Vendo com os seus olhos

- **`NEST_DEBUG=true`** mostra cada dependência sendo resolvida, ao iniciar.
- **O código-fonte é legível.** Procure por `injector.ts` e `router-execution-context.ts` no repositório do Nest.
- **Ponto de parada no seu guard:** a pilha de chamadas mostra o caminho inteiro.

## Erros comuns

### 1. `@Res()` sem perceber o efeito

Ao usar `@Res()`, você assume a resposta: o `return` é ignorado, e os interceptors perdem o que transformar. Se for mesmo necessário, use `@Res({ passthrough: true })`.

### 2. Middleware do Express no Fastify

Compila e falha em execução. Troque pelo plugin equivalente.

### 3. Usar um detalhe interno

O que não está na documentação muda sem aviso na próxima versão.

---

> [!dominio] Critério de domínio
>
> Construa um **dynamic module** pequeno, que tenha:
>
> - um provider com **token** próprio;
> - configuração **assíncrona**;
> - um **decorator** e um **guard** que se conversam.
>
> Depois explique, sem consultar: em que momento cada peça é criada? E o que aconteceria com o custo se uma delas tivesse escopo de requisição?
