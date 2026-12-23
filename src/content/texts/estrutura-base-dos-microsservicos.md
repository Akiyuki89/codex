Esta é a árvore de uma loja com quatro aplicações: a porta de entrada, o catálogo, os pedidos e os pagamentos. Todas moram no mesmo repositório, mas cada uma tem o próprio banco e o próprio deploy. Clique em qualquer item para abrir a explicação dele nos [conceitos](/conceitos/conceitos-dos-microsservicos).

## Árvore de pastas

```arvore conceitos-dos-microsservicos
commerce-platform/
├── apps/  # cada pasta é um deploy independente
│   ├── api-gateway/  # porta de entrada, sem regra de negócio
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── config/
│   │   │   │   └── env.schema.ts
│   │   │   ├── auth/  # quem está chamando
│   │   │   │   └── jwt-auth.guard.ts
│   │   │   ├── controllers/  # rotas REST
│   │   │   │   ├── catalog.controller.ts
│   │   │   │   └── orders.controller.ts
│   │   │   ├── clients/  # chamadas gRPC aos serviços
│   │   │   │   ├── catalog-grpc.client.ts
│   │   │   │   └── orders-grpc.client.ts
│   │   │   └── resilience/  # prazos e novas tentativas
│   │   │       └── grpc-call.policy.ts
│   │   ├── test/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── catalog-service/  # produtos, preços e cotações
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── catalog.module.ts
│   │   │   ├── domain/  # regras do produto
│   │   │   │   ├── product.aggregate.ts
│   │   │   │   └── product.repository.ts
│   │   │   ├── application/  # casos de uso
│   │   │   │   └── get-quote.use-case.ts
│   │   │   ├── infrastructure/  # banco do catálogo
│   │   │   │   └── persistence/
│   │   │   │       ├── product.orm-entity.ts
│   │   │   │       ├── product.repository.impl.ts
│   │   │   │       └── migrations/
│   │   │   └── presentation/  # entrada gRPC
│   │   │       └── grpc/
│   │   │           └── catalog.grpc.controller.ts
│   │   ├── test/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── orders-service/  # pedidos, do início à confirmação
│   │   ├── src/
│   │   │   ├── main.ts  # processo gRPC
│   │   │   ├── worker.ts  # processo das filas
│   │   │   ├── orders.module.ts
│   │   │   ├── worker.module.ts
│   │   │   ├── domain/  # regras do pedido, sem rede nem banco
│   │   │   │   ├── aggregates/
│   │   │   │   │   └── order.aggregate.ts
│   │   │   │   ├── entities/
│   │   │   │   │   └── order-item.entity.ts
│   │   │   │   ├── value-objects/
│   │   │   │   │   └── money.vo.ts
│   │   │   │   ├── events/
│   │   │   │   │   ├── order-placed.event.ts
│   │   │   │   │   └── order-paid.event.ts
│   │   │   │   └── repositories/
│   │   │   │       └── order.repository.ts
│   │   │   ├── application/  # o que o serviço faz
│   │   │   │   ├── commands/
│   │   │   │   │   └── place-order.command.ts
│   │   │   │   ├── queries/
│   │   │   │   │   └── get-order.query.ts
│   │   │   │   ├── use-cases/
│   │   │   │   │   ├── place-order.use-case.ts
│   │   │   │   │   ├── get-order.use-case.ts
│   │   │   │   │   └── confirm-payment.use-case.ts
│   │   │   │   └── ports/  # o que ele precisa de fora
│   │   │   │       └── catalog-quote.port.ts
│   │   │   ├── infrastructure/
│   │   │   │   ├── persistence/  # banco de Orders
│   │   │   │   │   ├── order.orm-entity.ts
│   │   │   │   │   ├── order.mapper.ts
│   │   │   │   │   ├── order.repository.impl.ts
│   │   │   │   │   ├── order-unit-of-work.ts
│   │   │   │   │   └── migrations/
│   │   │   │   ├── integrations/  # consulta ao Catalog
│   │   │   │   │   └── catalog-grpc.adapter.ts
│   │   │   │   └── messaging/  # eventos que entram e saem
│   │   │   │       ├── order-event.mapper.ts
│   │   │   │       └── payment-captured.consumer.ts
│   │   │   └── presentation/  # entrada gRPC
│   │   │       └── grpc/
│   │   │           └── orders.grpc.controller.ts
│   │   ├── test/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── payments-service/  # cobranças e capturas
│       ├── src/
│       │   ├── main.ts  # processo do webhook
│       │   ├── worker.ts  # processo das filas
│       │   ├── payments.module.ts
│       │   ├── worker.module.ts
│       │   ├── domain/  # regras do pagamento
│       │   │   ├── payment.aggregate.ts
│       │   │   ├── payment-captured.event.ts
│       │   │   └── payment.repository.ts
│       │   ├── application/  # cobrar, registrar e reconciliar
│       │   │   ├── request-payment.use-case.ts
│       │   │   ├── record-capture.use-case.ts
│       │   │   ├── reconcile-payment.use-case.ts
│       │   │   └── payment-gateway.port.ts
│       │   ├── infrastructure/
│       │   │   ├── persistence/
│       │   │   │   ├── payment.orm-entity.ts
│       │   │   │   ├── payment.repository.impl.ts
│       │   │   │   ├── payment-unit-of-work.ts
│       │   │   │   └── migrations/
│       │   │   ├── integrations/  # conversa com o PSP
│       │   │   │   └── psp-http.adapter.ts
│       │   │   └── messaging/
│       │   │       ├── order-placed.consumer.ts
│       │   │       └── payment-event.mapper.ts
│       │   └── presentation/  # aviso do PSP
│       │       └── http/
│       │           └── payment-webhook.controller.ts
│       ├── test/
│       ├── Dockerfile
│       └── package.json
├── packages/  # código técnico, sem regra de negócio
│   ├── contracts/  # o que um serviço sabe do outro
│   │   ├── proto/  # chamadas gRPC
│   │   │   ├── catalog/
│   │   │   │   └── v1/
│   │   │   │       └── catalog.proto
│   │   │   └── orders/
│   │   │       └── v1/
│   │   │           └── orders.proto
│   │   ├── events/  # formato dos eventos
│   │   │   ├── event-envelope.ts
│   │   │   ├── orders/
│   │   │   │   └── v1/
│   │   │   │       ├── order-placed.schema.ts
│   │   │   │       └── order-paid.schema.ts
│   │   │   └── payments/
│   │   │       └── v1/
│   │   │           └── payment-captured.schema.ts
│   │   ├── generated/  # gerado, não editar
│   │   └── package.json
│   ├── messaging/  # SNS, SQS, Outbox e Inbox
│   │   ├── src/
│   │   │   ├── sns-event-bus.ts
│   │   │   ├── sqs-consumer.worker.ts
│   │   │   ├── outbox.repository.ts
│   │   │   ├── outbox-publisher.worker.ts
│   │   │   ├── inbox.repository.ts
│   │   │   └── retry-policy.ts
│   │   └── package.json
│   ├── observability/  # logs, traces e métricas
│   │   ├── src/
│   │   │   ├── logger.ts
│   │   │   ├── tracing.ts
│   │   │   └── metrics.ts
│   │   └── package.json
│   └── resilience/  # proteção contra falhas
│       ├── src/
│       │   ├── timeout.ts
│       │   ├── retry.ts
│       │   ├── circuit-breaker.ts
│       │   └── bulkhead.ts
│       └── package.json
├── infrastructure/  # o que roda na AWS e na máquina local
│   ├── terraform/
│   │   ├── modules/  # peças reaproveitáveis
│   │   │   ├── network/
│   │   │   ├── ecs-service/
│   │   │   ├── database/
│   │   │   ├── messaging/
│   │   │   ├── discovery/
│   │   │   ├── iam/
│   │   │   └── observability/
│   │   └── environments/  # um estado por ambiente
│   │       ├── dev/
│   │       ├── staging/
│   │       └── production/
│   └── local/  # bancos e filas no computador
│       └── compose.yaml
├── .github/
│   └── workflows/  # testes e deploys
│       ├── ci.yml
│       ├── deploy-service.yml
│       └── terraform.yml
├── tests/  # o que atravessa os serviços
│   ├── contracts/  # produtor e consumidor falam a mesma língua
│   ├── integration/
│   ├── resilience/  # quedas e respostas perdidas
│   └── e2e/  # da compra ao pagamento
├── docs/
│   ├── architecture/
│   ├── adr/  # decisões e seus motivos
│   └── runbooks/  # o que fazer quando algo quebra
├── pnpm-workspace.yaml
├── package.json
└── README.md
```

