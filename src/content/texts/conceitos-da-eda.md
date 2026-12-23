## Fundamentos de EDA

Event-Driven Architecture organiza a colaboração entre componentes por meio de fatos ocorridos no sistema. Um produtor emite um evento sem precisar conhecer todos os consumidores. Os consumidores reagem conforme suas próprias responsabilidades. A arquitetura pode existir dentro de um monólito modular ou entre serviços independentes; não exige microsserviços.

Imagine uma loja: o pedido foi registrado. O módulo Orders comunica esse fato; Payments inicia seu próprio processo de cobrança; notificações e analytics podem reagir sem mudar Orders. Quando o pagamento é capturado, Payments comunica o fato, e Orders atualiza seu estado. Cada contexto é dono de seus dados e regras.

### Eventos, comandos e queries

| Conceito | Significado | Exemplo |
| --- | --- | --- |
| Command | Intenção de executar uma operação | `PlaceOrder` |
| Query | Solicitação de leitura | `GetOrder` |
| Domain Event | Fato interno de negócio | `OrderPlaced` |
| Integration Event | Contrato externo versionado de um fato | `orders.placed.v1` |
| Message | Unidade transportada pelo broker | Envelope JSON com `eventId` |
| Consumer | Componente que recebe e processa mensagens | `OrderPlacedConsumer` |
| Producer | Componente que publica mensagens | Outbox Publisher |

Comandos são imperativos e podem ser recusados. Eventos descrevem fatos passados, não pedidos de ação; o consumidor pode decidir como reagir. Uma mensagem também pode transportar comando, mas o contrato deve distinguir intenção de fato. CQRS separa comandos de consultas; Event Sourcing reconstrói estado a partir de eventos persistidos. Nenhum deles é obrigatório para EDA.

### Topologia adotada

**Pedido:** do HTTP até o evento publicado.

```fluxo
API NestJS
Orders
PostgreSQL: Order + Outbox
Outbox Publisher Worker
Tópico SNS
```

**Entrega:** o SNS copia o evento para cada fila interessada, e cada consumidor trabalha no próprio ritmo.

```ramos
Tópico SNS
fila SQS de Payments → Inbox + estado de Payments
fila SQS de Orders → Inbox + estado de Orders
```

**Pagamento:** a confirmação do PSP, o provedor de pagamento, volta pelo mesmo caminho.

```fluxo
PSP
Webhook
Payments + Outbox
PaymentCaptured
Tópico SNS
```

Payments e Orders podem usar o mesmo cluster de banco, desde que cada um seja dono das próprias tabelas.

SNS faz fan-out para assinaturas filtradas; SQS mantém mensagens para processamento independente por consumidor. Cada fila tem sua DLQ e permissões específicas. A API responde após a transação local, não após todo o workflow distribuído.

**Decisão de referência:** [DDD](/conceitos/introducao-ao-ddd) modular em camadas, PostgreSQL/TypeORM, SNS + SQS Standard, API e worker como processos do mesmo codebase. Contratos podem evoluir para serviços separados. Filas Standard entregam pelo menos uma vez e podem reordenar mensagens; consumidores devem ser [idempotentes](/conceitos/idempotencia). FIFO pode ajudar na ordenação por grupo e deduplicação de envio dentro de sua janela, mas não torna efeitos externos exatamente uma vez.

### Coreografia e orquestração

| Modelo | Como funciona | Trade-off |
| --- | --- | --- |
| Coreografia | Contextos reagem a fatos publicados | Menos coordenação central; dependências e fluxo podem ficar implícitos |
| Orquestração | Um process manager coordena etapas, deadlines e compensações | Estado explícito; maior complexidade do coordenador |

O exemplo usa coreografia entre Orders e Payments. Saga é uma estratégia para coordenar transações locais com compensações, não rollback ACID entre serviços. Uma evolução com estoque, reserva e entrega pode justificar um process manager persistido. Não criar saga para toda operação simples.

### Garantias e limites

- Uma transação ACID local protege mudanças no mesmo banco e unidade de trabalho.
- Outbox protege o fato contra falha entre gravação e publicação; permite duplicatas.
- Inbox protege efeitos locais contra reentrega quando a deduplicação e o efeito são atômicos.
- Consistência eventual significa que diferentes contextos convergem após processamento; não significa tolerar qualquer estado incorreto.
- A confirmação de SNS/SQS não confirma a conclusão do consumidor.
- Efeitos externos (PSP, email, HTTP) precisam de chave idempotente e reconciliação própria.
- Isolamento tenant-aware, quando necessário, exige `tenantId` autenticado e validado em todos os eventos, consultas, caches e operações; não confiar em campo arbitrário do payload.

## Estrutura de aplicação e configuração

A API serve HTTP; o worker executa publicação e consumo em background. Podem escalar independentemente, embora compartilhem módulos e código. A separação em processos evita que cada réplica da API inicialize consumidores por acidente.

#### application/

Raiz do projeto completo.

- **Responsabilidade e limites:** Código, testes, infraestrutura declarativa e scripts de build.
- **Exemplo concreto:** `npm run start:api` e `npm run start:worker` podem iniciar entrypoints distintos quando configurados.
- **O que evitar:** Misturar segredos e artefatos gerados no versionamento.

#### src/

Código executável da aplicação.

- **Responsabilidade e limites:** Configuração, entrypoints e módulos DDD.
- **Exemplo concreto:** Orders e Payments coexistem em `modules/`; `shared/` contém mecanismos comuns.
- **O que evitar:** Criar dependências circulares ou executar workers ao importar um módulo.

#### src/main.ts

Entrypoint HTTP da API NestJS.

- **Responsabilidade e limites:** Criar aplicação, configurar validação e filtros, habilitar shutdown e escutar porta.
- **Exemplo concreto:** Receber `POST /orders` e retornar após gravação local.
- **O que evitar:** Inicializar polling de SQS inadvertidamente ou incluir regras de domínio.

```ts main.ts
async function main() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true,
    forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new AppExceptionFilter());
  app.enableShutdownHooks();
  await app.listen(app.get(ConfigService).getOrThrow('PORT'));
}
main().catch(() => process.exit(1));
```

#### src/worker.ts

Entrypoint sem servidor HTTP para execução de jobs e consumidores.

- **Responsabilidade e limites:** Criar application context NestJS, iniciar workers, drenar tarefas no shutdown.
- **Exemplo concreto:** Escalar consumidores de Payments independentemente do tráfego HTTP.
- **O que evitar:** Iniciar loop sem controle de concorrência ou ignorar sinais de encerramento.

```ts worker.ts
async function main() {
  const ctx = await NestFactory.createApplicationContext(WorkerModule);
  ctx.enableShutdownHooks();
  // Providers gerenciam start/stop com lifecycle NestJS.
}
main().catch(() => process.exit(1));
```

#### src/app.module.ts

Composition root da API.

- **Responsabilidade e limites:** Importar módulos de negócio e configuração, sem ligar polling de consumidores.
- **Exemplo concreto:** `OrdersModule` expõe controller e use cases.
- **O que evitar:** Registrar worker provider com `onModuleInit` que inicia consumo na API.

```ts app.module.ts
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    OrdersModule, PaymentsModule],
})
export class AppModule {}
```

#### src/worker.module.ts

Composition root dos processos assíncronos.

- **Responsabilidade e limites:** Montar use cases, outbox publisher, registry e consumidores; selecionar filas conforme deploy.
- **Exemplo concreto:** Worker de payments pode ativar somente sua fila.
- **O que evitar:** Importar um módulo que executa todos os workers sem opção de seleção.

```ts worker.module.ts
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    OrdersModule, PaymentsModule],
  providers: [OutboxPublisherWorker, SqsConsumerWorker, QueueRegistry],
})
export class WorkerModule {}
// Registrar dependências concretas e seleção de filas via configuração.
```

#### src/config/

Configurações técnicas compartilhadas.

- **Responsabilidade e limites:** Validar ambiente e carregar parâmetros de banco e mensageria.
- **Exemplo concreto:** Ambientes possuem URLs e ARNs diferentes.
- **O que evitar:** Hardcode de credenciais ou leitura dispersa de `process.env`.

#### src/config/env.schema.ts

Contrato runtime do ambiente.

- **Responsabilidade e limites:** Validar tipos, URLs, regiões, ARN e limites básicos antes de iniciar.
- **Exemplo concreto:** Falta de queue URL deve impedir startup do worker correspondente.
- **O que evitar:** Registrar env completo ou assumir que qualquer string configura AWS corretamente.

```ts env.schema.ts
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1),
  AWS_REGION: z.string().min(1),
  EVENTS_TOPIC_ARN: z.string().min(1),
  PAYMENTS_QUEUE_URL: z.string().url(),
  ORDERS_QUEUE_URL: z.string().url(),
  CONCURRENCY: z.coerce.number().int().min(1).max(100).default(10),
});
export const validateEnv = (raw: unknown) => schema.parse(raw);
```

#### src/config/database.config.ts

Configura TypeORM/PostgreSQL.

- **Responsabilidade e limites:** Pool, SSL conforme ambiente, migrations e timeouts.
- **Exemplo concreto:** Desabilitar `synchronize` em produção e aplicar migrations controladas.
- **O que evitar:** Usar schema sync destrutivo ou pool ilimitado.

```ts database.config.ts
export const databaseConfig = () => ({
  type: 'postgres' as const,
  url: process.env.DATABASE_URL,
  synchronize: false,
  // entities e migrations explícitas; TLS e pool definidos por ambiente.
});
```

#### src/config/messaging.config.ts

Centraliza parâmetros SNS/SQS e concorrência.

- **Responsabilidade e limites:** Region, topic ARN, URLs de filas, polling e limites; segredos via credenciais da workload.
- **Exemplo concreto:** Long polling de até 20 segundos e lote de até 10 mensagens por `ReceiveMessage`.
- **O que evitar:** Confundir ARN de tópico/fila com `QueueUrl` ou configurar retry sem observar visibility timeout.

```ts messaging.config.ts
export const messagingConfig = () => ({
  region: process.env.AWS_REGION,
  topicArn: process.env.EVENTS_TOPIC_ARN,
  queues: { payments: process.env.PAYMENTS_QUEUE_URL,
    orders: process.env.ORDERS_QUEUE_URL },
  waitTimeSeconds: 20, maxMessages: 10,
});
```

## Orders: domínio DDD

Orders é dono do lifecycle de pedidos. O domínio não conhece NestJS, TypeORM nem SNS. O fluxo considera pedido inicialmente `PENDING_PAYMENT`, que pode tornar-se `PAID` após confirmação de captura.

#### src/modules/

Agrupa bounded contexts por capacidade funcional.

- **Responsabilidade e limites:** Cada módulo mantém domínio, aplicação, infraestrutura e contratos públicos.
- **Exemplo concreto:** Orders e Payments não compartilham aggregate nem escrevem diretamente nas tabelas um do outro.
- **O que evitar:** Separar serviços prematuramente ou criar dependência circular entre módulos.

#### src/modules/orders/

Contexto responsável pelo pedido e seus invariantes.

- **Responsabilidade e limites:** Criar pedido, consultar, confirmar pagamento e publicar fatos próprios.
- **Exemplo concreto:** Pedido preserva snapshot de itens, moeda e valor; pagamento é outro contexto.
- **O que evitar:** Importar o adapter PSP para a entidade Order.

#### src/modules/orders/domain/

Modela linguagem e comportamento de pedidos.

- **Responsabilidade e limites:** Aggregates, entidades, VOs, eventos e repository interface.
- **Exemplo concreto:** A transição para `PAID` exige captura compatível com valor/moeda.
- **O que evitar:** Usar decorators ORM nas classes de domínio por conveniência.

#### src/modules/orders/domain/aggregates/

Agrupa roots que controlam uma fronteira de consistência.

- **Responsabilidade e limites:** Order controla itens, valor e status; eventos são registrados quando muda.
- **Exemplo concreto:** Alterar estado somente por método do aggregate.
- **O que evitar:** Carregar pagamentos externos como parte do aggregate ou mutar por SQL fora das regras.

#### src/modules/orders/domain/aggregates/order.aggregate.ts

Root com identidade e transições protegidas. Os métodos registram eventos internos sem publicá-los.

