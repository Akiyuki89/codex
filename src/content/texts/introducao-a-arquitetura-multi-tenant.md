## O que é

> [!definicao]
>
> Uma arquitetura **Multi-Tenant** permite que uma única plataforma SaaS atenda múltiplos clientes (**tenants**), compartilhando parte da infraestrutura e do código, mas preservando o isolamento de dados, segurança, configurações e recursos.

> [!atencao] O erro mais comum
>
> É acreditar que basta adicionar `tenant_id` às entidades e filtrar as consultas. Isso é apenas uma parte da implementação.
>
> Uma arquitetura multi-tenant precisa garantir isolamento em toda a cadeia de execução, incluindo autenticação, banco, cache, eventos, jobs e arquivos.

---

Para uma plataforma B2B2C moderna, eu estruturaria a solução em três componentes principais:

- **Control Plane:** administra tenants, assinaturas, domínios, planos, limites e provisionamento.
- **Data Plane:** executa as operações de negócio dos tenants, como usuários, pedidos e pagamentos.
- **Tenant Context:** identifica o tenant de cada operação e estabelece o contexto usado para autorização, persistência e observabilidade.

## Escolhendo o modelo de isolamento

Existem três modelos principais, reconhecidos também nas arquiteturas de referência da AWS. Nos desenhos, Aurora e Orion são dois tenants da mesma plataforma.

### Silo: banco ou infraestrutura por tenant

```diagrama
isolamento-silo
```

Cada cliente possui recursos dedicados. Oferece isolamento mais forte, mas aumenta os custos, a automação de provisionamento e a complexidade operacional.

### Bridge: aplicação compartilhada, dados separados

```diagrama
isolamento-bridge
```

Uma aplicação atende vários tenants, mas cada um pode possuir seu próprio schema ou banco. Equilibra compartilhamento e isolamento, com migrações e conexões mais complexas.

### Pool: banco e tabelas compartilhados

```diagrama
isolamento-pool
```

Todos os tenants utilizam a mesma estrutura de dados, separados logicamente por `tenant_id`, idealmente com Row-Level Security (RLS). Tem menor custo inicial e maior eficiência operacional, mas exige controles rigorosos contra vazamento entre tenants.

## Qual arquitetura eu escolheria?

Para um SaaS B2B2C que precisa começar com custos controlados e evoluir para clientes enterprise, escolheria **Pool como padrão inicial, com capacidade de migrar determinados tenants para Silo**, formando uma arquitetura híbrida.

Isso não significa implementar os três modelos imediatamente. Significa não acoplar a aplicação a um único tipo de armazenamento.

A estratégia ficaria assim:

| Categoria | Isolamento inicial |
| --- | --- |
| Tenants pequenos e médios | PostgreSQL compartilhado + RLS |
| Tenants com exigências específicas | Banco dedicado |
| Clientes enterprise | Banco ou stack dedicada, conforme contrato |
| Dados globais da plataforma | Control Plane separado |
| Código dos serviços | Compartilhado sempre que viável |

Essa evolução híbrida permite diferenciar planos comerciais por isolamento, capacidade e garantias operacionais.

## Arquitetura geral do sistema

Separaria os serviços de administração da plataforma dos serviços que executam as regras de negócio dos tenants.

```diagrama
control-plane-e-data-plane
```

O Control Plane não precisa obrigatoriamente ser outro microsserviço desde o início. Pode começar como um módulo isolado em um [monólito modular](/conceitos/monolito-e-microsservicos), mantendo banco, contratos e responsabilidades definidos.

**A divisão lógica é mais importante que o número de deploys.**

## Como identificar corretamente o tenant

Imagine três clientes utilizando a mesma API:

```text
loja-a.saas.com
loja-b.saas.com
cliente.com.br
```

Os três podem apontar para a mesma aplicação NestJS, mas não devem ter acesso ao mesmo conjunto de dados.

O fluxo de requisição seria:

- **1. Tenant Resolution:** identifica o tenant a partir do domínio validado ou de um identificador autorizado da requisição.
- **2. Authentication:** valida a assinatura, o emissor, a audiência e a validade do token JWT.
- **3. Tenant Authorization:** verifica se o usuário possui vínculo ativo com o tenant selecionado.
- **4. Context Initialization:** disponibiliza `tenantId`, `userId` e demais informações autorizadas para a execução.
- **5. Business Execution:** executa o caso de uso dentro do contexto validado.
- **6. Data Isolation:** o repositório e o PostgreSQL aplicam o escopo correto, impedindo consultas e escritas entre tenants.

No NestJS, isso se divide naturalmente entre Middleware, Guards e Services. O Middleware executa antes dos Guards, que executam antes dos controllers.

> [!atencao] `X-Tenant-Id` não é prova de autorização
>
> Mesmo que você receba esse cabeçalho, o backend precisa validar que o usuário ou serviço autenticado pode acessar aquele tenant.
>
> Também não confie cegamente em `Host` ou `X-Forwarded-Host`: faça a resolução usando domínios cadastrados, proxies confiáveis e configurações explícitas do gateway.

## Propagando o Tenant Context com AsyncLocalStorage

Um problema frequente é passar `tenantId` manualmente por dezenas de funções:

```ts
getOrders(tenantId);
findUser(tenantId, userId);
createPayment(tenantId, payload);
```

Isso funciona, mas aumenta a quantidade de parâmetros técnicos e cria oportunidades para inconsistências.

