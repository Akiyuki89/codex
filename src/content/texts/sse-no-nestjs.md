> [!definicao]
>
> **SSE** (Server-Sent Events) é uma resposta HTTP que **não termina**. O servidor deixa a conexão aberta e envia avisos por ela. O caminho é um só: do servidor para o navegador.

> [!analogia] O rádio
>
> Você sintoniza e escuta. Não precisa ligar para a emissora a cada minuto perguntando se há notícia.
>
> Também não dá para falar com ela por ali. Para conversar, use o telefone: esse é o WebSocket.

## Quando usar

```animacao
perguntar-ou-ouvir
```

| | Polling | SSE | WebSocket |
| --- | --- | --- | --- |
| **Direção** | O navegador pergunta | Servidor → navegador | Os dois lados |
| **Protocolo** | HTTP | HTTP | Próprio, iniciado por HTTP |
| **Reconexão** | Não se aplica | O navegador faz sozinho | Você escreve |
| **Serve para** | Atualizar de vez em quando | Notificação, progresso, texto gerado aos poucos | Chat, jogo, edição em conjunto |

Se o navegador só precisa **ouvir**, comece pelo SSE. Para enviar, ele continua usando um `POST` comum. Se os dois lados falam o tempo todo, avalie o [WebSocket](/conceitos/conexao-websocket).

## Na prática

O Nest tem o `@Sse()`, sem instalar nada. A rota devolve um `Observable`, e cada valor emitido vira um aviso:

```ts progress.controller.ts
import { Controller, type MessageEvent, Param, Sse } from '@nestjs/common';
import { interval, map, type Observable, takeWhile } from 'rxjs';

@Controller('imports')
export class ProgressController {
  @Sse(':id/progress')
  progress(@Param('id') id: string): Observable<MessageEvent> {
    return interval(500).pipe(
      map((step) => ({ data: { id, percent: Math.min(step * 10, 100) } })),
      takeWhile(({ data }) => data.percent < 100, true), // termina em 100
    );
  }
}
```

```js navegador.js
const source = new EventSource('/imports/42/progress');

source.onmessage = ({ data }) => {
  const { percent } = JSON.parse(data);
  console.log(`${percent}%`);

  // Sem isto, o navegador reconecta quando o servidor encerra
  if (percent === 100) source.close();
};
```

Na rede, é só texto, com uma linha em branco separando os avisos:

```text
id: 1
data: {"id":"42","percent":0}

id: 2
data: {"id":"42","percent":10}
```

Quando o navegador sai, o Nest cancela o `Observable`. O `interval` para junto.

## Notificações de verdade

O exemplo acima não sobrevive a duas perguntas: e o que aconteceu **enquanto a conexão estava caída**? E se o evento nasceu **em outra réplica**?

> [!sim] A solução
>
> O **banco** guarda as notificações, e o **Redis** só avisa “há novidade para o usuário 42”. A cada aviso, a rota busca no banco o que veio depois do último id entregue.

```ts notifications.controller.ts
import { Controller, Headers, type MessageEvent, Sse } from '@nestjs/common';
import { concatMap, filter, from, interval, map, merge, of, tap } from 'rxjs';
import type { Observable } from 'rxjs';
import { CurrentUser } from './current-user.decorator';
import { NotificationsBus } from './notifications.bus';
import { NotificationsRepository } from './notifications.repository';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly bus: NotificationsBus,
    private readonly notifications: NotificationsRepository,
  ) {}

  @Sse('stream')
  stream(
    @CurrentUser() user: { id: string }, // da sessão, nunca da URL
    @Headers('last-event-id') lastEventId = '0', // o navegador manda ao reconectar
  ): Observable<MessageEvent> {
    let lastId = /^\d{1,18}$/.test(lastEventId) ? lastEventId : '0';

    const news$ = merge(
      of(user.id), // busca o que ficou para trás
      this.bus.changes$.pipe(filter((userId) => userId === user.id)),
    ).pipe(
      concatMap(() => this.notifications.findAfter(user.id, lastId)),
      concatMap((rows) => from(rows)),
      tap((row) => (lastId = row.id)),
      map((row) => ({ id: row.id, type: 'notification', data: { text: row.text } })),
    );

    // Uma linha de comentário, para o proxy não achar que a conexão morreu
    const heartbeat$ = interval(25_000).pipe(map(() => ({ comment: 'ping' })));

    return merge(news$, heartbeat$);
  }
}
```

