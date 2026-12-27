> [!definicao]
>
> O [NestJS](/conceitos/introducao-ao-nestjs) organiza o código em módulos, controladores e serviços. Quem recebe o pedido HTTP é outro framework, por baixo: o **Express**, por padrão, ou o **Fastify**, se você trocar o **adaptador**.

> [!analogia] O motor trocado
>
> O mesmo carro pode sair com dois motores. O volante, os bancos e os pedais ficam **onde estavam**, e quem dirige quase não percebe. Percebe o mecânico: as peças do motor antigo não encaixam no novo. Trocar é rápido em carro original. Em carro cheio de adaptações, exige revisar uma por uma.

```animacao
motor-trocado-fastify
```

## A troca

```bash
npm install @nestjs/platform-fastify
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "nodenext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "outDir": "dist",
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["*.ts"]
}
```

```ts app.module.ts
import { Controller, Get, Injectable, Module, Param, ParseIntPipe } from '@nestjs/common'

@Injectable()
export class ProdutosService {
  buscar(id: number) {
    return { id, nome: 'Sonho' }
  }
}

@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtos: ProdutosService) {}

  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.produtos.buscar(id)
  }
}

@Module({ controllers: [ProdutosController], providers: [ProdutosService] })
export class AppModule {}
```

```ts main.ts
import 'reflect-metadata'
import helmet from '@fastify/helmet'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module.js'

const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter({ bodyLimit: 2 * 1024 * 1024 }),
  { logger: ['error', 'warn'] },
)
await app.register(helmet)
await app.listen(3000, 'localhost')
```

O `app.module.ts` não tem nada de Fastify. A mudança mora no `main.ts`: o adaptador recebe as mesmas opções do `Fastify({ … })`, e os [plugins](/conceitos/plugins-do-fastify) entram com `app.register`.

O NestJS usa *decorators*, que o Node não executa direto. Por isso é preciso compilar:

```bash
npx tsc
node dist/main.js
```

```bash
curl http://localhost:3000/produtos/7
curl http://localhost:3000/produtos/pao
```

```json
{"id":7,"nome":"Sonho"}
{"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}
```

A segunda resposta veio do `ParseIntPipe`, do NestJS. Validação, *guards* e *filters* continuam sendo os dele. O schema do Fastify quase não entra em cena.

## O que muda de peça

| Com Express | Com Fastify |
| --- | --- |
| `app.use(helmet())` | `await app.register(helmet)` |
| `import { Request, Response } from 'express'` | `FastifyRequest` e `FastifyReply`, de `fastify` |
| `res.status(201).json(dados)` | `reply.status(201).send(dados)` |
| `FileInterceptor`, com `multer` | [`@fastify/multipart`](/conceitos/upload-no-fastify) |
| `express-session` | `@fastify/session` |

As linhas de cima só doem onde o projeto usa `@Req()` e `@Res()`. Quem devolve o valor no `return`, sem tocar na resposta, nem nota a troca.

## Alcançar o Fastify

Quando precisar da instância de verdade, ela está ali:

```ts
const fastify = app.getHttpAdapter().getInstance()
fastify.addHook('onRequest', async (request) => { request.log.debug('chegou') })
```

Um hook desses roda **antes** dos *guards* do NestJS, e vale para todas as rotas.

> [!nao] Middleware do NestJS recebe outra coisa
>
> Nas classes de middleware, `req` e `res` são os objetos **crus** do Node, e não os do Fastify. O `res.json` não existe ali. A documentação do NestJS explica que eles passam pelo pacote `middie`.

> [!sim] Nos testes
>
> O `app.inject()` existe no `NestFastifyApplication` e dispensa o `supertest`. Chame `await app.init()` e depois `await app.getHttpAdapter().getInstance().ready()`.

> [!atencao] Vale a pena trocar?
>
> Em projeto novo, é uma escolha barata, feita no primeiro dia. Em projeto antigo, liste os pacotes que dependem do Express antes de começar. Se o motivo é velocidade, [meça](/conceitos/desempenho-no-fastify): o motor raramente é o que está lento.