- **Responsabilidade e limites:** Validar invariantes, produzir `OrderPlaced` e `OrderPaid` e reidratar sem novos eventos.
- **Exemplo concreto:** Pagamento repetido com mesma referência não altera novamente; valor divergente é recusado.
- **O que evitar:** Publicar no broker dentro do domínio ou marcar pago por solicitação do cliente.

```ts order.aggregate.ts
export class Order extends AggregateRoot {
  private status = OrderStatus.PENDING_PAYMENT;
  private paymentId?: string;
  private constructor(readonly id: string,
    readonly total: Money, readonly items: readonly OrderItem[]) { super(); }

  static place(id: string, items: readonly OrderItem[], currency: string) {
    if (!items.length) throw new Error('Pedido sem itens');
    const total = items.reduce((sum, item) => sum.add(item.total),
      new Money(0n, currency));
    const order = new Order(id, total, Object.freeze([...items]));
    order.record(new OrderPlacedEvent(id, total));
    return order;
  }

  confirmPayment(paymentId: string, amount: Money) {
    if (!this.total.equals(amount)) throw new Error('Valor divergente');
    if (this.status === OrderStatus.PAID && this.paymentId === paymentId) return;
    if (this.status !== OrderStatus.PENDING_PAYMENT) throw new Error('Transição inválida');
    this.paymentId = paymentId;
    this.status = OrderStatus.PAID;
    this.record(new OrderPaidEvent(this.id, paymentId));
  }
  get currentStatus() { return this.status; }
}
// Factory restore e serialização omitidas; não usar place ao ler do banco.
```

#### src/modules/orders/domain/entities/

Entidades internas possuem identidade e pertencem ao aggregate.

- **Responsabilidade e limites:** Modelar linhas de pedido e snapshot comercial.
- **Exemplo concreto:** Dois itens com mesmo SKU podem ter IDs distintos.
- **O que evitar:** Atualizar preço histórico a partir do catálogo atual.

#### src/modules/orders/domain/entities/order-item.entity.ts

Linha imutável neste exemplo, com identidade e valor unitário capturado na compra.

- **Responsabilidade e limites:** Validar quantidade e total por moeda.
- **Exemplo concreto:** 3 unidades de 2500 centavos geram 7500 centavos.
- **O que evitar:** Usar float ou confiar em preço enviado pelo browser.

```ts order-item.entity.ts
export class OrderItem {
  constructor(readonly id: string, readonly productId: string,
    readonly quantity: number, readonly unitPrice: Money) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0 ||
        unitPrice.minor < 0n) throw new Error('Item inválido');
    Object.freeze(this);
  }
  get total() {
    return new Money(this.unitPrice.minor * BigInt(this.quantity),
      this.unitPrice.currency);
  }
}
```

#### src/modules/orders/domain/value-objects/

Valores imutáveis com invariantes e igualdade sem identidade própria.

- **Responsabilidade e limites:** Representar dinheiro e status explicitamente.
- **Exemplo concreto:** BRL e USD não se somam sem conversão.
- **O que evitar:** Criar wrappers sem invariantes ou usar float para moeda.

#### src/modules/orders/domain/value-objects/money.vo.ts

Dinheiro em unidades menores usando `bigint`; `currency` define moeda.

- **Responsabilidade e limites:** Operações exatas e igualdade; validar moedas aceitas e sua escala conforme produto.
- **Exemplo concreto:** 10.000 centavos BRL + 500 = 10.500 centavos.
- **O que evitar:** `JSON.stringify` direto de `bigint`, presumir duas casas para toda moeda.

```ts money.vo.ts
export class Money {
  constructor(readonly minor: bigint, readonly currency: string) {
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Moeda inválida');
    Object.freeze(this);
  }
  add(other: Money) {
    if (this.currency !== other.currency) throw new Error('Moedas diferentes');
    return new Money(this.minor + other.minor, this.currency);
  }
  equals(other: Money) {
    return this.minor === other.minor && this.currency === other.currency;
  }
}
```

#### src/modules/orders/domain/value-objects/order-status.vo.ts

Vocabulário fechado de estados; o aggregate protege transições. Um enum é suficiente quando não há comportamento adicional.

- **Responsabilidade e limites:** Definir estados possíveis e semântica.
- **Exemplo concreto:** `PENDING_PAYMENT` não é equivalente a `PAID`; `CANCELLED` exige regra explícita.
- **O que evitar:** Usar boolean paid como único lifecycle ou permitir transição arbitrária.

```ts order-status.vo.ts
export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}
```

#### src/modules/orders/domain/events/

Fatos internos emitidos pelo aggregate após mudança válida.

- **Responsabilidade e limites:** Identidade, aggregate, instante e dados de negócio.
- **Exemplo concreto:** `OrderPlaced` não é comando para iniciar pagamento.
- **O que evitar:** Definir exchange e SDK no evento de domínio.

#### src/modules/orders/domain/events/order-placed.event.ts

Fato de que o pedido foi registrado no domínio.

- **Responsabilidade e limites:** Carregar valor e identidade; mapper gera contrato externo.
- **Exemplo concreto:** Payments reage após commit do pedido e publicação.
- **O que evitar:** Usar evento como evidência de pedido persistido antes da transação confirmar.

```ts order-placed.event.ts
export class OrderPlacedEvent implements DomainEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  readonly type = 'OrderPlaced';
  constructor(readonly aggregateId: string, readonly total: Money) {}
}
```

#### src/modules/orders/domain/events/order-paid.event.ts

Fato de que Orders aceitou captura e atualizou seu estado.

- **Responsabilidade e limites:** Carregar `orderId` e `paymentId` para correlação.
- **Exemplo concreto:** Notificações ou fulfillment podem reagir sem alterar Orders.
- **O que evitar:** Emitir `OrderPaid` antes de verificar `PaymentCaptured`.

```ts order-paid.event.ts
export class OrderPaidEvent implements DomainEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  readonly type = 'OrderPaid';
  constructor(readonly aggregateId: string, readonly paymentId: string) {}
}
```

#### src/modules/orders/domain/repositories/

Contratos de persistência definidos pela necessidade do domínio.

- **Responsabilidade e limites:** Buscar, inserir e atualizar aggregates; sem tipos TypeORM.
- **Exemplo concreto:** Um fake pode implementar o contrato em testes.
- **O que evitar:** Devolver ORM Entity ao domínio.

#### src/modules/orders/domain/repositories/order.repository.ts

Contrato do repository; implementação vinculada à unidade de trabalho.

- **Responsabilidade e limites:** Inserção, leitura com controle concorrente e atualização. O exemplo usa bloqueio no acesso de escrita ou versionamento equivalente.
- **Exemplo concreto:** Duas capturas simultâneas não podem produzir dois efeitos de transição.
- **O que evitar:** Permitir que update ignore concorrência ou usar upsert como criação.

```ts order.repository.ts
export interface OrderRepository {
  insert(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  findForUpdate(id: string): Promise<Order | null>;
  update(order: Order): Promise<void>;
}
```

## Orders: aplicação e contratos de integração

A aplicação controla a transação local e os casos de uso. A transformação de eventos internos em integração deve ocorrer dentro da transação para inserir Outbox; não realizar I/O remoto dentro do lock do banco.

#### src/modules/orders/application/

Coordena intenções, leitura e manipulação do domínio.

- **Responsabilidade e limites:** Comandos, queries, use cases e handlers internos.
- **Exemplo concreto:** `PlaceOrder` salva estado e Outbox de modo atômico.
- **O que evitar:** Usar SDK SNS diretamente no caso de uso.

#### src/modules/orders/application/commands/

Contratos de intenção de mudança de estado.

- **Responsabilidade e limites:** Definir entrada tipada e idempotência quando aplicável.
- **Exemplo concreto:** `PlaceOrder` e `ConfirmPayment` expressam operações distintas.
- **O que evitar:** Confundir comando com fato imutável.

#### src/modules/orders/application/commands/place-order.command.ts

Intenção de criar pedido a partir de carrinho/cotação confiável.

- **Responsabilidade e limites:** Dados necessários ao use case e identidade da solicitação.
- **Exemplo concreto:** Cliente fornece `cartId` e chave de idempotência, não preço final.
- **O que evitar:** Usar `orderId` global enviado pelo cliente como autorização.

```ts place-order.command.ts
export type PlaceOrderCommand = {
  customerId: string; cartId: string; idempotencyKey: string;
};
```

#### src/modules/orders/application/commands/confirm-payment.command.ts

Intenção interna gerada após receber `PaymentCaptured` validado.

- **Responsabilidade e limites:** Correlacionar evento, pedido, pagamento, moeda e valor.
- **Exemplo concreto:** Consumer converte contrato externo em comando de domínio.
- **O que evitar:** Aceitar comando de confirmação diretamente do browser.

```ts confirm-payment.command.ts
export type ConfirmPaymentCommand = {
  eventId: string; orderId: string; paymentId: string;
  amountMinor: string; currency: string;
};
```

#### src/modules/orders/application/queries/

Operações de leitura independentes de mutação.

- **Responsabilidade e limites:** Definir filtros, projeções e autorização.
- **Exemplo concreto:** `GetOrder` lê estado `PENDING_PAYMENT` enquanto o workflow continua.
- **O que evitar:** Prometer leitura imediatamente consistente com serviço externo.

#### src/modules/orders/application/queries/get-order.query.ts

Contrato de busca de pedido.

- **Responsabilidade e limites:** `orderId` e ator autorizado; o acesso é verificado conforme política.
- **Exemplo concreto:** Comprador pode ler seu pedido, não todos os registros.
- **O que evitar:** Usar ID imprevisível como proteção de acesso.

```ts get-order.query.ts
export type GetOrderQuery = { orderId: string; actorId: string };
```

#### src/modules/orders/application/use-cases/

Orquestram operações de negócio e transações.

- **Responsabilidade e limites:** Carregar aggregate, chamar regras, gravar estado e Outbox.
- **Exemplo concreto:** `ConfirmPayment` usa Inbox e lock de pedido.
- **O que evitar:** Duplicar transação por repository ou chamar serviço externo dentro do lock.

#### src/modules/orders/application/use-cases/place-order.use-case.ts

Cria pedido e registra evento durável. Idempotência de entrada protege retries HTTP, distinta de Inbox.

- **Responsabilidade e limites:** Consultar preço confiável, reservar chave idempotente em transação, inserir pedido e outbox; retornar estado local.
- **Exemplo concreto:** Broker indisponível não desfaz pedido; worker publica mais tarde.
- **O que evitar:** Persistir pedido e publicar SNS como operações independentes, ou usar check-then-insert sem constraint.

```ts place-order.use-case.ts
@Injectable()
export class PlaceOrderUseCase {
  constructor(private readonly quotes: QuoteReader,
              private readonly uow: UnitOfWork) {}

  async execute(cmd: PlaceOrderCommand) {
    // Lida antes da reserva: em um retry, a cotação ainda precisa existir.
    const quote = await this.quotes.getAuthorizedQuote(cmd.customerId, cmd.cartId);
    return this.uow.run(async tx => {
      // Contrato ilustrativo: reserva atômica com unique(actor,key)
      // e validação de fingerprint do comando.
      const prior = await tx.requests.claim(cmd.customerId, cmd.idempotencyKey, cmd);
      if (prior.completed) return prior.response;
      const order = Order.place(randomUUID(), quote.items, quote.currency);
      await tx.orders.insert(order);
      for (const event of order.getEvents()) {
        await tx.outbox.append(toIntegrationEvent(event));
      }
      const response = { id: order.id, status: order.currentStatus };
      await tx.requests.complete(prior.id, response);
      return response;
    });
  }
}
// tx.requests é extensão auxiliar sugerida; não há arquivo específico na árvore.
```

#### src/modules/orders/application/use-cases/confirm-payment.use-case.ts

Aplica `PaymentCaptured` de forma atômica com Inbox, estado do pedido e novo Outbox.

- **Responsabilidade e limites:** Inserir chave de deduplicação na mesma transação; carregar pedido com lock; validar valor e transição.
- **Exemplo concreto:** Se erro após Inbox, rollback remove o registro e mensagem pode ser retentada.
- **O que evitar:** ACK dentro da transação, comparar só `eventId` sem consumidor ou ignorar divergência financeira.