As pastas de migrations, testes e Terraform são pontos de expansão; não representam implementação pronta. Cada serviço é dono de sua base e de suas migrations, inclusive tabelas locais de Outbox/Inbox quando necessárias. As bibliotecas `packages/` são compiladas e consumidas por versão compatível, não são serviços de runtime nem armazenam entidades de negócio compartilhadas.

> [!sim] Por onde começar a leitura?
>
> - Por `packages/contracts/`, que mostra tudo o que um serviço sabe do outro.
> - Depois, pelo `place-order.use-case.ts`: ele consulta o catálogo e grava o pedido com o evento.
> - Em seguida, por `packages/messaging/`, para seguir o evento até a fila.
> - Por último, por `payments-service/`, que cobra e devolve a confirmação.

## Topologia de referência

**Chamadas diretas:** o cliente e o PSP, o provedor de pagamento, entram pela mesma borda. Cada serviço fala só com o próprio banco.

```diagrama
topologia-de-microsservicos
```

**Cobrança:** o pedido gravado vira um evento, que chega a Payments por uma fila.

```fluxo
Orders DB: Order + Outbox
Orders worker
SNS
SQS payments + DLQ
Payments worker
PSP
```

**Confirmação:** o webhook registra a captura, e o evento faz o caminho de volta.

```fluxo
PSP
Webhook em Payments HTTP
Payments DB: Capture + Outbox
Payments worker
SNS
SQS orders + DLQ
Orders worker
```

- **Cloud Map / DNS privado:** descoberta de serviços gRPC.
- **Logs, métricas e tracing:** correlação entre todos os processos.

## Decisões de referência

| Decisão | Escolha |
| --- | --- |
| Repositório | Monorepo pnpm, não monólito de runtime |
| Limites | API Gateway, Catalog, Orders, Payments |
| Estado | Banco lógico e role independentes por serviço; cluster físico compartilhável quando aceitável |
| Comunicação síncrona | gRPC com deadlines, autenticação e contratos versionados |
| Comunicação assíncrona | SNS/SQS Standard, Outbox/Inbox locais e idempotência |
| Runtime | ECS Fargate, tasks privadas, ALB para ingresso HTTP |
| Deploy | Imagem imutável e pipeline por workload, migrations compatíveis |
| Observabilidade | OpenTelemetry, logs estruturados, métricas e alarmes |

> [!atencao] Uma proposta didática
>
> A arquitetura é proposta didática, não uma implantação. O gateway é uma aplicação NestJS, não o produto gerenciado Amazon API Gateway. O domínio de pagamento é simplificado; autenticação serviço-a-serviço, catálogo de contratos, recuperação de PSP e detalhes de infraestrutura devem ser completados conforme requisitos.
