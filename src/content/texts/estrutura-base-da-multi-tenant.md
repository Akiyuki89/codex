Esta é a árvore de um SaaS que atende várias lojas com o mesmo código. `platform/` administra os clientes, `contexts/` executa o negócio de cada um e `shared/` guarda os mecanismos comuns. Clique em uma pasta ou em um arquivo para ver o que ele faz e o código dele.

## Árvore de pastas

```arvore conceitos-da-multi-tenant
src/
├── main.ts  # inicia o processo
├── app.module.ts  # junta os módulos
│
├── bootstrap/  # prepara HTTP, segurança e logs
│   ├── http.bootstrap.ts
│   ├── security.bootstrap.ts
│   └── observability.bootstrap.ts
│
├── config/  # ambiente, banco e mensageria
│   ├── app.config.ts
│   ├── database.config.ts
│   ├── messaging.config.ts
│   └── env.schema.ts
│
├── platform/  # SaaS / Control Plane
│   │
│   ├── tenancy/  # registro e ciclo de vida dos tenants
│   │   ├── domain/  # regras do tenant, sem tecnologia
│   │   │   ├── entities/
│   │   │   │   └── tenant.aggregate.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── tenant-id.vo.ts
│   │   │   │   └── tenant-status.vo.ts
│   │   │   ├── events/
│   │   │   │   └── tenant-suspended.event.ts
│   │   │   └── repositories/
│   │   │       └── tenant.repository.ts
│   │   │
│   │   ├── application/
│   │   │   ├── use-cases/  # uma operação por arquivo
│   │   │   │   ├── create-tenant.use-case.ts
│   │   │   │   ├── resolve-tenant.use-case.ts
│   │   │   │   ├── suspend-tenant.use-case.ts
│   │   │   │   └── activate-tenant.use-case.ts
│   │   │   └── ports/  # o que a aplicação precisa de fora
│   │   │       └── tenant-provisioner.port.ts
│   │   │
│   │   ├── infrastructure/
│   │   │   ├── persistence/
│   │   │   │   ├── tenant.schema.ts
│   │   │   │   ├── tenant.mapper.ts
│   │   │   │   └── tenant.repository.impl.ts
│   │   │   ├── resolution/  # descobre o tenant pelo domínio
│   │   │   │   └── hostname-tenant.resolver.ts
│   │   │   ├── context/  # leva o tenant pela execução
│   │   │   │   └── tenant-context.service.ts
│   │   │   ├── guards/  # barra quem não tem acesso
│   │   │   │   └── tenant-access.guard.ts
│   │   │   └── provisioning/  # prepara os recursos do tenant
│   │   │       └── tenant-provisioner.impl.ts
│   │   │
│   │   ├── presentation/
│   │   │   └── http/
│   │   │       └── tenants.controller.ts
│   │   └── tenancy.module.ts
│   │
│   ├── organizations/  # Empresas contratantes
│   ├── identity/  # Contas e autenticação
│   ├── access-control/  # Memberships, RBAC, Policies
│   ├── saas-subscriptions/  # Assinaturas da plataforma
│   ├── saas-billing/  # Cobranças B2B
│   └── entitlements/  # Planos, quotas, feature flags
│
├── contexts/  # Business / Data Plane
│   │
│   ├── customers/  # Perfis dos compradores
│   ├── storefronts/  # Lojas, marcas, canais
│   ├── catalog/  # Produtos e categorias
│   ├── carts/  # Carrinhos
│   │
│   ├── orders/  # Pedidos: exemplo de contexto completo
│   │   ├── domain/  # regras do pedido
│   │   │   ├── aggregates/
│   │   │   ├── entities/
│   │   │   ├── value-objects/
│   │   │   ├── events/
│   │   │   ├── repositories/
│   │   │   └── services/
│   │   │
│   │   ├── application/  # coordena cada operação
│   │   │   ├── commands/
│   │   │   ├── queries/
│   │   │   ├── use-cases/
│   │   │   ├── ports/
│   │   │   └── dto/
│   │   │
│   │   ├── infrastructure/  # banco, mensagens e integrações
│   │   │   ├── persistence/
│   │   │   │   └── postgres/
│   │   │   ├── messaging/
│   │   │   │   └── consumers/
│   │   │   └── integrations/
│   │   │
│   │   ├── presentation/
│   │   │   └── http/
│   │   │       ├── storefront/  # rotas do comprador
│   │   │       └── tenant-admin/  # rotas do lojista
│   │   │
│   │   ├── contracts/  # o que os outros contextos podem usar
│   │   │   └── events/
│   │   │       └── v1/
│   │   └── orders.module.ts
│   │
│   ├── payments/  # Pagamentos dos consumidores
│   ├── wallets/  # Saldos e movimentos
│   ├── settlements/  # Repasses aos vendedores
│   └── commissions/  # Taxas e comissões
│
├── shared/  # mecanismos usados por todos
│   │
│   ├── kernel/  # bases do domínio
│   │   ├── domain/
│   │   │   ├── aggregate-root.ts
│   │   │   ├── entity.ts
│   │   │   ├── value-object.ts
│   │   │   └── domain-event.ts
│   │   └── application/
│   │       └── result.ts
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   │   ├── connection-pool/  # conexões reaproveitadas
│   │   │   ├── unit-of-work/  # grava tudo ou nada
│   │   │   ├── tenant-session/  # informa o tenant ao banco
│   │   │   ├── migrations/  # evolução das tabelas
│   │   │   └── transaction-manager/  # abre e fecha a transação
│   │   │
│   │   ├── messaging/
│   │   │   ├── event-bus/
│   │   │   ├── outbox/  # guarda o evento antes de publicar
│   │   │   ├── inbox/  # lembra o que já foi processado
│   │   │   ├── retry/  # quando tentar de novo
│   │   │   └── dead-letter/  # mensagens que falharam demais
│   │   │
│   │   ├── cache/  # chaves separadas por tenant
│   │   ├── storage/  # arquivos separados por tenant
│   │   ├── observability/
│   │   └── security/
│   │
│   └── presentation/
│       └── http/
│           ├── filters/  # traduzem erros
│           ├── interceptors/  # abrem o contexto do tenant
│           └── decorators/  # permissões e tenant atual
│
└── tests/
    ├── architecture/  # quem pode importar quem
    ├── integration/  # banco de verdade
    ├── tenancy-isolation/  # um tenant tenta invadir o outro
    └── e2e/  # da requisição à resposta
```

> [!sim] Por onde começar a leitura?
>
> - Por `platform/tenancy/`, que diz o que é um tenant e em que estado ele está.
> - Depois, pelos `guards/` e `interceptors/`: eles decidem quem entra e levam o tenant pela execução.
> - Em seguida, por `transaction-manager/` e `tenant-session/`, onde o banco passa a conhecer o tenant.
> - Por último, por `contexts/orders/`, que usa tudo isso em um caso real.