```ts confirm-payment.use-case.ts
@Injectable()
export class ConfirmPaymentUseCase {
  constructor(private readonly uow: UnitOfWork) {}

  async execute(cmd: ConfirmPaymentCommand) {
    await this.uow.run(async tx => {
      const first = await tx.inbox.tryInsert('orders.payment-captured', cmd.eventId);
      if (!first) return;
      const order = await tx.orders.findForUpdate(cmd.orderId);
      if (!order) throw new Error('Pedido ainda não encontrado');
      order.confirmPayment(cmd.paymentId,
        new Money(BigInt(cmd.amountMinor), cmd.currency));
      await tx.orders.update(order);
      for (const event of order.getEvents()) {
        await tx.outbox.append(toIntegrationEvent(event));
      }
    });
  }
}
// Validar vínculo paymentId/orderId e classificar falhas antes de retry.
```

#### src/modules/orders/application/use-cases/get-order.use-case.ts

Consulta projeção pública sem produzir eventos.

- **Responsabilidade e limites:** Verificar ownership e devolver status/valor sem detalhes internos.
- **Exemplo concreto:** Cliente recebe `PENDING_PAYMENT` ou `PAID` conforme estado atual.
- **O que evitar:** Gerar nova tentativa de pagamento ao consultar ou expor PII.

```ts get-order.use-case.ts
@Injectable()
export class GetOrderUseCase {
  constructor(private readonly reader: OrderReader) {}

  async execute(query: GetOrderQuery) {
    const order = await this.reader.findAuthorized(query.orderId, query.actorId);
    return order ? {
      id: order.id, status: order.currentStatus,
      totalMinor: order.total.minor.toString(), currency: order.total.currency,
    } : null;
  }
}
```

#### src/modules/orders/application/event-handlers/

Handlers de eventos internos podem coordenar efeitos locais ou conversão para integração.

- **Responsabilidade e limites:** Receber evento de domínio, gravar Outbox dentro da transação; não publicar externamente nesse momento.
- **Exemplo concreto:** `OrderPlacedHandler` prepara envelope externo.
- **O que evitar:** Executar efeito crítico em handler in-memory depois do commit sem durabilidade.

#### src/modules/orders/application/event-handlers/order-placed.handler.ts

Handler interno que traduz `OrderPlaced` para um registro Outbox; pode ser chamado pelo use case ou por um dispatcher transacional, não pelos dois.

- **Responsabilidade e limites:** Persistir evento versionado na mesma unidade de trabalho do pedido.
- **Exemplo concreto:** Handler recebe `tx.outbox` em vez de `EventBus` externo.
- **O que evitar:** Duplicar inserção se o use case já percorre `getEvents()`.

```ts order-placed.handler.ts
export class OrderPlacedHandler {
  async handle(event: OrderPlacedEvent, outbox: OutboxRepository) {
    await outbox.append(toIntegrationEvent(event));
  }
}
// Alternativa ao loop direto no use case; escolher um único caminho.
```

#### src/modules/orders/contracts/

Contratos públicos do contexto. Não expõem agregados.

- **Responsabilidade e limites:** Schemas de integração e documentação de compatibilidade.
- **Exemplo concreto:** Payments importa contrato, não repository de Orders.
- **O que evitar:** Circular tipos internos entre módulos.

#### src/modules/orders/contracts/events/

Agrupa fatos publicados para consumidores externos.

- **Responsabilidade e limites:** Versionamento, schema runtime e payload mínimo.
- **Exemplo concreto:** `orders.placed.v1` pode alimentar vários consumidores.
- **O que evitar:** Usar nome de classe interna como contrato sem estabilidade.

#### src/modules/orders/contracts/events/v1/

Primeira versão do conjunto de contratos.

- **Responsabilidade e limites:** Evoluir campos opcionais compatíveis; criar v2 para mudanças semânticas.
- **Exemplo concreto:** Campo novo opcional pode manter v1; moeda em formato incompatível exige nova versão.
- **O que evitar:** Alterar significado em silêncio.

#### src/modules/orders/contracts/events/v1/order-placed.v1.ts

Contrato externo indicando criação persistida do pedido.

- **Responsabilidade e limites:** Payload `orderId`, valor em unidade menor, moeda; envelope fornece `eventId`.
- **Exemplo concreto:** Payments obtém valor confiável da mensagem validada.
- **O que evitar:** Incluir dados de cartão ou senha.

```ts order-placed.v1.ts
export type OrderPlacedV1 = {
  orderId: string; totalMinor: string; currency: string;
};
export const ORDER_PLACED_V1 = 'orders.placed.v1';
```

#### src/modules/orders/contracts/events/v1/order-paid.v1.ts

Contrato externo de pedido confirmado como pago.

- **Responsabilidade e limites:** Identidade de pedido e pagamento; envelope comum.
- **Exemplo concreto:** Fulfillment reage à confirmação sem depender de Payments internals.
- **O que evitar:** Confundir pagamento capturado com repasse financeiro.

```ts order-paid.v1.ts
export type OrderPaidV1 = { orderId: string; paymentId: string };
export const ORDER_PAID_V1 = 'orders.paid.v1';
```

## Orders: infraestrutura e apresentação

Adapters concretos traduzem banco, broker e HTTP. A infraestrutura não decide regras de transição do pedido.

#### src/modules/orders/infrastructure/

Implementações de persistência e mensageria.

- **Responsabilidade e limites:** Integrar contratos do módulo a TypeORM e SQS.
- **Exemplo concreto:** Repository reidrata Order; consumer delega confirmação.
- **O que evitar:** Misturar lógica de negócio e código de driver.

#### src/modules/orders/infrastructure/persistence/

Armazena modelo físico e converte registros para domínio.

- **Responsabilidade e limites:** Entidades ORM, mappers, queries e transações.
- **Exemplo concreto:** Pedido e itens persistidos na mesma transação do outbox.
- **O que evitar:** Usar entidade ORM como aggregate.

#### src/modules/orders/infrastructure/persistence/order.orm-entity.ts

Define tabela e colunas físicas. Neste exemplo snapshot de itens em `JSONB` simplifica a demonstração.

- **Responsabilidade e limites:** PK, status, valores em `bigint` e versão quando necessário.
- **Exemplo concreto:** `total_minor` armazenado sem perda de precisão; itens usam valores em string.
- **O que evitar:** Mapear `bigint` como number sem verificar precisão ou usar `synchronize` em produção.

```ts order.orm-entity.ts
@Entity('orders')
export class OrderOrmEntity {
  @PrimaryColumn('uuid') id!: string;
  @Column('text') status!: string;
  @Column('bigint', { name: 'total_minor' }) totalMinor!: string;
  @Column('char', { length: 3 }) currency!: string;
  @Column('jsonb') items!: unknown[];
  @Column('uuid', { name: 'payment_id', nullable: true }) paymentId!: string | null;
}
// Índices, constraints e ownership por customer/tenant via migrations.
```

#### src/modules/orders/infrastructure/persistence/order.mapper.ts

Converte persistência em aggregate e vice-versa.

- **Responsabilidade e limites:** Serializar `bigint` como string e reconstruir `Money` e `OrderItem`; usar factory restore.
- **Exemplo concreto:** Pedido `PAID` reidratado continua `PAID`, sem emitir `OrderPlaced`.
- **O que evitar:** Recriar por factory de criação e disparar novo evento.

```ts order.mapper.ts
export function toDomain(row: OrderOrmEntity): Order {
  return Order.restore({
    id: row.id, status: row.status,
    total: new Money(BigInt(row.totalMinor), row.currency),
    items: restoreItems(row.items), paymentId: row.paymentId,
  });
}
// Factory restore e restoreItems são partes auxiliares do aggregate/mapper.
```

#### src/modules/orders/infrastructure/persistence/order.repository.impl.ts

Repository TypeORM usa `EntityManager` da transação atual.

- **Responsabilidade e limites:** Insert e update explícitos, leitura com lock pessimista para mudanças de estado.
- **Exemplo concreto:** `findForUpdate` impede duas transições concorrentes sobre o mesmo pedido.
- **O que evitar:** Usar repository global fora da transação ou fazer lock em chamada remota.

```ts order.repository.impl.ts
export class TypeOrmOrderRepository implements OrderRepository {
  constructor(private readonly em: EntityManager) {}
  async findForUpdate(id: string) {
    const row = await this.em.findOne(OrderOrmEntity, {
      where: { id }, lock: { mode: 'pessimistic_write' },
    });
    return row ? toDomain(row) : null;
  }
  async findById(id: string) {
    const row = await this.em.findOneBy(OrderOrmEntity, { id });
    return row ? toDomain(row) : null;
  }
  async insert(order: Order) {
    await this.em.insert(OrderOrmEntity, toPersistence(order));
  }
  async update(order: Order) {
    await this.em.update(OrderOrmEntity, order.id, toPersistence(order));
  }
}
```

#### src/modules/orders/infrastructure/messaging/

Recebe eventos externos e traduz eventos do domínio para integração.

- **Responsabilidade e limites:** Validação de contrato, consumer e mapper; não contém regras de pedido.
- **Exemplo concreto:** `PaymentCaptured` chega de Payments via SQS.
- **O que evitar:** Consumir diretamente o tipo interno de outro módulo.

#### src/modules/orders/infrastructure/messaging/consumers/

Adapters de entrada para mensagens da fila.

- **Responsabilidade e limites:** Validar envelope e payload, delegar ao use case, deixar worker controlar ACK.
- **Exemplo concreto:** `ConfirmPayment` roda com Inbox + Order + Outbox numa transação.
- **O que evitar:** Deletar mensagem antes do commit ou engolir exceções.

#### src/modules/orders/infrastructure/messaging/consumers/payment-captured.consumer.ts

Traduz evento capturado em comando interno.

- **Responsabilidade e limites:** Validar tipo, versão, origem e payload financeiro; chamar `ConfirmPaymentUseCase`.
- **Exemplo concreto:** Evento duplicado retorna sucesso após deduplicação; worker remove mensagem.
- **O que evitar:** Aceitar valor float ou payload não validado.

```ts payment-captured.consumer.ts
@Injectable()
export class PaymentCapturedConsumer {
  constructor(private readonly confirm: ConfirmPaymentUseCase) {}
  async handle(raw: unknown) {
    const event = paymentCapturedEnvelopeSchema.parse(raw);
    await this.confirm.execute({
      eventId: event.eventId, orderId: event.data.orderId,
      paymentId: event.data.paymentId,
      amountMinor: event.data.amountMinor, currency: event.data.currency,
    });
  }
}
// Schema runtime e verificação de origem são necessários.
```

#### src/modules/orders/infrastructure/messaging/mappers/

Traduz fatos internos para envelopes de integração versionados.

- **Responsabilidade e limites:** Selecionar dados mínimos, manter `eventId` estável e serializar dinheiro.
- **Exemplo concreto:** `OrderPlacedEvent` vira `orders.placed.v1`.
- **O que evitar:** Gerar novo `eventId` a cada tentativa ou expor aggregate inteiro.

#### src/modules/orders/infrastructure/messaging/mappers/order-event.mapper.ts

Mapeia tipos de domínio a contratos externos. Pode ser injetado na aplicação através de contrato interno; a aplicação não deve importar infrastructure diretamente.

- **Responsabilidade e limites:** Gerar envelope com tipo, versão, data e identidade do fato.
- **Exemplo concreto:** `eventId` do domínio preservado no outbox e em retries.
- **O que evitar:** Publicar dentro do mapper ou converter evento desconhecido em payload genérico.

```ts order-event.mapper.ts
export function toIntegrationEvent(event: DomainEvent): EventEnvelope<unknown> {
  if (event instanceof OrderPlacedEvent) return {
    eventId: event.eventId, type: 'orders.placed.v1',
    occurredAt: event.occurredAt, aggregateId: event.aggregateId,
    data: { orderId: event.aggregateId,
      totalMinor: event.total.minor.toString(), currency: event.total.currency },
  };
  if (event instanceof OrderPaidEvent) return {
    eventId: event.eventId, type: 'orders.paid.v1',
    occurredAt: event.occurredAt, aggregateId: event.aggregateId,
    data: { orderId: event.aggregateId, paymentId: event.paymentId },
  };
  throw new Error('Evento sem mapeamento');
}
```

