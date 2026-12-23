Esta é a árvore de uma loja orientada a eventos, com dois contextos: `orders/` cuida dos pedidos e `payments/`, dos pagamentos. Um nunca chama o outro; eles conversam por eventos. Clique em uma pasta ou em um arquivo para ver o que ele faz e o código dele.

## Árvore de pastas

```arvore conceitos-da-eda
application/  # raiz do projeto
├── src/
│   ├── main.ts  # inicia a API
│   ├── worker.ts  # inicia quem publica e consome eventos
│   ├── app.module.ts  # monta a API
│   ├── worker.module.ts  # monta o worker
│   │
│   ├── config/  # ambiente, banco e mensageria
│   │   ├── env.schema.ts
│   │   ├── database.config.ts
│   │   └── messaging.config.ts
│   │
│   ├── modules/  # um contexto de negócio por pasta
│   │   ├── orders/  # dono dos pedidos
│   │   │   ├── domain/  # regras do pedido, sem tecnologia
│   │   │   │   ├── aggregates/  # protegem as regras e registram eventos
│   │   │   │   │   └── order.aggregate.ts
│   │   │   │   ├── entities/
│   │   │   │   │   └── order-item.entity.ts
│   │   │   │   ├── value-objects/  # valores que se validam
│   │   │   │   │   ├── money.vo.ts
│   │   │   │   │   └── order-status.vo.ts
│   │   │   │   ├── events/  # fatos internos
│   │   │   │   │   ├── order-placed.event.ts
│   │   │   │   │   └── order-paid.event.ts
│   │   │   │   └── repositories/  # contratos de armazenamento
│   │   │   │       └── order.repository.ts
│   │   │   ├── application/  # coordena cada operação
│   │   │   │   ├── commands/  # pedidos de mudança
│   │   │   │   │   ├── place-order.command.ts
│   │   │   │   │   └── confirm-payment.command.ts
│   │   │   │   ├── queries/  # pedidos de leitura
│   │   │   │   │   └── get-order.query.ts
│   │   │   │   ├── use-cases/  # uma operação por arquivo
│   │   │   │   │   ├── place-order.use-case.ts
│   │   │   │   │   ├── confirm-payment.use-case.ts
│   │   │   │   │   └── get-order.use-case.ts
│   │   │   │   └── event-handlers/  # reagem a eventos internos
│   │   │   │       └── order-placed.handler.ts
│   │   │   ├── infrastructure/  # banco e mensageria de Orders
│   │   │   │   ├── persistence/
│   │   │   │   │   ├── order.orm-entity.ts
│   │   │   │   │   ├── order.mapper.ts
│   │   │   │   │   └── order.repository.impl.ts
│   │   │   │   └── messaging/
│   │   │   │       ├── consumers/  # recebem eventos de fora
│   │   │   │       │   └── payment-captured.consumer.ts
│   │   │   │       └── mappers/  # evento interno → contrato público
│   │   │   │           └── order-event.mapper.ts
│   │   │   ├── presentation/  # entrada HTTP
│   │   │   │   └── http/
│   │   │   │       ├── orders.controller.ts
│   │   │   │       └── place-order.dto.ts
│   │   │   ├── contracts/  # o que os outros contextos podem usar
│   │   │   │   └── events/
│   │   │   │       └── v1/  # formato público, com versão
│   │   │   │           ├── order-placed.v1.ts
│   │   │   │           └── order-paid.v1.ts
│   │   │   └── orders.module.ts
│   │   │
│   │   └── payments/  # dono dos pagamentos
│   │       ├── domain/
│   │       │   └── aggregates/
│   │       │       └── payment.aggregate.ts
│   │       ├── application/
│   │       │   └── use-cases/
│   │       │       ├── request-payment.use-case.ts
│   │       │       └── record-capture.use-case.ts
│   │       ├── infrastructure/
│   │       │   ├── persistence/
│   │       │   │   └── payment.repository.impl.ts
│   │       │   ├── integrations/  # conversa com o provedor de pagamento
│   │       │   │   └── payment-gateway.adapter.ts
│   │       │   └── messaging/
│   │       │       └── consumers/
│   │       │           └── order-placed.consumer.ts
│   │       ├── presentation/
│   │       │   └── http/
│   │       │       └── payment-webhook.controller.ts  # recebe a confirmação do provedor
│   │       ├── contracts/
│   │       │   └── events/
│   │       │       └── v1/
│   │       │           └── payment-captured.v1.ts
│   │       └── payments.module.ts
│   │
│   └── shared/  # mecanismos usados por todos
│       ├── kernel/  # base dos aggregates e dos eventos
│       │   ├── aggregate-root.ts
│       │   └── domain-event.ts
│       ├── infrastructure/
│       │   ├── database/
│       │   │   ├── data-source.ts
│       │   │   ├── unit-of-work.ts  # grava tudo ou nada
│       │   │   └── migrations/
│       │   ├── messaging/
│       │   │   ├── contracts/
│       │   │   │   └── event-envelope.ts  # formato comum das mensagens
│       │   │   ├── event-bus/  # publica no SNS
│       │   │   │   ├── event-bus.interface.ts
│       │   │   │   └── sns-event-bus.ts
│       │   │   ├── outbox/  # guarda o evento antes de publicar
│       │   │   │   ├── outbox.orm-entity.ts
│       │   │   │   ├── outbox.repository.ts
│       │   │   │   └── outbox-publisher.worker.ts
│       │   │   ├── inbox/  # lembra o que já foi processado
│       │   │   │   ├── inbox.orm-entity.ts
│       │   │   │   └── inbox.repository.ts
│       │   │   ├── sqs/  # lê as filas
│       │   │   │   ├── sqs-client.ts
│       │   │   │   ├── queue-registry.ts
│       │   │   │   └── sqs-consumer.worker.ts
│       │   │   ├── retry/  # quando e quanto tentar de novo
│       │   │   │   └── retry-policy.ts
│       │   │   └── dead-letter/  # mensagens que falharam demais
│       │   │       └── dlq-redrive.service.ts
│       │   └── observability/  # logs, rastreamento e métricas
│       │       ├── logger.ts
│       │       ├── tracing.ts
│       │       └── metrics.ts
│       └── presentation/
│           └── http/
│               └── exception.filter.ts
│
├── infrastructure/  # recursos na AWS
│   └── terraform/
│       ├── messaging.tf  # tópico, filas e assinaturas
│       ├── iam.tf  # quem pode ler e publicar
│       └── alarms.tf  # avisa quando algo encalha
│
└── test/  # testes automatizados
    ├── unit/  # regras, sem banco nem fila
    ├── integration/  # banco de verdade
    ├── contracts/  # produtor e consumidor falam a mesma língua
    ├── resilience/  # quedas e mensagens repetidas
    └── e2e/  # do pedido ao pagamento
```