No NestJS, uma alternativa é o `AsyncLocalStorage`, nativo do Node.js, ou o `nestjs-cls`, que fornece uma integração mais conveniente. Os dois são documentados como abordagens para manter contexto assíncrono sem transformar toda a árvore de providers em `Scope.REQUEST`.

### Exemplo de TenantContext

```ts tenant-context.ts
import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';

type TenantSession = {
  tenantId?: string;
  userId?: string;
};

@Injectable()
export class TenantContext {
  private readonly storage =
    new AsyncLocalStorage<TenantSession>();

  initialize(next: () => void): void {
    this.storage.run({}, next);
  }

  authorize(tenantId: string, userId: string): void {
    const session = this.storage.getStore();

    if (!session) {
      throw new Error('Tenant context not initialized');
    }

    session.tenantId = tenantId;
    session.userId = userId;
  }

  requireTenantId(): string {
    const tenantId = this.storage.getStore()?.tenantId;

    if (!tenantId) {
      throw new Error('Tenant context not authorized');
    }

    return tenantId;
  }
}
```

A inicialização acontece no middleware, antes dos Guards. Depois de validar o JWT e o vínculo (membership), o `TenantAccessGuard` chama `authorize()`.

Assim, o serviço não precisa conhecer os detalhes HTTP:

```ts orders.service.ts
@Injectable()
export class OrdersService {
  constructor(
    private readonly tenantContext: TenantContext,
    private readonly ordersRepository: OrdersRepository,
  ) {}

  async findAll() {
    const tenantId =
      this.tenantContext.requireTenantId();

    return this.ordersRepository.findByTenant(tenantId);
  }
}
```

---

> [!atencao] `AsyncLocalStorage` não é uma fronteira de segurança
>
> Ele transporta contexto. A autorização continua sendo responsabilidade dos Guards e dos serviços de segurança, enquanto a persistência deve reforçar o isolamento.
>
> Além disso, eu manteria o domínio [DDD](/conceitos/introducao-ao-ddd) independente de `TenantContext`. Entidades e Value Objects não deveriam depender de NestJS, contexto HTTP ou ALS.

---

Os [Conceitos](/conceitos/conceitos-da-multi-tenant) mostram uma variação: um interceptor abre o contexto depois dos Guards, já com o tenant autorizado.

## Garantindo isolamento no PostgreSQL com RLS

Esta é uma das partes mais importantes da arquitetura.

Considere uma tabela compartilhada:

| id | tenant_id | total |
| --- | --- | --- |
| order-001 | Tenant A | R$ 150 |
| order-002 | Tenant B | R$ 300 |
| order-003 | Tenant A | R$ 500 |

É possível filtrar todas as consultas com `WHERE tenant_id = ...`, mas isso depende da disciplina dos desenvolvedores.

Eu utilizaria o PostgreSQL Row-Level Security (RLS) como uma segunda barreira de segurança. O PostgreSQL permite definir políticas que controlam quais linhas cada operação pode consultar ou alterar.

```animacao
multi-tenant
```

### Definindo a política

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  customer_id UUID NOT NULL,
  total_cents BIGINT NOT NULL
);

CREATE INDEX idx_orders_tenant_customer
ON orders (tenant_id, customer_id);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

CREATE POLICY orders_tenant_isolation
ON orders
TO app_runtime
USING (
  tenant_id = NULLIF(
    current_setting('app.tenant_id', true), ''
  )::uuid
)
WITH CHECK (
  tenant_id = NULLIF(
    current_setting('app.tenant_id', true), ''
  )::uuid
);
```

Aqui, `app_runtime` representa o papel PostgreSQL utilizado pela aplicação, com permissões concedidas explicitamente e sem `BYPASSRLS`.

- **`USING`:** restringe quais linhas podem ser acessadas ou modificadas.
- **`WITH CHECK`:** valida as linhas que serão inseridas ou atualizadas.

### Abrindo uma transação com contexto de tenant

O próximo desafio é configurar a variável `app.tenant_id` na conexão correta.

```ts tenant.unit-of-work.ts
import { Injectable, Inject } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';

@Injectable()
export class TenantUnitOfWork {
  constructor(
    @Inject('PG_POOL')
    private readonly pool: Pool,
    private readonly tenantContext: TenantContext,
  ) {}

  async execute<T>(
    work: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    const tenantId =
      this.tenantContext.requireTenantId();

    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      await client.query(
        `SELECT set_config('app.tenant_id', $1, true)`,
        [tenantId],
      );

      const result = await work(client);

      await client.query('COMMIT');

      return result;
    } catch (error) {
      // Uma falha no ROLLBACK não pode esconder o erro original.
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}
```

O terceiro argumento de `set_config` está definido como `true`, restringindo a configuração à transação atual. Isso é especialmente importante quando conexões são reutilizadas por um pool.

O código exemplifica o mecanismo com `pg`. Em uma aplicação com MikroORM ou TypeORM, essa lógica deve ser integrada ao gerenciador de transações do ORM, garantindo que todas as consultas utilizem o mesmo contexto transacional.

---

> [!nao] Não execute consultas tenant-scoped fora dessa fronteira transacional
>
> Para esse modelo de RLS, inclusive as leituras precisam do contexto configurado corretamente.

---

## Três cuidados que não podem ser ignorados

- **Papéis privilegiados:** RLS não protege contra papéis com `BYPASSRLS` ou superusuários.
- **Aplicação comprometida:** se ela for capaz de definir arbitrariamente `app.tenant_id`, pode contornar essa convenção.
- **Chaves estrangeiras:** entre tabelas compartilhadas, devem preservar a integridade por tenant, preferencialmente usando FKs compostas com `tenant_id`.