#### src/modules/orders/presentation/

Fronteira de entrada do módulo.

- **Responsabilidade e limites:** Autenticação, DTOs, transporte e resposta.
- **Exemplo concreto:** `POST /orders` transforma request em comando.
- **O que evitar:** Colocar SNS publish no controller.

#### src/modules/orders/presentation/http/

Adapta operações de Orders ao HTTP REST.

- **Responsabilidade e limites:** Controllers, DTOs e autorização.
- **Exemplo concreto:** `GET /orders/:id` consulta estado local.
- **O que evitar:** Confundir 201 com garantia de pagamento capturado.

#### src/modules/orders/presentation/http/orders.controller.ts

Controller fino que valida ator e delega criação/leitura.

- **Responsabilidade e limites:** Receber comando, chave idempotente e contexto autenticado; retornar status apropriado.
- **Exemplo concreto:** 201 para pedido persistido em `PENDING_PAYMENT`; processamento continua assíncrono.
- **O que evitar:** Aguardar todas as filas ou confiar em `customerId` enviado pelo body.

```ts orders.controller.ts
@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly place: PlaceOrderUseCase,
              private readonly getOrder: GetOrderUseCase) {}
  @Post()
  create(@Body() dto: PlaceOrderDto, @Req() req: AuthRequest,
         @Headers('idempotency-key') key: string) {
    return this.place.execute({
      customerId: req.user.customerId, cartId: dto.cartId,
      idempotencyKey: validateIdempotencyKey(key),
    });
  }
  @Get(':id')
  async get(@Param('id') id: string, @Req() req: AuthRequest) {
    const result = await this.getOrder.execute({ orderId: id, actorId: req.user.id });
    if (!result) throw new NotFoundException();
    return result;
  }
}
```

#### src/modules/orders/presentation/http/place-order.dto.ts

DTO HTTP com validação em runtime.

- **Responsabilidade e limites:** Aceitar apenas campos permitidos; preço e identidade vêm de fontes confiáveis.
- **Exemplo concreto:** `cartId` UUID passa pela validação antes do caso de uso.
- **O que evitar:** Usar interface TypeScript como única validação.

```ts place-order.dto.ts
export class PlaceOrderDto {
  @IsUUID()
  cartId!: string;
}
```

#### src/modules/orders/orders.module.ts

Monta providers do contexto e registra adapters/contratos.

- **Responsabilidade e limites:** Registrar controllers, factories e tokens; consumer é invocado pelo worker, não inicia polling sozinho.
- **Exemplo concreto:** API e Worker reutilizam casos de uso sem compartilhar instância do processo.
- **O que evitar:** Exportar repository interno de Orders para Payments.

```ts orders.module.ts
@Module({
  controllers: [OrdersController],
  providers: [PlaceOrderUseCase, ConfirmPaymentUseCase, GetOrderUseCase,
    PaymentCapturedConsumer],
  exports: [PaymentCapturedConsumer],
})
export class OrdersModule {}
// Providers com interfaces exigem tokens e factories;
// configuração de banco e UoW deve ser importada explicitamente.
```

## Payments — segundo contexto e integração PSP

Payments é dono das tentativas de pagamento e captura. O pedido não é pago apenas porque a cobrança foi solicitada. O fluxo usa um registro durável de tentativa e uma etapa externa idempotente, com reconciliação de falhas ambíguas.

#### src/modules/payments/

Contexto financeiro responsável por tentativas, captura e integração com PSP.

- **Responsabilidade e limites:** Lifecycle de pagamento, referência externa, validação de webhook e publicação de fatos.
- **Exemplo concreto:** `OrderPlaced` inicia tentativa; `PaymentCaptured` informa captura confirmada.
- **O que evitar:** Modificar tabela de Orders diretamente ou confundir pagamento com repasse.

#### src/modules/payments/domain/

Modela regras de pagamento independentes de fornecedor.

- **Responsabilidade e limites:** Estado, valor, moeda, referência e transições.
- **Exemplo concreto:** `CAPTURED` só após confirmação confiável do PSP.
- **O que evitar:** Usar enum de status externo como domínio sem tradução.

#### src/modules/payments/domain/aggregates/

Aggregate roots controlam consistência de tentativa.

- **Responsabilidade e limites:** Payment valida captura, identidade e valor.
- **Exemplo concreto:** Repetição de mesma captura é idempotente; valor divergente exige investigação.
- **O que evitar:** Permitir captura a partir de qualquer estado.

#### src/modules/payments/domain/aggregates/payment.aggregate.ts

Representa tentativa e transição de captura.

- **Responsabilidade e limites:** Manter referência de pedido, valor e estado; capturas repetidas não duplicam evento.
- **Exemplo concreto:** Uma tentativa `PENDING` torna-se `CAPTURED` uma única vez.
- **O que evitar:** Emitir evento quando PSP apenas aceita solicitação.

```ts payment.aggregate.ts
export class Payment extends AggregateRoot {
  private status: 'PENDING' | 'CAPTURED' = 'PENDING';
  constructor(readonly id: string, readonly orderId: string,
    readonly amount: Money) { super(); }

  capture(confirmed: Money) {
    if (!this.amount.equals(confirmed)) throw new Error('Valor divergente');
    if (this.status === 'CAPTURED') return false;
    this.status = 'CAPTURED';
    return true;
  }
}
// Reidratação, referências do PSP e estados de falha/estorno
// são extensões necessárias em implementação real.
```

#### src/modules/payments/application/

Coordena recebimento de `OrderPlaced`, tentativa de cobrança e confirmação de captura.

- **Responsabilidade e limites:** Transações locais, idempotência e integração externa por abstração.
- **Exemplo concreto:** A tentativa é salva antes de chamar PSP.
- **O que evitar:** Manter lock SQL durante HTTP remoto.

#### src/modules/payments/application/use-cases/

Operações da aplicação financeira.

- **Responsabilidade e limites:** Processar ordem de cobrança e confirmar resultado externo.
- **Exemplo concreto:** `RequestPayment` e `RecordCapture` têm garantias distintas.
- **O que evitar:** Juntar tudo em consumer gigante.

#### src/modules/payments/application/use-cases/request-payment.use-case.ts

Recebe fato `OrderPlaced` e cria uma tentativa durável. Neste guia, a tentativa é recuperável por job/reconciliação; o próprio consumer pode chamar PSP depois do commit.

- **Responsabilidade e limites:** Gravar Inbox e tentativa na mesma transação; usar chave estável no PSP. Em reentrega, recuperar tentativa existente e continuar se pendente, não simplesmente retornar.
- **Exemplo concreto:** Crash após commit e antes de PSP: reentrega ou reconciliador retoma a tentativa; chave idempotente evita duplicar cobrança.
- **O que evitar:** Registrar Inbox e retornar para sempre antes de garantir execução recuperável ou repetir cobrança ambígua sem reconciliação.

```ts request-payment.use-case.ts
@Injectable()
export class RequestPaymentUseCase {
  constructor(private readonly uow: UnitOfWork,
              private readonly gateway: PaymentGateway,
              private readonly payments: PaymentAttempts) {}

  async execute(event: OrderPlacedEnvelope) {
    const attempt = await this.uow.run(async tx => {
      await tx.inbox.tryInsert('payments.order-placed', event.eventId);
      // UNIQUE(order_id) no cenário de uma tentativa inicial;
      // tentativas adicionais exigem chave e política próprias.
      return tx.payments.getOrCreateAttempt(event.data.orderId,
        new Money(BigInt(event.data.totalMinor), event.data.currency));
    });
    if (attempt.needsSubmission) {
      // Fora da transação. Gateway deve oferecer idempotência ou reconciliação.
      const { providerRef } = await this.gateway.submit(attempt.id, attempt.amount);
      // Sem a referência do PSP, o webhook não encontra esta tentativa.
      await this.payments.recordSubmitted(attempt.id, providerRef);
    }
  }
}
// Respostas ambíguas: consultar PSP antes de nova tentativa.
// Job reconciliador durável é extensão recomendada da árvore.
```

#### src/modules/payments/application/use-cases/record-capture.use-case.ts

Processa captura verificada por webhook ou reconciliação.

- **Responsabilidade e limites:** Identificar tentativa por referência registrada; deduplicar evento PSP e salvar estado + Outbox.
- **Exemplo concreto:** Webhook duplicado não gera segundo `PaymentCaptured`.
- **O que evitar:** Confiar em `orderId` enviado por terceiro sem correlacionar tentativa local.

```ts record-capture.use-case.ts
@Injectable()
export class RecordCaptureUseCase {
  constructor(private readonly uow: UnitOfWork) {}

  async execute(input: VerifiedCapture) {
    await this.uow.run(async tx => {
      const first = await tx.inbox.tryInsert('payments.psp-capture', input.providerEventId);
      if (!first) return;
      const payment = await tx.payments.findByProviderRefForUpdate(input.providerRef);
      if (!payment) throw new Error('Pagamento desconhecido');
      if (payment.capture(input.amount)) {
        await tx.payments.update(payment);
        await tx.outbox.append(toPaymentCapturedEnvelope(payment));
      }
    });
  }
}
// Identidade do provedor + conta deve compor a deduplicação
// quando IDs externos não são globalmente únicos.
```

#### src/modules/payments/infrastructure/

Implementações de banco, PSP e mensageria.

- **Responsabilidade e limites:** Traduzir tecnologia e manter limites financeiros.
- **Exemplo concreto:** PSP adapter usa HTTPS e credenciais injetadas.
- **O que evitar:** Colocar regra de captura no SDK wrapper.

#### src/modules/payments/infrastructure/persistence/

Persistência de tentativas e referências do PSP.

- **Responsabilidade e limites:** Unicidade, locks e mapeamento de estados.
- **Exemplo concreto:** Uma referência externa aponta a uma tentativa conhecida.
- **O que evitar:** Salvar apenas status em memória.

#### src/modules/payments/infrastructure/persistence/payment.repository.impl.ts

Repository concreto de pagamentos, ligado à transação.

- **Responsabilidade e limites:** Criar tentativa idempotente, localizar por referência e atualizar com concorrência controlada.
- **Exemplo concreto:** `UNIQUE(order_id)` na tentativa inicial e `UNIQUE(provider,account,provider_ref)`.
- **O que evitar:** Consultar e inserir sem constraint ou guardar dados de cartão sem necessidade.

```ts payment.repository.impl.ts
export class TypeOrmPaymentRepository {
  constructor(protected readonly em: EntityManager) {}

  // Insert idempotente, parte do repository.
  async insertAttempt(id: string, orderId: string, total: Money) {
    await this.em.query(
      'INSERT INTO payments (id, order_id, status, total_minor, currency) ' +
      'VALUES ($1,$2,$3,$4,$5) ON CONFLICT (order_id) DO NOTHING',
      [id, orderId, 'PENDING', total.minor.toString(), total.currency]);
  }
}
// Ler tentativa existente com lock e conferir valor/moeda.
// Schema, mapper e migrations próprios são necessários.
```

#### src/modules/payments/infrastructure/integrations/

Adapters de serviços externos, sobretudo PSP.

- **Responsabilidade e limites:** Timeout, idempotência, tradução de erros e autenticação.
- **Exemplo concreto:** Timeout de submit exige consulta por referência antes de retry.
- **O que evitar:** Repetir POST financeiro sem proteção.

#### src/modules/payments/infrastructure/integrations/payment-gateway.adapter.ts

Comunica-se com PSP por contrato de aplicação. Cada fornecedor possui semântica de idempotência própria.

- **Responsabilidade e limites:** Enviar tentativa com chave estável, tratar resposta, timeout e consulta de status.
- **Exemplo concreto:** Mesmo `attemptId` é reutilizado nas tentativas de submissão.
- **O que evitar:** Assumir HTTP 200 = captura, ou confiar em chave de idempotência não suportada.

```ts payment-gateway.adapter.ts
export class PaymentGatewayAdapter implements PaymentGateway {
  constructor(private readonly endpoint: string, private readonly token: string) {}

  async submit(attemptId: string, amount: Money) {
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json',
        authorization: 'Bearer ' + this.token,
        'idempotency-key': attemptId },
      body: JSON.stringify({
        reference: attemptId, amountMinor: amount.minor.toString(),
        currency: amount.currency,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw classifyGatewayError(res.status);
    return parseProviderResponse(await res.json());
  }
}
// Endpoint, payload e política de reconciliação dependem do PSP.
```