> [!sim] Por onde começar a leitura?
>
> - Pelo `domain/` de Orders, que mostra as regras e os eventos sem nenhuma tecnologia.
> - Depois, pelo `place-order.use-case.ts`, que grava o pedido e o evento juntos.
> - Em seguida, por `outbox/`, `sqs/` e `inbox/`, para seguir o evento até quem o consome.
> - Por último, por `payments/`, que faz o caminho de volta.

## Topologia de referência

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

Cada fila tem DLQ própria; consumidores independentes recebem somente os eventos de seus contratos de interesse.

## Decisões

- **SNS:** é o mecanismo de fan-out.
- **SQS:** é o transporte durável por consumidor.
- **PostgreSQL:** é a fonte de verdade.
- **Workers:** operam com entrega at-least-once, ou seja, pelo menos uma vez.

O exemplo usa filas Standard, sem pressupor ordenação. Não é necessário converter a arquitetura em microsserviços nem adotar [Hexagonal](/conceitos/introducao-a-arquitetura-hexagonal) ou Event Sourcing. Os módulos seguem [DDD](/conceitos/introducao-ao-ddd) em camadas, e a mensageria é um mecanismo de integração.

> [!atencao] Por que Payments é menor?
>
> As pastas de Payments são intencionalmente mais compactas para servir de segundo contexto demonstrativo, não como especificação completa de pagamentos. Contratos e dependências adicionais podem ser adicionados quando o domínio exigir.
