> [!definicao]
>
> O **NestJS** é um framework de back-end para Node. A Vercel lê o `src/main.ts`, liga o aplicativo e o serve como **uma** função.

> [!analogia] A orquestra no palco pequeno
>
> Um violão toca em qualquer canto. Uma **orquestra** precisa de tempo para sentar, afinar e abrir partitura. Toca bem ali, só que a **primeira música demora** mais.

```animacao
orquestra-no-palco-vercel
```

## Passo a passo

1. Confira o arquivo de entrada:

```ts src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.WEB_URL });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

2. Importe o repositório em `vercel.com/new`. O preset **NestJS** aparece.
3. Cadastre as variáveis e publique.
4. Abra a raiz do endereço: um projeto novo responde `Hello World!`.

## Dois tropeços no modo local

Testei um projeto novo do Nest 12 com `vercel dev --local`, na CLI 69. Dois ajustes foram necessários **ali**:

| Sintoma | Ajuste |
| --- | --- |
| O pedido fica esperando e não responde | Trocar `await bootstrap();` por `bootstrap();` no fim do `main.ts` |
| `Cannot read properties of undefined (reading 'getHello')` | Escrever `@Inject(AppService)` no construtor |

O segundo acontece porque o modo local não gera os metadados que o Nest usa para adivinhar o tipo. Não publiquei em uma conta real, então confirme no seu primeiro preview.

```ts src/app.controller.ts
import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(@Inject(AppService) private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
```

## Cabe ou não cabe?

| Seu Nest tem | Em função? |
| --- | --- |
| Controllers, validação, banco | Cabe |
| `@nestjs/schedule` com `@Cron` | Não: a função dorme. Use [tarefas agendadas](/conceitos/tarefas-agendadas-na-vercel) |
| Bull, Kafka, RabbitMQ consumindo fila | Não |
| Pacote com navegador embutido | Cuidado com os 250 MB |

> [!sim] Para Nest que cresce, compare
>
> [Mau](/conceitos/o-que-e-o-mau) e [Square Cloud](/conceitos/api-nest-na-square-cloud) deixam o processo ligado, que é como o Nest foi pensado.

> [!nao] Usar `nest start` como comando de produção
>
> Ele compila na hora e depende de pacotes de desenvolvimento.

> [!atencao] Conexões com o banco se multiplicam
>
> Cada cópia da função abre as suas. Use o endereço com *pool* do seu provedor de banco e um limite baixo no cliente.