#### src/modules/payments/infrastructure/messaging/

Entrada de eventos do contexto Orders.

- **Responsabilidade e limites:** Consumidores e tradução de contrato.
- **Exemplo concreto:** `OrderPlaced` dispara tentativa de pagamento.
- **O que evitar:** Acessar diretamente order repository.

#### src/modules/payments/infrastructure/messaging/consumers/

Adapters da fila de payments.

- **Responsabilidade e limites:** Validar mensagens, delegar operações e retornar sucesso apenas após etapa recuperável.
- **Exemplo concreto:** Worker trata `DeleteMessage` após handle.
- **O que evitar:** ACK antes de persistir ou duplicar regra.

#### src/modules/payments/infrastructure/messaging/consumers/order-placed.consumer.ts

Recebe contrato externo `orders.placed.v1`.

- **Responsabilidade e limites:** Validar envelope e origem; encaminhar para `RequestPaymentUseCase`.
- **Exemplo concreto:** Reentrega recupera tentativa existente.
- **O que evitar:** Recriar `paymentId` a cada mensagem.

```ts order-placed.consumer.ts
@Injectable()
export class OrderPlacedConsumer {
  constructor(private readonly requestPayment: RequestPaymentUseCase) {}
  async handle(raw: unknown) {
    const event = orderPlacedEnvelopeSchema.parse(raw);
    await this.requestPayment.execute(event);
  }
}
```

#### src/modules/payments/presentation/

Entrada de operações financeiras e webhooks.

- **Responsabilidade e limites:** Validar protocolo e identidade do emissor.
- **Exemplo concreto:** Webhook recebe confirmação do PSP.
- **O que evitar:** Aceitar callback do navegador como captura.

#### src/modules/payments/presentation/http/

Rotas HTTP de integração com PSP.

- **Responsabilidade e limites:** Verificar assinatura e timestamp conforme fornecedor; responder após persistência.
- **Exemplo concreto:** Evento válido é traduzido para comando.
- **O que evitar:** Usar JSON reconstruído na verificação quando assinatura exige raw body.

#### src/modules/payments/presentation/http/payment-webhook.controller.ts

Verifica webhook antes de processar captura.

- **Responsabilidade e limites:** Autenticar assinatura sobre bytes originais, rejeitar replay conforme política do PSP e deduplicar referência.
- **Exemplo concreto:** Receber webhook capturado, consultar/reconciliar quando necessário, chamar use case.
- **O que evitar:** Comparar assinatura sem validação do algoritmo ou aceitar payload arbitrário.

```ts payment-webhook.controller.ts
@Controller('webhooks/payments')
export class PaymentWebhookController {
  constructor(private readonly capture: RecordCaptureUseCase,
              private readonly verifier: ProviderWebhookVerifier) {}
  @Post()
  @HttpCode(200)
  async handle(@Req() req: RawBodyRequest<Request>) {
    const input = await this.verifier.verifyAndParse(req.rawBody, req.headers);
    if (input.type === 'capture') await this.capture.execute(input.capture);
    return { received: true };
  }
}
// Verifier implementa protocolo específico e políticas do fornecedor.
```

#### src/modules/payments/contracts/

Contratos externos de Payments.

- **Responsabilidade e limites:** Definir fatos estáveis sem expor aggregate interno.
- **Exemplo concreto:** Orders importa `PaymentCapturedV1`.
- **O que evitar:** Compartilhar ORM Entity com consumidor.

#### src/modules/payments/contracts/events/

Eventos de integração do contexto.

- **Responsabilidade e limites:** Schemas runtime e evolução compatível.
- **Exemplo concreto:** `PaymentCaptured` contém correlação financeira.
- **O que evitar:** Publicar credenciais ou dados de cartão.

#### src/modules/payments/contracts/events/v1/

Versão inicial dos contratos financeiros.

- **Responsabilidade e limites:** Manter unidade monetária e significado documentados.
- **Exemplo concreto:** Mudança semântica exige nova versão.
- **O que evitar:** Reinterpretar status capturado sem versão.

#### src/modules/payments/contracts/events/v1/payment-captured.v1.ts

Fato de captura financeira confirmada.

- **Responsabilidade e limites:** `orderId`, `paymentId`, `amountMinor` e `currency`; `eventId` no envelope.
- **Exemplo concreto:** Orders valida valor e moeda antes de mudar status.
- **O que evitar:** Emitir em mera solicitação de pagamento.

```ts payment-captured.v1.ts
export type PaymentCapturedV1 = {
  orderId: string; paymentId: string;
  amountMinor: string; currency: string;
};
export const PAYMENT_CAPTURED_V1 = 'payments.captured.v1';
```

#### src/modules/payments/payments.module.ts

Monta contexto financeiro.

- **Responsabilidade e limites:** Providers, controllers, gateway e consumer; dependências injetadas.
- **Exemplo concreto:** Worker seleciona `OrderPlacedConsumer`; API expõe webhook.
- **O que evitar:** Instanciar PSP dentro do aggregate ou iniciar polling no módulo de API.

```ts payments.module.ts
@Module({
  controllers: [PaymentWebhookController],
  providers: [RequestPaymentUseCase, RecordCaptureUseCase, OrderPlacedConsumer],
  exports: [OrderPlacedConsumer],
})
export class PaymentsModule {}
// Completar factories, tokens, verifier e adapters.
```

## Shared — kernel e infraestrutura de banco

Os componentes compartilhados implementam mecanismos reutilizáveis, não regras específicas de Orders ou Payments. Mesmo quando os contextos compartilham banco e codebase, cada um é dono de suas tabelas.

#### src/shared/

Agrupa mecanismos usados por mais de um contexto.

- **Responsabilidade e limites:** Kernel, banco, mensageria, observabilidade e apresentação.
- **Exemplo concreto:** Order e Payment usam a mesma abstração de `AggregateRoot` sem compartilhar identidade ou regras.
- **O que evitar:** Transformar shared em dependência universal de domínio; Money de Payments deve ser local ou um contrato compartilhado governado, não importação do domínio interno de Orders.

#### src/shared/kernel/

Primitivas de domínio independentes de frameworks.

- **Responsabilidade e limites:** Contrato de eventos e registro de fatos nos aggregates.
- **Exemplo concreto:** Eventos podem ser coletados para persistência transacional.
- **O que evitar:** Incluir SDK SNS ou TypeORM em classe-base.

#### src/shared/kernel/aggregate-root.ts

Base opcional para guardar eventos pendentes gerados pelo aggregate.

- **Responsabilidade e limites:** Registrar e expor cópia de eventos, limpar somente após commit confirmado.
- **Exemplo concreto:** Order registra `OrderPlaced` sem publicar diretamente.
- **O que evitar:** Drenar eventos antes da persistência e perdê-los em rollback.

```ts aggregate-root.ts
export abstract class AggregateRoot {
  private pending: DomainEvent[] = [];
  protected record(event: DomainEvent) { this.pending.push(event); }
  getEvents(): readonly DomainEvent[] { return [...this.pending]; }
  clearEventsAfterCommit() { this.pending = []; }
}
```

#### src/shared/kernel/domain-event.ts

Contrato de fatos internos de negócio.

- **Responsabilidade e limites:** Identidade do evento, aggregate, tipo e instante.
- **Exemplo concreto:** `OrderPlacedEvent` implementa o contrato sem conhecer transporte.
- **O que evitar:** Usar receipt handle SQS como identidade de domínio.

```ts domain-event.ts
export interface DomainEvent {
  readonly eventId: string;
  readonly aggregateId: string;
  readonly type: string;
  readonly occurredAt: string;
}
```

#### src/shared/infrastructure/

Implementações técnicas comuns aos módulos.

- **Responsabilidade e limites:** Recursos de persistência, comunicação e observabilidade.
- **Exemplo concreto:** UoW e Outbox são mecanismos transversais.
- **O que evitar:** Colocar regra de negócio global ou compartilhar `EntityManager` mutável entre requests.

#### src/shared/infrastructure/database/

Configura banco e fornece fronteiras transacionais.

- **Responsabilidade e limites:** `DataSource`, migrations e unidades de trabalho.
- **Exemplo concreto:** Orders grava pedido e outbox usando mesmo manager.
- **O que evitar:** Supor que compartilhar cluster implica transação entre todos os contextos.

#### src/shared/infrastructure/database/data-source.ts

Instância TypeORM responsável por pool e acesso a entidades.

- **Responsabilidade e limites:** Inicialização, lifecycle, configuração e registro de migrations/entities.
- **Exemplo concreto:** API e worker possuem pools independentes, dimensionados por réplicas.
- **O que evitar:** Inicializar nova conexão a cada mensagem ou sincronizar schema em produção.

```ts data-source.ts
export const dataSource = new DataSource({
  ...databaseConfig(),
  entities: [OrderOrmEntity, OutboxOrmEntity, InboxOrmEntity],
  migrations: ['dist/**/migrations/*.js'],
});
// Adicionar entidades de pagamentos/idempotência e inicializar via DI.
// Ajustar caminhos e TLS ao build real.
```

#### src/shared/infrastructure/database/unit-of-work.ts

Coordena transação local e fornece repositories vinculados ao mesmo `EntityManager`.

- **Responsabilidade e limites:** Executar callback com transação; rollback automático em falha; não publicar no broker dentro da transação.
- **Exemplo concreto:** Inserção de Order e Outbox é uma única unidade de consistência.
- **O que evitar:** Usar repository injetado globalmente para uma parte da transação.

```ts unit-of-work.ts
@Injectable()
export class UnitOfWork {
  constructor(private readonly db: DataSource) {}
  async run<T>(work: (tx: TransactionScope) => Promise<T>): Promise<T> {
    return this.db.transaction(async manager => {
      const tx = makeTransactionScope(manager);
      return work(tx);
    });
  }
}
// TransactionScope agrupa adapters do contexto; makeTransactionScope
// instancia todos com o mesmo manager. Evitar dependências circulares
// usando factories específicas de cada contexto.
```

#### src/shared/infrastructure/database/migrations/

Evolução versionada do schema PostgreSQL.

- **Responsabilidade e limites:** Criar tabelas, índices, constraints e alterações compatíveis; aplicar antes de ativar workers dependentes.
- **Exemplo concreto:** Adicionar campos opcionais de envelope antes de consumidores novos.
- **O que evitar:** Executar migrations em cada mensagem ou usar sincronização automática destrutiva.

## Mensageria — contratos, Event Bus, Outbox e Inbox

O produtor persiste estado + evento numa transação. O worker publica depois. O consumidor registra Inbox + efeito numa segunda transação. Esse desenho reduz perda de eventos e efeitos duplicados sem alegar exatamente uma vez.

```animacao
outbox
```

#### src/shared/infrastructure/messaging/

Mecanismos comuns de transporte e confiabilidade.

- **Responsabilidade e limites:** Contratos, SNS, SQS, Outbox, Inbox, retry e DLQ.
- **Exemplo concreto:** Orders e Payments usam o mesmo framework de entrega, com filas próprias.
- **O que evitar:** Centralizar regras de todos os consumidores no worker.

#### src/shared/infrastructure/messaging/contracts/

Representações comuns de transporte.

- **Responsabilidade e limites:** Envelope genérico e esquema de validação; payloads específicos pertencem aos contextos.
- **Exemplo concreto:** `eventId` e type existem em toda mensagem de integração.
- **O que evitar:** Usar tipo TypeScript como substituto de validação runtime.

#### src/shared/infrastructure/messaging/contracts/event-envelope.ts

Formato padrão de integração independente do broker.

- **Responsabilidade e limites:** Identidade estável, tipo/versionamento, `aggregateId`, instante, correlação e payload. Se multi-tenant, exigir `tenantId` nas mensagens tenant-scoped.
- **Exemplo concreto:** Uma publicação repetida conserva `eventId`; o SQS message ID pode mudar.
- **O que evitar:** Usar `eventId` novo a cada retry ou colocar dados sensíveis nos atributos.