```ts notifications.bus.ts
import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis';
import { Subject } from 'rxjs';

const CHANNEL = 'notifications';

@Injectable()
export class NotificationsBus implements OnModuleInit, OnModuleDestroy {
  private readonly publisher = new Redis(process.env.REDIS_URL!);
  private readonly subscriber = this.publisher.duplicate(); // quem assina não faz mais nada
  private readonly changes = new Subject<string>();
  readonly changes$ = this.changes.asObservable();

  async onModuleInit() {
    this.subscriber.on('message', (_channel, userId) => this.changes.next(userId));
    await this.subscriber.subscribe(CHANNEL);
  }

  // Chame depois de gravar a notificação no banco
  async notify(userId: string) {
    await this.publisher.publish(CHANNEL, userId);
  }

  async onModuleDestroy() {
    await Promise.all([this.subscriber.quit(), this.publisher.quit()]);
  }
}
```

```ts notifications.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsRepository {
  constructor(
    @InjectRepository(Notification)
    private readonly repository: Repository<Notification>,
  ) {}

  findAfter(userId: string, lastId: string) {
    return this.repository.find({
      where: { userId, readAt: IsNull(), id: MoreThan(lastId) }, // só as não lidas
      order: { id: 'ASC' },
    });
  }
}
```

```js navegador.js
const source = new EventSource('/notifications/stream');

// O nome é o campo type do servidor
source.addEventListener('notification', ({ data }) => {
  console.log(JSON.parse(data).text);
});

source.onerror = () => console.log('Caiu. O navegador já está reconectando.');
```

Se o aviso do Redis se perder, nada se perde: a notificação está no banco e vai junto na próxima busca. É a mesma regra do módulo inteiro: **o que importa fica gravado, e o aviso só acorda alguém**.

## No deploy

Uma conexão SSE não termina sozinha. O servidor espera por ela, e a réplica antiga não encerra. Mande fechar:

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    forceCloseConnections: true, // fecha as conexões abertas ao encerrar
  });
  app.enableShutdownHooks();
  await app.listen(3000);
}
void bootstrap();
```

O navegador reconecta em outra réplica, manda o último id e continua de onde parou.

## Erros comuns

### 1. Mandar o token na URL

O `EventSource` não aceita cabeçalhos, e a URL vai parar em logs. Use um cookie `HttpOnly`, com `withCredentials: true` se a API estiver em outro domínio.

### 2. Várias abas em HTTP/1.1

O navegador abre no máximo 6 conexões por domínio. Com seis abas, a sétima trava. Sirva por **HTTP/2**.

### 3. Um proxy que acumula

O Nest já envia `X-Accel-Buffering: no` para o Nginx. Se os avisos chegam todos de uma vez, procure compressão ou cache no caminho.

### 4. Enviar dados sensíveis para todos

Um `Subject` sem `filter` entrega a notificação de um usuário a todos os conectados.

---

> [!dominio] Critério de domínio
>
> Construa uma integração com **webhook** de entrada e **HTTP** de saída, com:
>
> - assinatura e prazo conferidos;
> - timeout por tentativa e no total;
> - retry com backoff e jitter;
> - idempotência nos dois sentidos;
> - métricas de falha.
>
> Depois derrube o provedor no meio de um pagamento. Se nada se perder nem se repetir, você dominou o módulo.