```ts event-envelope.ts
export type EventEnvelope<T> = {
  eventId: string;
  type: string; // ex.: orders.placed.v1
  aggregateId: string;
  occurredAt: string;
  correlationId?: string;
  causationId?: string;
  tenantId?: string;
  data: T;
};
// Contratos específicos validam todos os campos em runtime.
```

#### src/shared/infrastructure/messaging/event-bus/

Abstrai publicação de integração, normalmente usada pelo Outbox worker, não pelo domínio.

- **Responsabilidade e limites:** Enviar envelope e definir semântica de sucesso/falha.
- **Exemplo concreto:** Trocar adapter SNS não altera Order.
- **O que evitar:** Confundir publish resolvido com processamento downstream.

#### src/shared/infrastructure/messaging/event-bus/event-bus.interface.ts

Contrato mínimo de publicação.

- **Responsabilidade e limites:** Receber envelope e indicar aceitação pelo transporte.
- **Exemplo concreto:** Worker pode usar fake para simular erro de publicação.
- **O que evitar:** Expor tipos `PublishCommand` do AWS SDK no contrato.

```ts event-bus.interface.ts
export interface EventBus {
  publish(event: EventEnvelope<unknown>): Promise<void>;
}
export const EVENT_BUS = Symbol('EVENT_BUS');
```

#### src/shared/infrastructure/messaging/event-bus/sns-event-bus.ts

Implementa `EventBus` publicando no tópico SNS. Atributo `eventType` permite filtrar assinaturas.

- **Responsabilidade e limites:** Usar SDK AWS v3 e credenciais IAM da workload; preservar envelope e `correlationId`.
- **Exemplo concreto:** `orders.placed.v1` chega à fila payments; `payments.captured.v1` chega à fila orders.
- **O que evitar:** Criar tópico por mensagem, hardcode de access key ou confundir Publish com confirmação de entrega a todas as filas.

```ts sns-event-bus.ts
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

export class SnsEventBus implements EventBus {
  constructor(private readonly sns: SNSClient, private readonly topicArn: string) {}
  async publish(event: EventEnvelope<unknown>) {
    await this.sns.send(new PublishCommand({
      TopicArn: this.topicArn,
      Message: JSON.stringify(event),
      MessageAttributes: {
        eventType: { DataType: 'String', StringValue: event.type },
      },
    }));
  }
}
```

#### src/shared/infrastructure/messaging/outbox/

Transactional Outbox registra eventos duráveis junto ao estado de negócio.

- **Responsabilidade e limites:** Tabela, claim/lease, publicação e confirmação; preservar ID em cada tentativa.
- **Exemplo concreto:** Banco confirma pedido e evento mesmo quando SNS está temporariamente indisponível.
- **O que evitar:** Gravar outbox em banco separado da transação ou publicar antes do commit.

#### src/shared/infrastructure/messaging/outbox/outbox.orm-entity.ts

Modelo físico dos eventos pendentes. O schema precisa suportar concorrência de workers e recuperação de leases.

- **Responsabilidade e limites:** `eventId` único, payload, timestamps, status de envio, attempts, `nextAttemptAt` e lease token/expiração.
- **Exemplo concreto:** Worker reivindica lote; crash libera trabalho após expiração.
- **O que evitar:** Manter apenas flag sent sem mecanismo de claim ou guardar senha no payload.

```sql create-outbox.sql
CREATE TABLE outbox (
  event_id uuid PRIMARY KEY,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_token uuid,
  lease_until timestamptz,
  last_error text
);
CREATE INDEX outbox_pending_idx ON outbox(next_attempt_at, created_at)
  WHERE published_at IS NULL;
-- Mapear colunas em OutboxOrmEntity no TypeORM.
```

#### src/shared/infrastructure/messaging/outbox/outbox.repository.ts

Implementa inserção transacional e operações de claim/mark/retry. O claim é curto e não mantém lock durante I/O externo.

- **Responsabilidade e limites:** Inserir com manager atual; adquirir lote usando `FOR UPDATE SKIP LOCKED` e lease; confirmar somente com token correspondente.
- **Exemplo concreto:** Dois workers não reivindicam a mesma linha enquanto lease é válido.
- **O que evitar:** Selecionar pendentes sem lock/lease, marcar publicado antes de SNS ou segurar transação durante publish.

```sql claim-outbox.sql
WITH candidates AS (
  SELECT event_id FROM outbox
  WHERE published_at IS NULL
    AND next_attempt_at <= now()
    AND (lease_until IS NULL OR lease_until < now())
  ORDER BY created_at, event_id
  LIMIT $1 FOR UPDATE SKIP LOCKED
)
UPDATE outbox o
SET lease_token = $2, lease_until = now() + interval '60 seconds',
    attempts = attempts + 1
FROM candidates c
WHERE o.event_id = c.event_id
RETURNING o.*;
-- Executar em transação curta e confirmar antes de publicar.
-- UPDATE de conclusão deve conferir event_id e lease_token.
```

#### src/shared/infrastructure/messaging/outbox/outbox-publisher.worker.ts

Publica registros reivindicados em lotes com concorrência limitada.

- **Responsabilidade e limites:** Claim, publish, marcar enviado ou reagendar; renovar lease quando necessário, monitorar falhas persistentes.
- **Exemplo concreto:** Se SNS aceitar evento mas worker cair antes de marcar, outro worker pode republicar; Inbox absorve duplicação.
- **O que evitar:** Tratar falha de mark como certeza de que SNS não recebeu; deletar evento perdido ou fazer polling agressivo.

```ts outbox-publisher.worker.ts
@Injectable()
export class OutboxPublisherWorker {
  constructor(private readonly outbox: OutboxRepository,
              @Inject(EVENT_BUS) private readonly bus: EventBus) {}

  async tick() {
    const token = randomUUID();
    const batch = await this.outbox.claim(10, token);
    await Promise.allSettled(batch.map(async row => {
      try {
        await this.bus.publish(row.payload);
        await this.outbox.markPublished(row.eventId, token);
      } catch (err) {
        await this.outbox.reschedule(row.eventId, token,
          retryDelay(row.attempts), sanitizeError(err));
      }
    }));
  }
}
// Implementar loop com delay, lease/timeout, limite de concorrência,
// alertas e política para registros persistentemente falhos.
```

#### src/shared/infrastructure/messaging/inbox/

Registro de processamento para deduplicar efeitos locais. Não é a fila de entrada propriamente dita.

- **Responsabilidade e limites:** Unique por identidade do consumidor e evento, efeito e registro na mesma transação.
- **Exemplo concreto:** Evento E recebido por Orders e Analytics tem deduplicação independente.
- **O que evitar:** Marcar Inbox fora da transação ou usar identificador de mensagem SQS em vez de `eventId`.

#### src/shared/infrastructure/messaging/inbox/inbox.orm-entity.ts

Modelo físico de eventos processados.

- **Responsabilidade e limites:** Chave composta consumer + `eventId`, timestamp e escopo adicional quando necessário.
- **Exemplo concreto:** Uma segunda entrega de E ao mesmo consumidor não cria nova linha.
- **O que evitar:** Apagar registros antes da janela máxima de replay/idempotência.

```sql create-inbox.sql
CREATE TABLE inbox (
  consumer text NOT NULL,
  event_id text NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer, event_id)
);
-- Se multi-tenant, incluir tenant_id conforme contrato e isolamento.
-- Mapear o schema em InboxOrmEntity.
```

#### src/shared/infrastructure/messaging/inbox/inbox.repository.ts

Opera inserção atômica para determinar primeira entrega.

- **Responsabilidade e limites:** Usar `INSERT ON CONFLICT DO NOTHING RETURNING` com o mesmo manager do efeito.
- **Exemplo concreto:** Duas mensagens simultâneas disputam a mesma chave; somente uma registra efeito.
- **O que evitar:** `SELECT` seguido de `INSERT` sem unique ou capturar duplicate key deixando transação abortada.

```ts inbox.repository.ts
export class InboxRepository {
  constructor(private readonly em: EntityManager) {}

  async tryInsert(consumer: string, eventId: string): Promise<boolean> {
    const rows = await this.em.query(
      'INSERT INTO inbox(consumer,event_id) VALUES ($1,$2) ' +
      'ON CONFLICT DO NOTHING RETURNING event_id',
      [consumer, eventId]);
    return rows.length === 1;
  }
}
```

## SQS — consumo, retry e dead-letter

SQS fornece entrega durável por fila. Uma mensagem recebida fica invisível temporariamente; após sucesso o worker deve removê-la usando receipt handle atual. Falha antes da remoção pode resultar em reentrega.

#### src/shared/infrastructure/messaging/sqs/

Implementações de transporte de consumo AWS.

- **Responsabilidade e limites:** Cliente SDK, registro de filas/handlers e worker com polling.
- **Exemplo concreto:** Cada fila atende um consumidor lógico independente.
- **O que evitar:** Usar uma fila compartilhada esperando que todos os contextos recebam cada evento.

#### src/shared/infrastructure/messaging/sqs/sqs-client.ts

Instância do cliente AWS SDK v3.

- **Responsabilidade e limites:** Configurar região, credenciais da workload e timeouts adequados ao long polling.
- **Exemplo concreto:** IAM role de ECS fornece credenciais temporárias sem chave no código.
- **O que evitar:** Criar novo cliente por mensagem ou embutir access key.

```ts sqs-client.ts
import { SQSClient } from '@aws-sdk/client-sqs';
export const sqs = new SQSClient({ region: messagingConfig().region });
```

#### src/shared/infrastructure/messaging/sqs/queue-registry.ts

Mapeia filas configuradas para tipos de evento e handlers autorizados.

- **Responsabilidade e limites:** Definir seleção de filas por worker e despacho por contrato; validar configuração na inicialização.
- **Exemplo concreto:** payments queue recebe apenas `orders.placed.v1`; orders queue recebe `payments.captured.v1`.
- **O que evitar:** Despachar nome de classe arbitrário recebido da mensagem ou aceitar evento não permitido.

```ts queue-registry.ts
export type QueueBinding = {
  url: string; type: string; handle(raw: unknown): Promise<void>;
};

@Injectable()
export class QueueRegistry {
  constructor(private readonly config: ConfigService,
              private readonly orderPlaced: OrderPlacedConsumer,
              private readonly paymentCaptured: PaymentCapturedConsumer) {}

  bindings(): QueueBinding[] {
    return [
      { url: this.config.getOrThrow('PAYMENTS_QUEUE_URL'), type: 'orders.placed.v1',
        handle: raw => this.orderPlaced.handle(raw) },
      { url: this.config.getOrThrow('ORDERS_QUEUE_URL'), type: 'payments.captured.v1',
        handle: raw => this.paymentCaptured.handle(raw) },
    ];
  }
}
// Selecionar filas por deployment.
```

#### src/shared/infrastructure/messaging/sqs/sqs-consumer.worker.ts

Worker long-polling que recebe mensagens, valida e chama o consumer. `DeleteMessage` é equivalente ao reconhecimento de conclusão.

- **Responsabilidade e limites:** Respeitar concorrência, visibility timeout, backpressure, shutdown e erros. Estender visibilidade para trabalho longo; não garantir ausência de duplicatas.
- **Exemplo concreto:** Commit concluído + delete falha: mensagem reaparece e Inbox impede efeito duplicado.
- **O que evitar:** Deletar antes de commit, processar lote sem limite ou usar `messageId` como receipt handle.

```ts sqs-consumer.worker.ts
@Injectable()
export class SqsConsumerWorker {
  private readonly logger = logger.child({ worker: 'sqs-consumer' });
  constructor(private readonly sqs: SQSClient) {}

  async poll(binding: QueueBinding) {
    const response = await this.sqs.send(new ReceiveMessageCommand({
      QueueUrl: binding.url, MaxNumberOfMessages: 10,
      WaitTimeSeconds: 20, VisibilityTimeout: 60,
      MessageSystemAttributeNames: ['ApproximateReceiveCount'],
    }));
    await Promise.allSettled((response.Messages ?? []).map(async msg => {
      try {
        if (!msg.ReceiptHandle || !msg.Body) throw new Error('Mensagem inválida');
        const raw = JSON.parse(msg.Body);
        if (raw.type !== binding.type) throw new Error('Tipo inesperado');
        await binding.handle(raw);
        await this.sqs.send(new DeleteMessageCommand({
          QueueUrl: binding.url, ReceiptHandle: msg.ReceiptHandle,
        }));
      } catch (err) {
        this.logger.warn({ messageId: msg.MessageId, errorType: errorName(err) });
        // Não deletar. Aplicar política de visibilidade/retry;
        // redrive policy move para DLQ após limite de recebimentos.
      }
    }));
  }
}
// Exemplo usa raw_message_delivery=true no SNS.
// Aplicar semáforo global e heartbeat de visibilidade, se necessário.
```

#### src/shared/infrastructure/messaging/retry/

Política de recuperação de falhas transitórias.

- **Responsabilidade e limites:** Classificar erro, limitar tentativas e aplicar backoff com jitter; no SQS pode usar `ChangeMessageVisibility` ou fila de retry conforme desenho.
- **Exemplo concreto:** Timeout temporário recebe atraso; schema inválido é classificado como permanente e encaminhado conforme política de quarentena.
- **O que evitar:** Retry infinito, tempestade de chamadas ou repetir efeito financeiro sem chave idempotente.

#### src/shared/infrastructure/messaging/retry/retry-policy.ts

Centraliza critérios para erro recuperável/permanente, número máximo de tentativas e atraso.

- **Responsabilidade e limites:** Devolver decisão explícita e observável; preservar `eventId`.
- **Exemplo concreto:** 503 pode retentar; payload incompatível não deve gerar retry sem fim.
- **O que evitar:** Classificar toda exceção como transitória ou reenviar mensagem mudando `eventId`.

```ts retry-policy.ts
type RetryDecision = { retry: boolean; delayMs: number };
export function decide(error: unknown, attempt: number): RetryDecision {
  if (attempt >= 5 || isPermanent(error)) return { retry: false, delayMs: 0 };
  return { retry: true, delayMs: retryDelay(attempt) };
}
// Para falha permanente, usar quarentena/redrive policy definida;
// não remover a mensagem sem registro durável de descarte.

export function retryDelay(attempt: number, baseMs = 1000, capMs = 60000) {
  const limit = Math.min(capMs, baseMs * 2 ** Math.min(attempt, 16));
  return Math.floor(Math.random() * limit);
}
// Para SQS, converter em segundos e respeitar limites de visibilidade.
// Distinguir retry de publicação (Outbox) de retry de consumo.
```

#### src/shared/infrastructure/messaging/dead-letter/

DLQ isola mensagens que excederam a política de processamento. Deve gerar alerta e investigação.

- **Responsabilidade e limites:** Conservar envelope, controlar retenção e acesso; planejar redrive seguro.
- **Exemplo concreto:** Uma incompatibilidade de schema causa falhas; após deploy corretivo, mensagem é reprocessada.
- **O que evitar:** Usar DLQ como descarte silencioso ou redrive indiscriminado.

#### src/shared/infrastructure/messaging/dead-letter/dlq-redrive.service.ts

Ferramenta administrativa de reprocessamento. Pode iniciar redrive nativo da fila ou implementar replay controlado conforme necessidade.

- **Responsabilidade e limites:** Autorizar operador, registrar motivo, limitar velocidade e preservar `eventId`; verificar causa corrigida.
- **Exemplo concreto:** Reprocessar lote após correção e acompanhar age/depth da fila.
- **O que evitar:** Permitir redrive anônimo, redrive com consumidor quebrado ou alterar payload financeiro sem auditoria.

```ts dlq-redrive.service.ts
import { StartMessageMoveTaskCommand } from '@aws-sdk/client-sqs';
export async function redrive(sourceDlqArn: string, destinationArn: string) {
  // Pré-condições: autorização, allowlist de filas, auditoria e correção.
  return sqs.send(new StartMessageMoveTaskCommand({
    SourceArn: sourceDlqArn, DestinationArn: destinationArn,
    MaxNumberOfMessagesPerSecond: 10,
  }));
}
// Operação privilegiada separada do worker normal.
```

## Observabilidade e apresentação compartilhada

Em EDA, uma operação atravessa processos e tempo. É preciso correlacionar eventos, tentativas, filas e transações sem depender apenas de logs HTTP.

#### src/shared/infrastructure/observability/

Centraliza logs, métricas e tracing distribuído.

- **Responsabilidade e limites:** Instrumentação técnica, `correlationId`, `eventId`, latência e alertas.
- **Exemplo concreto:** Seguir `OrderPlaced` até `PaymentCaptured` mesmo após reentrega.
- **O que evitar:** Registrar payload sensível, ou usar `eventId` como label de todas as métricas.

#### src/shared/infrastructure/observability/logger.ts

Logging estruturado e sanitizado.

- **Responsabilidade e limites:** Registrar operação, evento, tentativa e classe de erro; proteger segredos e PII.
- **Exemplo concreto:** Investigar mensagem por `eventId` e consumidor.
- **O que evitar:** Registrar body integral do PSP ou token.

```ts logger.ts
// '*.token' também cobre o campo dentro de um objeto, como headers.token.
export const logger = pino({
  redact: ['password', 'token', 'authorization',
    '*.password', '*.token', '*.authorization'],
});
// No consumer:
// logger.info({ eventId, consumer: 'orders.payment-captured' }, 'Processado');
```

#### src/shared/infrastructure/observability/tracing.ts

Propaga contexto distribuído entre API, outbox e consumer. A publicação assíncrona pode usar span links ou propagação conforme desenho.

- **Responsabilidade e limites:** Instrumentar HTTP, SQL e broker; preservar contexto de rastreamento em envelope/metadados apropriados.
- **Exemplo concreto:** Um trace conecta criação, publicação e consumo, mesmo quando processamento ocorre depois.
- **O que evitar:** Assumir que `AsyncLocalStorage` atravessa filas ou criar trace sem relação com evento.

```ts tracing.ts
// Esboço OpenTelemetry: extrair contexto validado e iniciar span.
const tracer = trace.getTracer('worker');

export async function traceConsume<T>(event: T, messageTraceHeaders: unknown,
  handle: (event: T) => Promise<void>) {
  const parent = propagation.extract(ROOT_CONTEXT, messageTraceHeaders);
  await tracer.startActiveSpan('orders.consume', {}, parent, async span => {
    try { await handle(event); }
    catch (err) {
      span.recordException(sanitizeError(err));
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    }
    finally { span.end(); }
  });
}
```

#### src/shared/infrastructure/observability/metrics.ts

Mede saúde e desempenho da EDA.

- **Responsabilidade e limites:** Contadores de sucesso/falha, latência de consumo, idade do outbox, backlog, retries e DLQ; labels de baixa cardinalidade.
- **Exemplo concreto:** Oldest unpublished age cresce quando broker está indisponível, mesmo se API responde normalmente.
- **O que evitar:** Monitorar só CPU e HTTP 5xx, ou usar `eventId` como label de métrica.

```ts metrics.ts
const meter = metrics.getMeter('worker');
const processed = meter.createCounter('events.processed');
const processingDuration = meter.createHistogram('events.processing.duration',
  { unit: 'ms' });

export function recordProcessed(durationMs: number) {
  processed.add(1, { consumer: 'orders.payment-captured', result: 'ok' });
  processingDuration.record(durationMs, { consumer: 'orders.payment-captured' });
}
```

#### src/shared/presentation/

Mecanismos de transporte compartilhados pela API.

- **Responsabilidade e limites:** Tradução de erros e respostas sem expor infraestrutura.
- **Exemplo concreto:** Erro de domínio vira 422/409 conforme política.
- **O que evitar:** Usar `HttpException` como contrato universal de eventos.

#### src/shared/presentation/http/

Componentes específicos de HTTP.

- **Responsabilidade e limites:** Filters e mecanismos de apresentação comuns.
- **Exemplo concreto:** Responder erro padronizado sem stack trace.
- **O que evitar:** Reutilizar filtro HTTP para decidir ACK de SQS.

#### src/shared/presentation/http/exception.filter.ts

Filtro NestJS que traduz exceções em respostas seguras.

- **Responsabilidade e limites:** Mapear erros conhecidos, preservar status apropriado, sanitizar erro inesperado e registrar correlação.
- **Exemplo concreto:** Pedido inexistente vira 404; conflito de estado vira 409; falha técnica vira 500.
- **O que evitar:** Retornar SQL ou mensagens internas do PSP.

```ts exception.filter.ts
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const mapped = mapSafeHttpError(error);
    res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
  }
}
// Registrado no main.ts; mapeamento não revela detalhes internos.
```

## Infrastructure as Code — SNS, SQS, IAM e alarmes

A pasta infrastructure/ na raiz contém a infraestrutura declarativa, distinta da pasta infrastructure/ de cada contexto (implementações do software). Os exemplos são fragmentos Terraform; provider, variáveis, outputs, backend remoto, criptografia e ambientes precisam ser definidos para aplicação real.

#### infrastructure/

Recursos externos necessários à execução.

- **Responsabilidade e limites:** Definir broker, permissões e monitoramento fora do código de negócio.
- **Exemplo concreto:** Filas são provisionadas antes do worker iniciar.
- **O que evitar:** Criar recursos com credencial administrativa no startup da API.

#### infrastructure/terraform/

Código declarativo de infraestrutura versionado.

- **Responsabilidade e limites:** Planejamento, revisão e aplicação por ambiente, state protegido e segregação de credenciais.
- **Exemplo concreto:** Terraform plan mostra alteração de fila antes do apply.
- **O que evitar:** Committar state com segredo ou alterar recursos manualmente sem controlar drift.

#### infrastructure/terraform/messaging.tf

Provisiona tópico SNS, filas por consumidor, DLQs, assinaturas e políticas.

- **Responsabilidade e limites:** Configurar `filter_policy`, raw delivery, redrive policy, retenção, visibility timeout, criptografia e autorização SNS→SQS.
- **Exemplo concreto:** `orders.placed.v1` chega a payments; `payments.captured.v1` chega a orders.
- **O que evitar:** Usar uma única fila para fan-out ou esquecer política SQS permitindo o tópico autorizado.

```hcl messaging.tf
resource "aws_sns_topic" "events" {
  name = "commerce-events"
}

resource "aws_sqs_queue" "payments_dlq" {
  name                      = "commerce-payments-dlq"
  message_retention_seconds = 1209600
}

resource "aws_sqs_queue" "payments" {
  name                       = "commerce-payments"
  visibility_timeout_seconds = 60
  receive_wait_time_seconds  = 20
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.payments_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue_policy" "payments" {
  queue_url = aws_sqs_queue.payments.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "sns.amazonaws.com" }
      Action    = "sqs:SendMessage"
      Resource  = aws_sqs_queue.payments.arn
      Condition = { ArnEquals = { "aws:SourceArn" = aws_sns_topic.events.arn } }
    }]
  })
}

resource "aws_sns_topic_subscription" "payments" {
  topic_arn            = aws_sns_topic.events.arn
  protocol             = "sqs"
  endpoint             = aws_sqs_queue.payments.arn
  raw_message_delivery = true
  filter_policy        = jsonencode({ eventType = ["orders.placed.v1"] })
  depends_on           = [aws_sqs_queue_policy.payments]
}
# Repetir o padrão para orders (payments.captured.v1).
# Configurar redrive allow policy, criptografia e DLQ de assinatura SNS
# conforme requisitos: a DLQ do consumidor não captura falhas SNS→SQS.
```

#### infrastructure/terraform/iam.tf

Define permissões por função da workload. Publisher, consumer e operador de redrive têm capacidades diferentes.

- **Responsabilidade e limites:** Publisher: `sns:Publish` no tópico específico; consumer: `ReceiveMessage`, `DeleteMessage`, `ChangeMessageVisibility` e atributos na fila própria; operador: permissões de redrive restritas.
- **Exemplo concreto:** Worker payments não pode consumir arbitrariamente fila orders se funções forem separadas.
- **O que evitar:** Usar `sns:*` / `sqs:*` em Resource * ou fornecer chaves estáticas.

```hcl iam.tf
data "aws_iam_policy_document" "payments_consumer" {
  statement {
    actions = [
      "sqs:ReceiveMessage",
      "sqs:DeleteMessage",
      "sqs:ChangeMessageVisibility",
      "sqs:GetQueueAttributes"
    ]
    resources = [aws_sqs_queue.payments.arn]
  }
}
# Associar ao task role/role da workload.
# Publisher e redrive recebem políticas distintas; incluir KMS
# quando a estratégia de criptografia exigir.
```

#### infrastructure/terraform/alarms.tf

Configura alarmes para backlog, idade de mensagens e DLQ.

- **Responsabilidade e limites:** CloudWatch para `ApproximateAgeOfOldestMessage`, `ApproximateNumberOfMessagesVisible` e DLQ; métricas próprias de outbox/consumo.
- **Exemplo concreto:** Mensagens na DLQ geram alerta operacional com runbook.
- **O que evitar:** Alarme só de quantidade sem idade, ou DLQ sem investigação.

```hcl alarms.tf
resource "aws_cloudwatch_metric_alarm" "payments_dlq" {
  alarm_name          = "commerce-payments-dlq-not-empty"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  dimensions          = { QueueName = aws_sqs_queue.payments_dlq.name }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  # alarm_actions = [var.alert_topic_arn]
}
# Ajustar SLOs, thresholds e destinos de alerta ao ambiente.
```

## Testes e validação de resiliência

Uma EDA deve provar comportamento sob duplicação, reordenação e falhas intermediárias, não apenas no caminho feliz. Utilizar Vitest/Jest, PostgreSQL descartável e ambiente de mensageria isolado. Emuladores aceleram feedback, mas não substituem testes de integração com a infraestrutura AWS real.

#### test/

Agrupa suites independentes da aplicação.

- **Responsabilidade e limites:** Unitários, integração, contratos, resiliência e E2E.
- **Exemplo concreto:** CI roda testes rápidos antes de suites com recursos reais.
- **O que evitar:** Usar conta AWS de produção ou fixtures compartilhadas sem isolamento.

#### test/unit/

Testa domínio e casos de uso sem infraestrutura.

- **Responsabilidade e limites:** Invariantes, transições, regras monetárias e comportamento de deduplicação por fakes.
- **Exemplo concreto:** Confirmar pagamento com valor divergente lança erro; duplicata não produz novo evento.
- **O que evitar:** Mockar a unidade sob teste ou verificar apenas chamadas sem resultado de negócio.

```ts order.aggregate.spec.ts
it('não confirma pagamento com valor divergente', () => {
  const order = makePendingOrder(new Money(1000n, 'BRL'));
  expect(() => order.confirmPayment('payment-1', new Money(999n, 'BRL')))
    .toThrow();
});
```

#### test/integration/

Verifica PostgreSQL real, transações, constraints, Outbox e Inbox.

- **Responsabilidade e limites:** Testar rollback, claim concorrente, leases, índice único e reidratação.
- **Exemplo concreto:** Se append do Outbox falhar, criação do pedido é revertida.
- **O que evitar:** Testar Outbox mockado como prova de atomicidade.

```ts unit-of-work.spec.ts
it('rollback remove pedido e outbox', async () => {
  await expect(uow.run(async tx => {
    await tx.orders.insert(order);
    await tx.outbox.append(event);
    throw new Error('falha');
  })).rejects.toThrow();
  expect(await readOrder(order.id)).toBeNull();
  expect(await readOutbox(event.eventId)).toBeNull();
});
```

#### test/contracts/

Valida compatibilidade dos contratos de eventos entre produtores e consumidores.

- **Responsabilidade e limites:** Schema runtime, fixtures versionadas, tipos e campos obrigatórios, valores monetários serializados.
- **Exemplo concreto:** Payload `orders.placed.v1` produzido por Orders é aceito pelo consumer Payments.
- **O que evitar:** Alterar campo obrigatório sem versão ou validar somente TypeScript.

```ts order-placed.v1.spec.ts
it('consumidor aceita contrato v1 do produtor', () => {
  const envelope = toIntegrationEvent(makeOrderPlacedEvent());
  expect(orderPlacedEnvelopeSchema.safeParse(envelope).success).toBe(true);
});
```

#### test/resilience/

Injeta falhas em pontos críticos para verificar recuperação e consistência.

- **Responsabilidade e limites:** Crash, broker indisponível, mensagem repetida, visibilidade expirada, erro de delete, lease vencido e timeout de PSP.
- **Exemplo concreto:** Consumer confirma DB e falha ao deletar; reentrega não duplica efeito.
- **O que evitar:** Achar que retentativas eliminam falhas ou usar sleeps sem observar estado.

```ts redelivery.spec.ts
it('reentrega após commit não duplica efeitos', async () => {
  await consumer.handle(event);
  // Simula DeleteMessage que não ocorreu e posterior reentrega.
  await consumer.handle(event);
  expect(await countOrderPaidEvents(event.data.orderId)).toBe(1);
});
// Usar banco real e fixtures; verificar também Inbox e estado final.
```

#### test/e2e/

Exercita jornada completa da API ao processamento assíncrono.

- **Responsabilidade e limites:** Criar pedido, aguardar publicação, consumir em Payments, simular PSP verificado e observar Order `PAID`. Usar polling com deadline explícito.
- **Exemplo concreto:** HTTP 201 retorna `PENDING_PAYMENT`; após eventos válidos, GET retorna `PAID`.
- **O que evitar:** Esperar consistência eventual com sleep fixo ou omitir falhas externas.

```ts order-payment.e2e.spec.ts
it('pedido converge para PAID após captura confirmada', async () => {
  const created = await createOrderViaHttp();
  expect(created.status).toBe('PENDING_PAYMENT');
  await awaitPaymentAttempt(created.id, { timeoutMs: 10000 });
  await sendVerifiedTestWebhook(created.id);
  await eventually(async () => {
    expect((await getOrderViaHttp(created.id)).status).toBe('PAID');
  }, { timeoutMs: 10000 });
});
// Helpers, fixtures de PSP e topologia de teste ilustrativos.
```

## Fluxos completos e cenários de falha

### Fluxo principal

1. `POST /orders` recebe carrinho e chave de idempotência; autentica e autoriza o comprador.
2. `PlaceOrder` valida cotação confiável e cria aggregate `PENDING_PAYMENT`.
3. Unit of Work grava pedido + Outbox + idempotência HTTP e confirma.
4. API retorna 201; não precisa aguardar SNS.
5. Outbox worker reivindica o registro, publica no SNS e marca sucesso.
6. SNS encaminha `orders.placed.v1` à SQS de Payments.
7. Consumer valida envelope; transação grava Inbox e tentativa de pagamento.
8. Após commit, chama PSP de forma idempotente e mantém estado recuperável.
9. PSP envia webhook autenticado; Payments registra captura e Outbox em uma transação.
10. Worker publica `payments.captured.v1`; SNS encaminha à fila Orders.
11. Consumer valida evento, grava Inbox, atualiza Order e registra `OrderPaid` em Outbox na mesma transação.
12. Após commit, worker executa `DeleteMessage`. `GET /orders/:id` passa a refletir `PAID`.

### Matriz de falhas

| Falha | Consequência | Recuperação |
| --- | --- | --- |
| API falha antes do commit | Nem pedido nem outbox persistem | Retry HTTP com mesma chave |
| API falha após commit e antes da resposta | Pedido já existe | Idempotência retorna resultado existente |
| SNS indisponível | Outbox continua pendente | Worker retenta e alerta |
| SNS aceitou, worker caiu antes de marcar | Possível publicação repetida | Inbox deduplica |
| SNS não entrega para assinatura | Evento pode não chegar à fila | Política de retry/Subscription DLQ e alertas |
| Consumer falha antes do commit | Efeito e Inbox revertidos | Reentrega |
| Consumer confirma DB e falha ao deletar | Reentrega possível | Inbox torna operação idempotente |
| Visibility timeout expira durante processamento | Outro worker pode receber | Heartbeat, lock e idempotência |
| Payload inválido | Falha permanente | Quarentena/DLQ e investigação |
| PSP aceita, resposta se perde | Resultado ambíguo | Consultar PSP e reconciliar pela referência |
| Evento chega fora de ordem | Transição pode ser inválida | Reprocessar, correlacionar e reconciliar conforme política |
| DLQ redrive após correção | Evento antigo reaparece | Preservar `eventId` e validar estado atual |

### Ordenação, versão e consistência

SQS Standard não garante ordem. Não ordenar apenas por timestamp: relógios podem divergir. Quando ordem por aggregate é requisito, considerar versão sequencial do aggregate, estratégia de aplicação de eventos, buffering/retry de lacunas ou FIFO por `groupId`, avaliando gargalos. Mesmo FIFO exige idempotência do efeito e cuidado com reprocessamento. Evitar usar um `groupId` global que serializa todos os aggregates.

### Backpressure e dimensionamento

Limite a concorrência em todos os pontos: mensagens em voo, pool DB, capacidade PSP e recursos CPU. A taxa de consumo deve acompanhar a entrada sustentável. Exemplo aproximado: 10 consumidores concorrentes por processo e 200 ms de processamento médio, sem gargalos externos, implicam teto teórico de cerca de 50 mensagens/s por processo. Retries, latência de cauda, polling, banco e limites externos reduzem capacidade real. Medir idade da mensagem e throughput antes de escalar.

### Retenção, replay e auditoria

SQS não é um event store permanente. Retenção do Outbox e Inbox deve considerar necessidade de auditoria, janela de reprocessamento, compliance e custo. Para replay histórico, usar armazenamento durável apropriado e ferramenta autorizada, preservando IDs e sem confundir replay com nova operação. Event Sourcing não foi adotado nesta referência.

## Decisões arquiteturais

| Decisão | Escolha de referência | Alternativa |
| --- | --- | --- |
| Organização | DDD modular em camadas | Microsserviços por bounded context |
| Broker | SNS + SQS Standard | RabbitMQ, Kafka, SQS FIFO conforme requisitos |
| Estado | PostgreSQL/TypeORM | Outro banco com garantias adequadas |
| Publicação | Transactional Outbox | CDC do outbox, quando fizer sentido |
| Deduplicação | Inbox + constraints | Chaves idempotentes específicas do domínio |
| Coordenação | Coreografia | Saga orquestrada com estado persistido |
| Deploy | API e worker separados | Workers dedicados por contexto/fila |

> [!atencao] Lacunas deliberadas da referência
>
> O exemplo não é uma aplicação financeira pronta. Para produção, completar contratos de repository e gateway de Payments, schemas runtime, persistência de idempotência HTTP, reconciliador de PSP, implementação completa de UoW, auth/ownership, migrations, testes e configuração IaC de todos os ambientes. O worker de Outbox deve tratar leases expirados, falha persistente, shutdown e observabilidade. O mapper de integração deve ser injetado por contrato ou movido para application para evitar import de infrastructure pelo núcleo.

## Checklist de revisão

- [ ] Domain Events não dependem de broker/ORM?
- [ ] Integration Events possuem identidade e contrato versionado?
- [ ] Estado e Outbox são gravados na mesma transação?
- [ ] Worker usa claim concorrente, lease e confirmação condicionada?
- [ ] Inbox e efeito local são atômicos?
- [ ] ACK/DeleteMessage ocorre somente após sucesso durável?
- [ ] Retentativas preservam `eventId` e são limitadas?
- [ ] DLQ de consumo e falha de entrega SNS têm estratégia distinta?
- [ ] Operações PSP possuem idempotência e reconciliação?
- [ ] Filas e IAM são restritos por contexto?
- [ ] Observabilidade inclui atraso, backlog, Outbox e DLQ?
- [ ] Testes incluem duplicação, crash, rollback e reordenação?
- [ ] API e workers possuem shutdown gracioso e limites de concorrência?

> [!sim] Regra central
>
> EDA não é simplesmente usar filas. É modelar a colaboração por fatos, com semântica clara, limites de propriedade, garantias explícitas e capacidade de recuperação. O objetivo não é eliminar toda duplicação de entrega, mas impedir duplicação de efeitos e perda silenciosa de fatos.

---

> [!atencao] Escopo
>
> A árvore é uma referência para estudo. Código e Terraform são fragmentos: imports, schemas, migrations e fixtures ficam de fora, e as lacunas estão indicadas em cada ficha.
