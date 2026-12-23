## Fundamentos de Multi-Tenancy

Multi-tenancy é a capacidade de atender múltiplos clientes independentes (tenants) por meio de uma plataforma comum, preservando limites de acesso, dados, configuração e consumo de recursos. Um tenant é uma fronteira de isolamento definida pelo produto; não é simplesmente um usuário, uma organização ou um domínio DNS.

Imagine uma plataforma de comércio que atende duas empresas, Aurora e Orion. Ambas usam o mesmo software de catálogo, carrinho e pedidos, mas Aurora não pode ler pedidos, saldo, clientes ou configurações de Orion. A plataforma pode compartilhar servidores e banco, desde que as fronteiras sejam efetivamente aplicadas.

### Vocabulário e cardinalidade

| Conceito | Responsabilidade | Exemplo |
| --- | --- | --- |
| Organização | Entidade contratante e administrativa | Empresa Aurora Ltda |
| Tenant | Fronteira lógica de isolamento | Operação Aurora Brasil |
| Storefront | Canal, marca ou loja pertencente a um tenant | loja.aurora.example |
| Identity | Identidade autenticável | conta do administrador |
| Membership | Vínculo de identidade com tenant e permissões | administrador de Aurora |
| Customer | Perfil de comprador pertencente a tenant | consumidor da loja Aurora |
| Entitlement | Capacidade contratada pela organização/tenant | até 3 lojas, exportação habilitada |

**Premissa do guia:** uma organização pode contratar vários tenants; um tenant pode ter várias lojas/domínios; uma identidade pode pertencer a vários tenants com papéis diferentes. O comprador é um perfil tenant-scoped, mesmo se existir identidade global compartilhada. A cardinalidade é uma decisão de produto, não uma obrigação de Multi-Tenancy.

### Control Plane e Data Plane

**Requisição:** o Control Plane fornece o registro e as políticas; o Data Plane executa a operação.

```fluxo
Internet
Gateway confiável
Tenant Resolver
Auth + Policy
Data Plane
```

- **Control Plane (`platform/`):** Organizations, Identity, Access Control, Billing e Tenancy, com registro e provisionamento.
- **Data Plane (`contexts/`):** Customers, Catalog, Orders e Payments, para Aurora e para Orion.
- **Isolamento:** em banco, cache, filas, storage e integrações.

Control Plane administra clientes da plataforma, lifecycle e alocação de recursos. Data Plane processa operações do negócio de cada tenant. A separação pode ser lógica dentro de um monólito modular; não exige microsserviços nem clusters separados. Um endpoint administrativo global não deve virar uma exceção silenciosa ao isolamento de dados.

### Modelos de isolamento de dados

| Modelo | Como funciona | Benefícios | Limites |
| --- | --- | --- | --- |
| Pool (row-level) | Tabelas compartilhadas com `tenant_id` | Menor custo, migrações centralizadas | Maior impacto de falha compartilhada; exige RLS e escopo rigoroso |
| Bridge (schema-per-tenant) | Schema separado no mesmo banco | Separação de namespace e alguma flexibilidade | Migrações multiplicadas, risco de `search_path` e permissões; servidor continua compartilhado |
| Silo (database-per-tenant) | Banco dedicado por tenant | Limites de acesso e restauração mais granulares | Custo, pools, operação e migrações por tenant |
| Híbrido | Pool padrão e silo para necessidades específicas | Diferenciação de planos e requisitos | Roteamento, operação e migração mais complexos |

Schema separado não é automaticamente uma barreira de segurança se a mesma role possui acesso a todos os schemas. Banco separado também não evita vazamento por cache, eventos ou storage. O isolamento deve ser end-to-end.

**Decisão didática:** exemplos de Data Plane usam PostgreSQL compartilhado com `tenant_id` UUID, índices compostos e Row Level Security (RLS). O catálogo de tenants fica em uma conexão/role de Control Plane separada logicamente. O código é ilustrativo; imports, fixtures e providers auxiliares podem ser omitidos.

### Resolução não é autorização

- Resolver identifica o tenant a partir de um hostname mapeado e confiável.
- Autenticar verifica identidade e validade do token.
- Autorizar verifica vínculo, status do tenant, papel e ação/recurso.
- Isolar limita cada operação ao tenant verificado, inclusive no banco.
- Entitlements limitam capacidades comerciais; não substituem autorização.

Nunca confiar em `tenant_id` vindo do body, query, cookie ou header arbitrário. Hostname é entrada não confiável até ser normalizado e consultado em registro verificado; proxies precisam remover headers encaminhados de clientes e reconstruí-los. Mesmo um domínio válido não prova que o usuário pertence ao tenant.

### Lifecycle de um tenant

```diagrama
ciclo-do-tenant
```

O fluxo de provisionamento pode levar várias etapas. Não declarar `ACTIVE` antes de recursos, configuração, migrações e dependências estarem disponíveis. Suspensão deve bloquear novas operações conforme política, não apagar dados nem impedir reconciliação financeira necessária. Estados de exclusão e retenção são evolução não incluída na árvore.

### Pontos de atenção da estrutura

> [!atencao] Uma propriedade, não uma estrutura de pastas
>
> Esta estrutura combina Multi-Tenancy, [DDD](/conceitos/introducao-ao-ddd), arquitetura modular, [ports/adapters](/conceitos/introducao-a-arquitetura-hexagonal) e padrões de mensageria. Multi-Tenancy é uma propriedade de isolamento, não uma estrutura de pastas universal.
>
> A árvore não explicita middleware de contexto, registro de domínios, outbox do Control Plane, versionamento concorrente do tenant ou jobs de provisionamento. Os exemplos mostram onde essas responsabilidades cabem e identificam extensões necessárias, sem criar novos arquivos na estrutura base.

## Inicialização e configuração global

A inicialização deve montar recursos e políticas transversais sem misturar configuração com regras de negócio.

#### src/

Agrupa código NestJS e separa responsabilidades de plataforma, negócio e infraestrutura compartilhada.

- **Responsabilidade e limites:** Manter módulos e dependências explícitas; `tests/` está dentro de `src/` na árvore e deve ser excluído do artefato de produção quando apropriado.
- **Exemplo concreto:** Uma mudança no plano SaaS ocorre em platform; criação de pedido em contexts/orders.
- **O que evitar:** Permitir que qualquer módulo importe tabelas de outro contexto ou usar shared como depósito genérico.

#### main.ts

Entrypoint do processo. Cria a aplicação NestJS, chama os bootstraps especializados e inicia o listener.

- **Responsabilidade e limites:** Lifecycle, startup, shutdown; configurações validadas antes de aceitar tráfego.
- **Exemplo concreto:** Habilitar shutdown hooks para que providers fechem pools e conexões.
- **O que evitar:** Criar regras de negócio, abrir conexão por request ou ignorar falhas de startup.

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function main() {
  const app = await NestFactory.create(AppModule);
  bootstrapHttp(app);
  bootstrapSecurity(app);
  bootstrapObservability(app);
  app.enableShutdownHooks();
  await app.listen(app.get(ConfigService).getOrThrow('PORT'));
}

main().catch(() => {
  console.error('Falha de inicialização');
  process.exit(1);
});
```

#### app.module.ts

Módulo raiz do NestJS. Define o grafo de módulos e integra configurações globais.

- **Responsabilidade e limites:** Composition root via DI; imports e providers explícitos. Instanciar módulos concretos aqui.
- **Exemplo concreto:** `TenancyModule` fornece resolução/contexto; `OrdersModule` consome contratos exportados.
- **O que evitar:** Tornar todos os serviços globais ou circularmente dependentes.

```ts app.module.ts
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TenancyModule,
    OrdersModule,
    // Demais módulos quando implementados.
  ],
})
export class AppModule {}
```

#### bootstrap/

Agrupa tarefas de configuração do servidor por responsabilidade para manter `main.ts` pequeno.

- **Responsabilidade e limites:** Configuração HTTP, segurança e observabilidade; não contém lógica tenant-scoped.
- **Exemplo concreto:** Adicionar filtro global em `bootstrapHttp` sem alterar caso de uso.
- **O que evitar:** Registrar guards em ordem errada ou executar migração por requisição.

#### bootstrap/http.bootstrap.ts

Configura pipeline HTTP: parsing, validação, prefixos, tratamento de erros e contratos de saída.

- **Responsabilidade e limites:** Validação estrutural e política de transporte; mapear falhas sem revelar detalhes internos.
- **Exemplo concreto:** Rejeitar body inválido antes de chamar caso de uso; prefixar endpoints com `/api`.
- **O que evitar:** Aceitar campos arbitrários, habilitar CORS indiscriminadamente ou retornar stack traces.

```ts http.bootstrap.ts
export function bootstrapHttp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));
}
// DTOs precisam de metadados de validação em runtime.
```

#### bootstrap/security.bootstrap.ts

Centraliza controles técnicos de segurança e configuração confiável da borda.

- **Responsabilidade e limites:** Helmet, política CORS por domínio verificado, limites de entrada e integração com autenticação. Guards e policies devem ser montados explicitamente.
- **Exemplo concreto:** Apenas origens previamente aprovadas podem acessar recursos com credenciais via CORS; CORS não é autenticação.
- **O que evitar:** Confiar em `X-Forwarded-Host` de qualquer origem, confiar em CORS como autorização ou liberar wildcard com credenciais.

```ts security.bootstrap.ts
import helmet from 'helmet';

export function bootstrapSecurity(app: INestApplication) {
  app.use(helmet());
  // Definir trust proxy apenas para a topologia real;
  // o gateway deve remover headers encaminhados não confiáveis.
  // AuthGuard e TenantAccessGuard são registrados por módulo/rota.
}
```

#### bootstrap/observability.bootstrap.ts

Configura logs, métricas e traces no processo. Instrumentação automática pode exigir inicialização antes de importar bibliotecas instrumentadas.

- **Responsabilidade e limites:** Propagação de trace, correlation ID e integração com backend de observabilidade.
- **Exemplo concreto:** Traçar `POST /orders` e a query PostgreSQL; registrar `tenantId` quando permitido.
- **O que evitar:** Usar `tenantId` como label de todas as métricas de alta cardinalidade ou registrar tokens.

```ts observability.bootstrap.ts
export function bootstrapObservability(app: INestApplication) {
  const logger = app.get(AppLogger); // provider ilustrativo
  app.useLogger(logger);
  // SDK OpenTelemetry: inicializar antes dos módulos instrumentados
  // em um entrypoint/preload dedicado quando necessário.
}
```

#### config/

Configuração tipada e validação centralizada; valores variam por ambiente.

- **Responsabilidade e limites:** Carregar parâmetros de HTTP, banco, mensageria e segredos por referência segura.
- **Exemplo concreto:** Staging usa endpoint distinto de produção sem mudar código.
- **O que evitar:** Misturar credenciais com regras de negócio ou permitir defaults inseguros.

#### config/app.config.ts

Agrupa configurações gerais de runtime, sem dados de tenants específicos.

- **Responsabilidade e limites:** Porta, ambiente, nome do serviço, limites e shutdown.
- **Exemplo concreto:** `PORT` é número validado; nome do serviço identifica logs.
- **O que evitar:** Ler config de tema de loja neste arquivo: branding pertence a storefronts.

```ts app.config.ts
export const appConfig = () => ({
  app: { port: Number(process.env.PORT ?? 3000),
    serviceName: process.env.SERVICE_NAME ?? 'commerce-api' },
});
```

#### config/database.config.ts

Define conexões do Control Plane e do Data Plane, pools e timeouts. O exemplo usa roles separadas.

- **Responsabilidade e limites:** Configurar conexões; não decidir tenant por string arbitrária nem embutir senha.
- **Exemplo concreto:** `CONTROL_DATABASE_URL` usa role administrativa restrita à plataforma; `DATA_DATABASE_URL` usa role runtime sujeita a RLS.
- **O que evitar:** Usar role proprietária ou `BYPASSRLS` no runtime, ou abrir pool ilimitado por tenant.

```ts database.config.ts
export const databaseConfig = () => ({
  database: {
    controlUrl: process.env.CONTROL_DATABASE_URL,
    dataUrl: process.env.DATA_DATABASE_URL,
    maxPool: Number(process.env.DB_POOL_MAX ?? 20),
  },
});
```

#### config/messaging.config.ts

Configuração técnica do broker, exchange, retry e limites de consumo.

- **Responsabilidade e limites:** Parâmetros de conexão e políticas operacionais; contratos de eventos ficam nos contextos.
- **Exemplo concreto:** Prefetch 20 limita mensagens não confirmadas por consumidor/canal conforme configuração.
- **O que evitar:** Escolher routing keys diretamente a partir de texto não validado ou hardcode de credenciais.

```ts messaging.config.ts
export const messagingConfig = () => ({
  messaging: {
    url: process.env.BROKER_URL,
    prefetch: Number(process.env.BROKER_PREFETCH ?? 20),
    exchange: 'commerce.events',
  },
});
```

#### config/env.schema.ts

Valida ambiente em runtime e falha cedo. O TypeScript não valida `process.env`.

- **Responsabilidade e limites:** Tipos, intervalos, obrigatoriedade e formatos mínimos.
- **Exemplo concreto:** Se faltar `DATA_DATABASE_URL`, a aplicação não inicializa.
- **O que evitar:** Expor objeto de configuração em logs ou assumir que string não vazia é credencial válida.

```ts env.schema.ts
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CONTROL_DATABASE_URL: z.string().min(1),
  DATA_DATABASE_URL: z.string().min(1),
  BROKER_URL: z.string().min(1),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(20),
  BROKER_PREFETCH: z.coerce.number().int().min(1).max(500).default(20),
});
export function validateEnv(raw: Record<string, unknown>) {
  return schema.parse(raw);
}
```

## Platform — Control Plane e domínio de Tenancy

O módulo de tenancy mantém o registro de fronteiras, lifecycle e roteamento. O domínio de pedidos não deve alterar diretamente um tenant.

#### platform/

Contém capacidades administrativas e comerciais do SaaS, separadas do negócio dos compradores.

- **Responsabilidade e limites:** Gestão de clientes B2B, autenticação, autorização, lifecycle, planos e cobrança da plataforma.
- **Exemplo concreto:** A organização Aurora contrata plano Pro; isso não é um pedido de consumidor.
- **O que evitar:** Misturar cobrança SaaS com pagamento de checkout ou usar acesso global como padrão.

#### platform/tenancy/

É a autoridade sobre a identidade e o estado de cada tenant.

- **Responsabilidade e limites:** Criar, resolver, ativar, suspender e provisionar recursos. Expõe contratos, não tabelas internas.
- **Exemplo concreto:** Hostname `loja.aurora.example` aponta para UUID de Aurora após verificação.
- **O que evitar:** Resolver tenant por slug sem registro, usar cache como única fonte de verdade ou criar tenant automaticamente ao receber Host.

#### platform/tenancy/domain/

Modela regras de lifecycle independentes de NestJS, PostgreSQL e infraestrutura.

- **Responsabilidade e limites:** Entidade aggregate, value objects, eventos e contrato de repository.
- **Exemplo concreto:** Um tenant `FAILED` não deve tornar-se `ACTIVE` sem novo provisionamento bem-sucedido.
- **O que evitar:** Colocar decorators ORM e APIs cloud no aggregate.

#### platform/tenancy/domain/entities/

Agrupa entidades e aggregate roots. Um aggregate controla invariantes dentro de sua fronteira de consistência.

- **Responsabilidade e limites:** Identidade, status, mudanças válidas e eventos de domínio.
- **Exemplo concreto:** O tenant controla suspensão; organização e pedidos são agregados separados.
- **O que evitar:** Carregar todos os pedidos dentro de `TenantAggregate` ou tratar aggregate como DTO.

#### platform/tenancy/domain/entities/tenant.aggregate.ts

Aggregate root que governa lifecycle. Mudanças ocorrem por métodos explícitos, não por setters públicos.

- **Responsabilidade e limites:** Estado, versão, transições e eventos. O repository persiste mudanças com controle de concorrência.
- **Exemplo concreto:** Suspender `ACTIVE` gera `TenantSuspended`; reidratar não gera evento. Ativação inicial só ocorre após confirmação do provisioner.
- **O que evitar:** Ativar por alteração direta no banco, emitir evento antes do commit ou sobrescrever mudança concorrente.

```ts tenant.aggregate.ts
export class Tenant {
  private constructor(
    readonly id: TenantId,
    readonly organizationId: string,
    private state: TenantStatus,
    readonly version: number,
  ) {}

  static create(id: TenantId, organizationId: string) {
    return new Tenant(id, organizationId, TenantStatus.of('PROVISIONING'), 0);
  }

  static restore(id: TenantId, org: string, status: TenantStatus, version: number) {
    return new Tenant(id, org, status, version);
  }

  get status() { return this.state.value; }

  suspend(reason: string): TenantSuspendedEvent {
    if (this.status !== 'ACTIVE') throw new Error('Transição inválida');
    if (!reason.trim()) throw new Error('Motivo obrigatório');
    this.state = TenantStatus.of('SUSPENDED');
    return new TenantSuspendedEvent(this.id.value, reason);
  }

  activate(provisioningReady: boolean) {
    if (!provisioningReady ||
        !['PROVISIONING','SUSPENDED'].includes(this.status)) {
      throw new Error('Tenant não pode ser ativado');
    }
    this.state = TenantStatus.of('ACTIVE');
  }

  markFailed() {
    if (this.status !== 'PROVISIONING') throw new Error('Transição inválida');
    this.state = TenantStatus.of('FAILED');
  }
}
```

#### platform/tenancy/domain/value-objects/

Value Objects expressam valores imutáveis com validação e igualdade sem identidade própria.

- **Responsabilidade e limites:** Representar identificador e estado do tenant de modo explícito.
- **Exemplo concreto:** Uma string vazia não pode se tornar `TenantId`.
- **O que evitar:** Aceitar qualquer string ou carregar contexto HTTP em VO.

#### platform/tenancy/domain/value-objects/tenant-id.vo.ts

Representa ID estável e não reutilizável do tenant. Não depende de hostname ou nome comercial.

- **Responsabilidade e limites:** Validar UUID conforme convenção adotada; igualdade por valor.
- **Exemplo concreto:** Renomear domínio de Aurora não muda `tenantId`, preservando FKs, cache e auditoria.
- **O que evitar:** Usar slug mutável como chave primária ou aceitar `tenantId` vindo de input sem autorização.

```ts tenant-id.vo.ts
export class TenantId {
  private constructor(readonly value: string) {}
  static of(raw: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw)) {
      throw new Error('TenantId inválido');
    }
    return new TenantId(raw.toLowerCase());
  }
  equals(other: TenantId) { return this.value === other.value; }
}
```

#### platform/tenancy/domain/value-objects/tenant-status.vo.ts

Conjunto fechado de estados válidos. Define vocabulário, enquanto transições pertencem ao aggregate.

- **Responsabilidade e limites:** Validar estado e representar disponibilidade administrativa.
- **Exemplo concreto:** `SUSPENDED` é diferente de `FAILED`: o primeiro é restrição operacional; o segundo falha de provisionamento.
- **O que evitar:** Tratar status como boolean ativo/inativo ou permitir qualquer valor.

```ts tenant-status.vo.ts
const states = ['PROVISIONING','ACTIVE','SUSPENDED','FAILED'] as const;
export type TenantState = typeof states[number];
export class TenantStatus {
  private constructor(readonly value: TenantState) {}
  static of(value: TenantState) {
    if (!states.includes(value)) throw new Error('Status inválido');
    return new TenantStatus(value);
  }
}
```

#### platform/tenancy/domain/events/

Fatos ocorridos no domínio. Não são mensagens RabbitMQ por definição.

- **Responsabilidade e limites:** Modelar evento com identidade, timestamp e dados mínimos.
- **Exemplo concreto:** Suspensão confirmada dispara atualização de caches e políticas por integração.
- **O que evitar:** Publicar dentro do construtor ou carregar segredo de conexão.

#### platform/tenancy/domain/events/tenant-suspended.event.ts

Representa suspensão do tenant. Deve ser persistido juntamente com a mudança de estado quando a confiabilidade exige Outbox.

- **Responsabilidade e limites:** Comunicar `tenantId`, `eventId`, instante e motivo interno apropriado. Envelope externo deve reduzir dados sensíveis.
- **Exemplo concreto:** Consumidores invalidam cache de status e interrompem novas operações conforme política.
- **O que evitar:** Usar evento como único mecanismo de bloqueio; entregas podem atrasar.

```ts tenant-suspended.event.ts
import { randomUUID } from 'node:crypto';
export class TenantSuspendedEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  readonly type = 'TenantSuspended';
  constructor(readonly tenantId: string, readonly reason: string) {}
}
// Um relógio/gerador injetado é alternativa para testes determinísticos.
```

#### platform/tenancy/domain/repositories/

Contratos de persistência do aggregate, definidos pelo consumidor interno.

- **Responsabilidade e limites:** Inserir, localizar e atualizar com versão esperada; não retornar tipos ORM.
- **Exemplo concreto:** Implementação SQL ou fake preserva semântica do aggregate.
- **O que evitar:** Consultar tabelas de pedidos por repository de tenants.

#### platform/tenancy/domain/repositories/tenant.repository.ts

Abstração do registro de tenants. Inclui consulta por domínio previamente verificado, inserção e escrita concorrente segura.

- **Responsabilidade e limites:** Contrato de aggregate; hostname associado é consultado apenas se verificado. Evento pode ser gravado atomicamente junto ao estado por operação específica.
- **Exemplo concreto:** UPDATE com version esperada impede lost update.
- **O que evitar:** Duplicar contrato em outras camadas, usar save com upsert silencioso ou ocultar indisponibilidade.

```ts tenant.repository.ts
export interface TenantRepository {
  insert(tenant: Tenant): Promise<void>;
  findById(id: TenantId): Promise<Tenant | null>;
  findByVerifiedHostname(host: string): Promise<Tenant | null>;
  update(tenant: Tenant, expectedVersion: number,
    events?: readonly TenantSuspendedEvent[]): Promise<void>;
}
```

## Tenancy — Application, Infrastructure e Presentation

O domínio determina as transições; a aplicação coordena o workflow; os adaptadores materializam as capacidades. O registro de tenants pertence ao Control Plane e não precisa de um contexto de tenant preexistente para criar ou resolver um tenant.

#### platform/tenancy/application/

Camada que coordena operações administrativas e resolução do tenant. Não contém SQL, detalhes de DNS ou SDKs de provisionamento.

- **Responsabilidade e limites:** Definir casos de uso, portas, transações e políticas de coordenação. Verificar autorização administrativa na fronteira e nas operações relevantes.
- **Exemplo concreto:** Criar tenant salva estado `PROVISIONING`; um workflow de provisionamento confirma recursos antes da ativação.
- **O que evitar:** Provisionar recursos cloud dentro do aggregate ou depender de controller para proteger toda regra.

#### platform/tenancy/application/use-cases/

Cada arquivo representa uma intenção explícita: criar, resolver, suspender ou ativar.

- **Responsabilidade e limites:** Orquestrar domínio, persistência e portas; diferenciar operação administrativa de leitura operacional.
- **Exemplo concreto:** Resolver tenant pode ocorrer a cada requisição; criar tenant é uma operação pouco frequente e potencialmente assíncrona.
- **O que evitar:** Um `TenancyService` gigante que concentra autorização, SQL e provisionamento.

#### platform/tenancy/application/use-cases/create-tenant.use-case.ts

Cria a identidade e inicia o lifecycle. O registro deve ser persistido antes de executar trabalho externo, com idempotência.

- **Responsabilidade e limites:** Validar organização, autorização e limites; gerar UUID; persistir `PROVISIONING`; registrar job/evento durável de provisionamento. O código ilustra o contrato de criação atômica, que exige extensão do repository original ou Unit of Work.
- **Exemplo concreto:** Se o mesmo idempotency key for repetido, retornar tenant já criado para aquela organização e solicitação, sem criar recursos novamente.
- **O que evitar:** Fazer provisionamento síncrono longo no controller, repetir criação de banco ou aceitar `organizationId` sem verificar vínculo.

```ts create-tenant.use-case.ts
export class CreateTenantUseCase {
  constructor(private readonly registry: TenantCreationStore) {}
  async execute(cmd: {
    organizationId: string;
    idempotencyKey: string;
  }, actor: PlatformActor) {
    await assertCanCreateTenant(actor, cmd.organizationId);
    const tenant = Tenant.create(TenantId.of(randomUUID()), cmd.organizationId);
    // Operação adicional: tenant + job + idempotência em uma transação.
    return this.registry.createWithProvisionJob(tenant, cmd.idempotencyKey);
  }
}
// TenantCreationStore é uma extensão ilustrativa, não arquivo da árvore.
// Também validar quota de tenants de forma concorrente segura.
```

#### platform/tenancy/application/use-cases/resolve-tenant.use-case.ts

Resolve o identificador a partir de um domínio registrado. Separa descoberta de autorização. Pode ser utilizado em rotas públicas de storefront.

- **Responsabilidade e limites:** Consultar registro verificado, retornar referência mínima e status; rejeitar ausência ou indisponibilidade. Cache deve ter política de expiração/invalidação.
- **Exemplo concreto:** `aurora.example` resolve Aurora; domínio desconhecido não recebe tenant padrão. O guard decide se a operação é permitida para o estado retornado.
- **O que evitar:** Buscar tenant por header arbitrário, fazer fallback para o primeiro registro ou liberar acesso porque o hostname existe.

```ts resolve-tenant.use-case.ts
export class ResolveTenantUseCase {
  constructor(private readonly tenants: TenantRepository) {}
  async execute(host: string) {
    const tenant = await this.tenants.findByVerifiedHostname(host);
    if (!tenant) throw new TenantNotFoundError();
    return Object.freeze({
      tenantId: tenant.id.value,
      status: tenant.status,
      version: tenant.version,
    });
  }
}
// Host já normalizado pelo adapter. Resolver não autoriza o usuário.
```

#### platform/tenancy/application/use-cases/suspend-tenant.use-case.ts

Suspende operações conforme política de negócio, preservando histórico e dados.

- **Responsabilidade e limites:** Verificar ator e motivo, buscar aggregate, aplicar transição, persistir versão e evento atomicamente, invalidar caches.
- **Exemplo concreto:** Suspensão por inadimplência bloqueia novos checkouts, mas rotas administrativas de regularização e reconciliação financeira podem continuar mediante política específica.
- **O que evitar:** Apagar dados, depender exclusivamente de evento eventual para bloquear acesso ou suspender sem controle de concorrência.

```ts suspend-tenant.use-case.ts
export class SuspendTenantUseCase {
  constructor(private readonly tenants: TenantRepository) {}
  async execute(id: TenantId, reason: string, actor: PlatformActor) {
    await assertCanSuspend(actor, id);
    const tenant = await this.tenants.findById(id);
    if (!tenant) throw new TenantNotFoundError();
    const version = tenant.version;
    const event = tenant.suspend(reason);
    await this.tenants.update(tenant, version, [event]);
  }
}
// update persiste estado e outbox numa transação.
// Repetição administrativa exige política idempotente explícita.
```

#### platform/tenancy/application/use-cases/activate-tenant.use-case.ts

Confirma que o tenant está pronto e permite operações. Ativação inicial e reativação devem considerar condições diferentes.

- **Responsabilidade e limites:** Verificar autorização, estado e prontidão do provisionamento; persistir com versionamento. Em reativação, verificar bloqueios comerciais e operacionais.
- **Exemplo concreto:** Após migrações e recursos prontos, tenant `PROVISIONING` torna-se `ACTIVE`. Uma reativação de `SUSPENDED` exige resolução da causa.
- **O que evitar:** Ativar apenas porque o comando chegou ou ignorar readiness e billing.

```ts activate-tenant.use-case.ts
export class ActivateTenantUseCase {
  constructor(private readonly tenants: TenantRepository,
              private readonly provisioner: TenantProvisioner) {}
  async execute(id: TenantId, actor: PlatformActor) {
    await assertCanActivate(actor, id);
    const tenant = await this.tenants.findById(id);
    if (!tenant) throw new TenantNotFoundError();
    const version = tenant.version;
    await assertCommercialAndOperationalPolicy(tenant);
    tenant.activate(await this.provisioner.isReady(id));
    await this.tenants.update(tenant, version);
  }
}
```

#### platform/tenancy/application/ports/

Contratos para capacidades externas exigidas pelos use cases.

- **Responsabilidade e limites:** Definir semântica de provisionamento e prontidão sem depender de SDK, SQL ou cloud provider.
- **Exemplo concreto:** O mesmo use case pode utilizar provisioner de schema, banco dedicado ou pool compartilhado.
- **O que evitar:** Copiar interface AWS/ORM inteira em vez de definir necessidades do núcleo.

#### platform/tenancy/application/ports/tenant-provisioner.port.ts

Porta de saída para preparar recursos de um tenant. Provisionar significa criar ou configurar dependências necessárias ao funcionamento, não somente inserir uma linha.

- **Responsabilidade e limites:** Definir operação idempotente e verificação de prontidão. Falhas podem ser recuperáveis; persistir progresso em workflow.
- **Exemplo concreto:** Provisioner de pool registra configuração e garante migrações globais aplicadas; silo cria banco e aplica migrations específicas.
- **O que evitar:** Retornar sucesso antes de recursos prontos ou permitir criação repetida sem idempotência.

```ts tenant-provisioner.port.ts
export interface TenantProvisioner {
  provision(id: TenantId): Promise<void>;
  isReady(id: TenantId): Promise<boolean>;
}
// Interfaces TypeScript não são tokens NestJS em runtime.
export const TENANT_PROVISIONER = Symbol('TENANT_PROVISIONER');
```

#### platform/tenancy/infrastructure/

Implementa persistência, resolução, propagação de contexto, guards e provisionamento.

- **Responsabilidade e limites:** Adaptar bancos, HTTP e recursos técnicos aos contratos. Nesta convenção, guards ficam aqui por serem mecanismos técnicos de tenancy.
- **Exemplo concreto:** `TenantRepositoryImpl` utiliza SQL; `HostnameTenantResolver` conhece entradas HTTP.
- **O que evitar:** Misturar regras comerciais com conexão técnica ou guardar estado de request em singleton mutável.

#### platform/tenancy/infrastructure/persistence/

Implementação concreta do registro global de tenants. Deve ter credenciais e responsabilidades distintas do Data Plane.

- **Responsabilidade e limites:** Schema, mapeamento, constraints, consultas por host e controle de concorrência.
- **Exemplo concreto:** Domínios verificados são únicos globalmente; status e version são registrados.
- **O que evitar:** Usar a role do Data Plane para escrever lifecycle ou remover filtros de tenant em operações de negócio.

#### platform/tenancy/infrastructure/persistence/tenant.schema.ts

Representação persistida do aggregate e de seus metadados de isolamento. A árvore não define tabela de domínios; o DDL abaixo a inclui como dependência lógica sugerida.

- **Responsabilidade e limites:** Campos, status, versão, índice único de host e constraints. Não incluir segredos de conexão em colunas acessíveis genericamente.
- **Exemplo concreto:** Um tenant pode ter vários domínios verificados; domínio pendente não é usado na resolução.
- **O que evitar:** Usar hostname como identidade primária, concatenar SQL ou aceitar domínio não verificado.

```sql create-tenants.sql
CREATE TABLE tenants (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL,
  status text NOT NULL CHECK (
    status IN ('PROVISIONING','ACTIVE','SUSPENDED','FAILED')
  ),
  version bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tenant_domains (
  hostname text PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  verified_at timestamptz
);
-- DDL ilustrativo; FK de organização e outbox dependem das migrations.
```

#### platform/tenancy/infrastructure/persistence/tenant.mapper.ts

Traduz representação SQL para aggregate e vice-versa. Reidratação não é criação.

- **Responsabilidade e limites:** Converter UUID, status e versão; validar representação persistida e não emitir eventos.
- **Exemplo concreto:** Registro `SUSPENDED` restaura Tenant em `SUSPENDED` sem disparar `TenantSuspendedEvent` novamente.
- **O que evitar:** Retornar row diretamente ao domínio ou usar `Tenant.create` durante leitura.

```ts tenant.mapper.ts
type TenantRow = {
  id: string;
  organization_id: string;
  status: TenantState;
  version: string | number;
};

export function toDomain(row: TenantRow) {
  const version = Number(row.version);
  if (!Number.isSafeInteger(version) || version < 0) {
    throw new Error('Versão inválida');
  }
  return Tenant.restore(TenantId.of(row.id), row.organization_id,
    TenantStatus.of(row.status), version);
}
```

#### platform/tenancy/infrastructure/persistence/tenant.repository.impl.ts

Adapter SQL do contrato de tenancy. Usa pool específico do Control Plane.

- **Responsabilidade e limites:** Queries parametrizadas, mapper e transação para salvar mudança e outbox. UPDATE version esperada evita lost update.
- **Exemplo concreto:** Duas requisições tentam suspender/ativar mesma versão: apenas uma vence; a outra deve reler e decidir.
- **O que evitar:** Usar interpolação de strings em SQL, escrever sem versionamento ou publicar diretamente dentro de transação.

```ts tenant.repository.impl.ts
@Injectable()
export class TenantRepositoryImpl implements TenantRepository {
  constructor(@Inject(CONTROL_POOL) private readonly pool: Pool,
              private readonly controlTransaction: ControlTransaction,
              private readonly outbox: ControlOutbox) {}

  async findByVerifiedHostname(host: string) {
    const result = await this.pool.query(
      'SELECT t.* FROM tenants t JOIN tenant_domains d ON d.tenant_id=t.id ' +
      'WHERE d.hostname=$1 AND d.verified_at IS NOT NULL', [host]);
    return result.rows[0] ? toDomain(result.rows[0]) : null;
  }

  async update(tenant: Tenant, expectedVersion: number,
               events: readonly TenantSuspendedEvent[] = []) {
    await this.controlTransaction.run(async (db) => {
      const result = await db.query(
        'UPDATE tenants SET status=$1, version=version+1 WHERE id=$2 AND version=$3',
        [tenant.status, tenant.id.value, expectedVersion]);
      if (result.rowCount !== 1) throw new ConcurrentTenantUpdateError();
      for (const event of events) await this.outbox.append(db, event);
    });
  }
}
// Métodos insert/findById e tokens de DI omitidos.
```

#### platform/tenancy/infrastructure/resolution/

Adaptadores que extraem sinais confiáveis de roteamento e consultam o registro.

- **Responsabilidade e limites:** Normalizar host, aplicar políticas de proxy e delegar busca ao caso de uso.
- **Exemplo concreto:** Hostname encaminhado é considerado somente quando recebido de gateway confiável configurado.
- **O que evitar:** Permitir `X-Tenant-ID` arbitrário ou usar sufixo de domínio sem checar registro.

#### platform/tenancy/infrastructure/resolution/hostname-tenant.resolver.ts

Converte hostname em chave canônica e invoca `ResolveTenantUseCase`. A validação de propriedade do domínio ocorre no cadastro, não na resolução.

- **Responsabilidade e limites:** Normalização DNS e rejeição de entradas anômalas. A origem do hostname deve ser controlada pelo gateway; IDN deve ser normalizado consistentemente no cadastro e resolução.
- **Exemplo concreto:** `Loja.Aurora.Example.` vira `loja.aurora.example` e é consultado exatamente no registro.
- **O que evitar:** Usar `endsWith` sem boundary, split ingênuo de Host/porta, confiar em header cliente ou resolver para default.

```ts hostname-tenant.resolver.ts
import { domainToASCII } from 'node:url';

export class HostnameTenantResolver {
  constructor(private readonly resolver: ResolveTenantUseCase) {}
  async resolve(trustedHostname: string) {
    const host = domainToASCII(trustedHostname.trim()
      .toLowerCase().replace(/\.$/, ''));
    if (!host || host.length > 253 ||
        !host.split('.').every(label =>
          /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
      throw new Error('Hostname inválido');
    }
    return this.resolver.execute(host);
  }
}
// trustedHostname vem de mecanismo de ingresso validado, não do body.
```

#### platform/tenancy/infrastructure/context/

Propaga o contexto da execução sem misturar requisições concorrentes. Contexto identifica tenant, ator e operação.

- **Responsabilidade e limites:** Criar contexto somente após resolução/autorização apropriada; inicializar por HTTP, worker e cron de modo separado.
- **Exemplo concreto:** Um request de Aurora chama vários repositories; todos obtêm o mesmo contexto Aurora.
- **O que evitar:** Variável global `currentTenant`, contexto herdado de job anterior ou fallback silencioso.

#### platform/tenancy/infrastructure/context/tenant-context.service.ts

Utiliza `AsyncLocalStorage` para manter um contexto por cadeia assíncrona. Não é controle de acesso por si só: só transporta dados já verificados.

- **Responsabilidade e limites:** run cria escopo; require falha se ausente. Para processos externos e mensagens, serializar identificadores mínimos e revalidar ao receber.
- **Exemplo concreto:** Dois requests simultâneos podem aguardar I/O sem compartilhar o mesmo `tenantId`.
- **O que evitar:** Usar `enterWith` indiscriminadamente ou supor que ALS atravessa processos/filas.

```ts tenant-context.service.ts
import { AsyncLocalStorage } from 'node:async_hooks';

export type TenantScope = Readonly<{
  tenantId: string;
  actorId: string;
  requestId: string;
}>;

@Injectable()
export class TenantContextService {
  private readonly als = new AsyncLocalStorage<TenantScope>();

  run<T>(scope: TenantScope, work: () => T): T {
    return this.als.run(Object.freeze({ ...scope }), work);
  }

  require(): TenantScope {
    const scope = this.als.getStore();
    if (!scope) throw new Error('Contexto de tenant ausente');
    return scope;
  }
}
// Um interceptor com subscription dentro de run inicializa o escopo
// após guards. Middleware anterior aos guards não deve assumir autorização.
```

#### platform/tenancy/infrastructure/guards/

Aplica políticas de acesso antes da execução das rotas tenant-scoped.

- **Responsabilidade e limites:** Validar autenticação, membership, status e ações. Rotas públicas precisam política explícita e separada.
- **Exemplo concreto:** Admin de Aurora tenta acessar Orion: negar mesmo com token válido.
- **O que evitar:** Considerar `tenantId` do JWT autorização suficiente, permitir acesso cross-tenant por role global sem política explícita.

#### platform/tenancy/infrastructure/guards/tenant-access.guard.ts

Guard NestJS que exige tenant resolvido e identidade autenticada. No exemplo, um guard de autenticação e um resolvedor anterior preenchem `req.user` e `req.resolvedTenant`. Depois um interceptor inicia ALS.

- **Responsabilidade e limites:** Consultar memberships/policies e status atual conforme risco. Escrever contexto autorizado em request, não no singleton.
- **Exemplo concreto:** Token de identidade com memberships desatualizadas não prevalece sobre revogação atual.
- **O que evitar:** Executar tenant guard antes de auth/resolução, confiar em status cacheado indefinidamente ou usar `ALS.run` apenas no `canActivate`.

```ts tenant-access.guard.ts
@Injectable()
export class TenantAccessGuard implements CanActivate {
  constructor(private readonly access: AccessPolicy) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const tenant = req.resolvedTenant;
    const actor = req.user;
    if (!actor) throw new UnauthorizedException();
    if (!tenant || tenant.status !== 'ACTIVE') {
      throw new ForbiddenException();
    }
    if (!await this.access.canAccess(actor.id, tenant.tenantId)) {
      throw new ForbiddenException();
    }
    req.authorizedTenant = Object.freeze({
      tenantId: tenant.tenantId, actorId: actor.id,
      requestId: req.requestId,
    });
    return true;
  }
}
// Permissões da ação e ownership do recurso são verificadas também.
// Não registrar este guard em rotas globais de criação de tenants.
```

#### platform/tenancy/infrastructure/provisioning/

Implementa criação e preparação de recursos de acordo com a estratégia de isolamento.

- **Responsabilidade e limites:** Jobs idempotentes, checkpoints, readiness, retries e registro de falhas; provisioner deve ser capaz de repetir sem duplicar recursos.
- **Exemplo concreto:** Pool compartilhado provisiona metadados e configurações; silo cria banco/role e migrações dedicadas.
- **O que evitar:** Criar recursos em toda requisição ou construir nomes SQL a partir de input não confiável.

#### platform/tenancy/infrastructure/provisioning/tenant-provisioner.impl.ts

Implementação do `TenantProvisioner` para modelo pool. Diferentemente de silo, não cria banco por tenant; verifica schema global e registra configuração inicial.

- **Responsabilidade e limites:** Executar passos retomáveis e idempotentes, confirmar requisitos e readiness durável. O worker coordena lifecycle e controle de concorrência.
- **Exemplo concreto:** Inicializar configurações padrão de Aurora com chave `tenantId` única; reexecução não duplica registros.
- **O que evitar:** Marcar `ACTIVE` sem persistir prontidão, executar DDL com role runtime ou manter provisioning apenas em memória.

```ts tenant-provisioner.impl.ts
@Injectable()
export class PoolTenantProvisioner implements TenantProvisioner {
  constructor(private readonly setup: TenantSetupStore) {}
  async provision(id: TenantId) {
    await this.setup.assertGlobalSchemaReady();
    await this.setup.ensureTenantDefaults(id.value);
    await this.setup.markReady(id.value);
  }
  async isReady(id: TenantId) {
    return this.setup.isReady(id.value);
  }
}
// TenantSetupStore, worker e checkpoints são dependências sugeridas.
// Modelo dedicado exige provisioner diferente e gestão de credenciais.
```

#### platform/tenancy/presentation/

Fronteira de transporte para operações do Control Plane.

- **Responsabilidade e limites:** DTOs, validação, autenticação administrativa, controllers e tradução de respostas.
- **Exemplo concreto:** Admin Center cria e suspende tenants via API da plataforma.
- **O que evitar:** Expor repository ou infraestrutura diretamente ao cliente.

#### platform/tenancy/presentation/http/

Adapta operações administrativas ao HTTP; rotas globais devem usar políticas de plataforma específicas.

- **Responsabilidade e limites:** Endpoints de gestão de tenants, status HTTP, validação de DTOs, auditoria.
- **Exemplo concreto:** `POST /platform/tenants` inicia workflow e retorna 202 com status `PROVISIONING`.
- **O que evitar:** Aplicar guard de tenant ativo a criação de tenant inexistente ou permitir operações administrativas anônimas.

#### platform/tenancy/presentation/http/tenants.controller.ts

Controller do lifecycle. Recebe comandos validados e ator autenticado; não implementa provisionamento nem SQL.

- **Responsabilidade e limites:** Delegar casos de uso, aplicar autorização global/organizacional e responder com status apropriado.
- **Exemplo concreto:** Suspender tenant retorna 204 após persistência; criação assíncrona retorna 202.
- **O que evitar:** Aceitar reason, `organizationId` ou `tenantId` como prova de permissão.

```ts tenants.controller.ts
@Controller('platform/tenants')
@UseGuards(PlatformAuthGuard)
export class TenantsController {
  constructor(private readonly createTenant: CreateTenantUseCase,
              private readonly suspendTenant: SuspendTenantUseCase) {}
  @Post()
  @HttpCode(202)
  create(@Body() dto: CreateTenantDto, @Req() req: PlatformRequest) {
    return this.createTenant.execute(dto, req.user);
  }
  @Post(':id/suspend')
  @HttpCode(204)
  async suspend(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SuspendTenantDto,
                @Req() req: PlatformRequest) {
    await this.suspendTenant.execute(TenantId.of(id), dto.reason, req.user);
  }
}
// DTOs, decorators e auth são dependências ilustrativas;
// use cases verificam autorização específica e auditoria.
```

#### platform/tenancy/tenancy.module.ts

Módulo NestJS que monta providers, controllers, tokens e dependências do contexto de tenancy.

- **Responsabilidade e limites:** Registrar implementações, usar tokens para interfaces apagadas em runtime e exportar apenas capacidades públicas.
- **Exemplo concreto:** `OrdersModule` consome `TenantContextService` e política exportada, não a tabela tenants.
- **O que evitar:** Usar interface como token sem Symbol/string ou exportar todos os adapters indiscriminadamente.

```ts tenancy.module.ts
export const TENANT_REPOSITORY = Symbol('TENANT_REPOSITORY');

@Module({
  controllers: [TenantsController],
  providers: [
    TenantContextService,
    { provide: TENANT_REPOSITORY, useClass: TenantRepositoryImpl },
    { provide: TENANT_PROVISIONER, useClass: PoolTenantProvisioner },
    {
      provide: ResolveTenantUseCase,
      inject: [TENANT_REPOSITORY],
      useFactory: (repo: TenantRepository) => new ResolveTenantUseCase(repo),
    },
    // Demais factories, guards e dependências de infraestrutura.
  ],
  exports: [TenantContextService, ResolveTenantUseCase],
})
export class TenancyModule {}
```

## Demais módulos do Control Plane

Essas pastas existem como contextos de negócio da plataforma, sem arquivos internos definidos na árvore. Os exemplos abaixo ilustram suas responsabilidades e possíveis contratos, sem adicionar novas pastas.

#### platform/organizations/

Modela as empresas contratantes, dados cadastrais, contratos e seus vínculos com tenants.

- **Responsabilidade e limites:** Lifecycle da organização, responsáveis legais, relacionamento B2B e auditoria de alterações.
- **Exemplo concreto:** Aurora Ltda contrata duas operações independentes: Aurora Brasil e Aurora México.
- **O que evitar:** Usar `organizationId` como substituto automático de `tenantId` ou dar a todo membro acesso a todos os tenants.

#### platform/identity/

Representa identidades autenticáveis e autenticação, potencialmente globais. A identidade diz quem é o ator; não decide sozinha o que ele pode acessar.

- **Responsabilidade e limites:** Integração com IdP, credenciais, sessões, validação de issuer/audience/assinatura e revogação conforme política.
- **Exemplo concreto:** Uma conta de administrador participa de dois tenants, com permissões diferentes.
- **O que evitar:** Confiar em JWT decodificado sem verificação, misturar perfil de comprador com conta global ou armazenar tokens em logs.

#### platform/access-control/

Modela memberships, RBAC e políticas de autorização. RBAC associa papéis a permissões; ABAC/policies avaliam atributos e ownership.

- **Responsabilidade e limites:** Vínculo `identityId` + `tenantId`, papéis tenant-scoped, ações, recursos e decisões deny-by-default.
- **Exemplo concreto:** Usuário com `order:read` em Aurora não recebe a mesma permissão em Orion. Um tenant-admin não é administrador da plataforma.
- **O que evitar:** Guardar role global admin sem escopo ou verificar apenas se o usuário autenticou.

```ts membership.policy.ts
export type Membership = {
  identityId: string; tenantId: string;
  permissions: readonly string[];
  active: boolean;
};

export function can(m: Membership, tenantId: string, action: string) {
  return m.active && m.tenantId === tenantId &&
    m.permissions.includes(action);
}
// Ownership do recurso e contexto comercial podem exigir condições extras.
```

#### platform/saas-subscriptions/

Administra assinatura do SaaS, estados e períodos contratados. Diferente de cobrança financeira e pagamentos de consumidores.

- **Responsabilidade e limites:** Plano, trial, renovação, cancelamento, grace period e relação organização/tenant conforme contrato.
- **Exemplo concreto:** Aurora migra do Basic para Pro; o sistema recalcula entitlements efetivos na data prevista.
- **O que evitar:** Suspender operação imediatamente por qualquer atraso sem política de grace period ou confundir assinatura com pagamento.

#### platform/saas-billing/

Responsável pela cobrança B2B do SaaS: faturas, valores devidos, pagamentos da assinatura e reconciliação.

- **Responsabilidade e limites:** Idempotência de cobrança, cálculo contratual, integração PSP e registros financeiros administrativos.
- **Exemplo concreto:** Fatura mensal de R$ 500 da organização é distinta de um pedido de R$ 80 do comprador.
- **O que evitar:** Reutilizar o mesmo saldo ou ledger para faturamento SaaS e repasse a vendedores sem separar semântica.

#### platform/entitlements/

Define capacidades contratadas, quotas e feature flags. Entitlement é permissão comercial; feature flag também pode controlar rollout técnico; nenhum substitui RBAC.

- **Responsabilidade e limites:** Calcular capacidade efetiva por plano e overrides, aplicar quotas concorrentes seguras e auditoria.
- **Exemplo concreto:** Plano Basic permite 3 lojas; duas criações simultâneas não podem ultrapassar limite.
- **O que evitar:** Verificar somente no frontend, confundir quota com rate limit ou tratar flag como autorização.

```ts storefront-quota.ts
export type Entitlements = { maxStorefronts: number; advancedReports: boolean };

export function assertCanAddStorefront(current: number, ent: Entitlements) {
  if (current >= ent.maxStorefronts) throw new Error('Quota atingida');
}
// Para garantir concorrência: reserva/contador atômico na transação.
```

## Contexts — Data Plane

Cada bounded context possui linguagem, regras e responsabilidade de negócio próprias. A divisão é lógica e pode viver em um monólito modular. Toda operação tenant-scoped recebe contexto autorizado, e o isolamento não depende apenas do controller.

#### contexts/

Agrupa os contextos responsáveis pelo negócio dos tenants. Cada contexto possui seu próprio modelo e contratos públicos.

- **Responsabilidade e limites:** Processar comércio, clientes, lojas, catálogo, pedidos e fluxos financeiros dentro da fronteira do tenant.
- **Exemplo concreto:** Aurora e Orion usam o mesmo módulo orders, mas com registros separados e políticas distintas.
- **O que evitar:** Criar um único modelo global de Customer/Order/Payment compartilhado indiscriminadamente ou permitir joins cross-tenant sem política.

#### contexts/customers/

Gerencia perfis dos compradores dentro de um tenant. Uma identidade autenticável pode estar associada a vários perfis independentes.

- **Responsabilidade e limites:** Cadastro, preferências, endereços, consentimentos e lifecycle de perfil. Minimizar dados pessoais.
- **Exemplo concreto:** O mesmo email pode existir como comprador de Aurora e Orion, sem que as lojas compartilhem o histórico.
- **O que evitar:** Aplicar `unique(email)` global se a regra é por tenant; permitir consultar `customerId` de outro tenant ou registrar PII em eventos.

#### contexts/storefronts/

Gerencia lojas, marcas, canais, branding e configurações comerciais pertencentes a um tenant.

- **Responsabilidade e limites:** Identidade de storefront, tema, configurações de canal e vínculo ao registro de domínios verificados.
- **Exemplo concreto:** Aurora possui loja principal e outlet; ambas pertencem ao mesmo tenant, mas podem ter catálogo e políticas diferentes.
- **O que evitar:** Tratar `storefrontId` como `tenantId` ou permitir que domínio ainda não verificado seja usado para resolver tenant.

#### contexts/catalog/

Modela produtos, categorias, disponibilidade e preços conforme as regras comerciais do tenant.

- **Responsabilidade e limites:** Cadastro de produto, publicação, versões de preço e contratos de consulta para carrinho/pedido.
- **Exemplo concreto:** SKU CAM-001 existe em Aurora e Orion com preços distintos; unicidade pode ser tenant + SKU.
- **O que evitar:** Consultar catálogo apenas por SKU ou confiar no preço enviado pelo cliente.

#### contexts/carts/

Representa intenção de compra antes da confirmação. Carrinho pode mudar, expirar e ser reprecificado.

- **Responsabilidade e limites:** Adicionar/remover itens, vincular comprador ou sessão anônima, validar pertencimento e expiração.
- **Exemplo concreto:** Carrinho de Aurora não pode incluir produto de Orion. Ao fechar compra, validar preços e disponibilidade novamente.
- **O que evitar:** Tratar carrinho como pedido financeiro definitivo ou aceitar total enviado pelo browser.

#### contexts/orders/

Bounded context de pedidos. Preserva snapshot comercial, itens, valores e transições do pedido, independentemente de detalhes do PSP.

- **Responsabilidade e limites:** Criação, leitura, cancelamento e atualização por eventos de pagamento; dependências externas via contratos.
- **Exemplo concreto:** Pedido de R$ 120 em Aurora recebe id próprio, `tenantId` e snapshot de preços.
- **O que evitar:** Permitir que payments escreva diretamente em orders ou recalcular pedido histórico com preço atual do catálogo.

#### contexts/payments/

Gerencia pagamentos dos consumidores, tentativas, autorizações, captura, estornos e integração com PSP.

- **Responsabilidade e limites:** Associar pagamento a tenant/order, verificar webhooks, reconciliar valores e publicar fatos financeiros.
- **Exemplo concreto:** Webhook de captura do PSP é verificado e correlacionado por identificador de pagamento registrado; pedido recebe evento `PaymentCaptured`.
- **O que evitar:** Confiar em `tenantId` do webhook, marcar pedido pago com base em callback do navegador ou processar duplicatas como novas capturas.

#### contexts/wallets/

Gerencia saldos e movimentos financeiros. Saldo deve resultar de registros íntegros, não de mutações livres.

- **Responsabilidade e limites:** Ledger, reservas, débitos/créditos, idempotência, integridade concorrente e reconciliação.
- **Exemplo concreto:** Uma venda gera movimento credor para vendedor e contrapartida apropriada; lançamentos precisam preservar tenant, moeda e referência.
- **O que evitar:** Usar float para dinheiro, sobrescrever saldo sem histórico ou permitir saldo negativo sem regra explícita.

#### contexts/settlements/

Coordena repasses e liquidação de valores aos vendedores. Não equivale a pagamentos recebidos.

- **Responsabilidade e limites:** Calcular valor disponível, gerar lote de repasse, registrar status, conciliar PSP/banco e tratar falhas idempotentemente.
- **Exemplo concreto:** Uma captura de R$ 100 pode gerar saldo disponível após prazo e comissão, depois um repasse.
- **O que evitar:** Repassar antes da disponibilidade, duplicar transferência após timeout ou tratar pedido pago como repasse liquidado.

#### contexts/commissions/

Calcula taxas e comissões segundo regras comerciais, com versões e vigência.

- **Responsabilidade e limites:** Determinar taxa aplicável, base de cálculo, arredondamento e registrar snapshot para auditoria.
- **Exemplo concreto:** Pedido de 10.000 centavos com comissão de 500 basis points (5%) resulta em 500 centavos, conforme regra de arredondamento.
- **O que evitar:** Recalcular comissão histórica com plano atual ou misturar receita SaaS B2B com comissão de venda.

```ts commission.ts
export function commissionMinor(amount: bigint, bps: bigint) {
  if (amount < 0n || bps < 0n || bps > 10000n) {
    throw new Error('Base ou taxa inválida');
  }
  // Exemplo: arredondamento half-up para valores não negativos.
  return (amount * bps + 5000n) / 10000n;
}
commissionMinor(10000n, 500n); // 500 centavos
```

## Orders: Domain e Application

O módulo orders exemplifica como estruturar um bounded context completo no Data Plane. A entidade de pedido carrega `tenantId` como identidade de escopo; o caso de uso obtém `tenantId` do contexto autorizado, não do DTO externo. Os arquivos de exemplo abaixo são sugestões internas para as pastas vazias da árvore.

#### contexts/orders/domain/

Modela os invariantes de pedido e a linguagem de negócio, sem importar NestJS ou driver PostgreSQL.

- **Responsabilidade e limites:** Aggregates, entidades, VOs, eventos, contratos e políticas.
- **Exemplo concreto:** Pedido não pode ser confirmado sem itens e moeda compatível.
- **O que evitar:** Permitir que domínio consulte diretamente outro módulo ou use objetos HTTP.

#### contexts/orders/domain/aggregates/

Aggregate root coordena consistência de pedido e seus itens. Limites do aggregate determinam a unidade de alteração.

- **Responsabilidade e limites:** Order controla itens e status, registra fatos de domínio e impede transições inválidas.
- **Exemplo concreto:** `OrderDraft` torna-se `PENDING_PAYMENT` somente com itens válidos; pagamento confirmado muda status conforme política.
- **O que evitar:** Carregar catálogo inteiro ou wallet dentro do aggregate; alterar item por repository independente ignorando invariantes.

```ts order.aggregate.ts
export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'CANCELLED';
export type OrderLine = Readonly<{ productId: string; quantity: number; unitMinor: bigint }>;

export class Order {
  private status: OrderStatus = 'PENDING_PAYMENT';
  private constructor(
    readonly tenantId: string, readonly id: string,
    readonly customerId: string, readonly currency: string,
    readonly items: readonly OrderLine[],
  ) {}

  static place(tenantId: string, id: string, customerId: string,
               currency: string, lines: readonly OrderLine[]) {
    if (!lines.length || lines.some(x =>
      !Number.isSafeInteger(x.quantity) || x.quantity <= 0 || x.unitMinor < 0n)) {
      throw new Error('Itens inválidos');
    }
    return new Order(tenantId, id, customerId, currency,
      Object.freeze(lines.map(x => Object.freeze({ ...x }))));
  }

  get totalMinor() {
    return this.items.reduce((sum, x) => sum + BigInt(x.quantity) * x.unitMinor, 0n);
  }

  markPaid() {
    if (this.status !== 'PENDING_PAYMENT') throw new Error('Transição inválida');
    this.status = 'PAID';
  }
  get currentStatus() { return this.status; }
}
```

#### contexts/orders/domain/entities/

Entidades internas têm identidade dentro do aggregate, como `OrderItem`. Uma linha pode ter atributos e lifecycle próprios.

- **Responsabilidade e limites:** Representar componentes identificáveis e proteger mudanças pelo aggregate root.
- **Exemplo concreto:** Duas linhas de mesmo produto podem ser distintas por configuração e identificador.
- **O que evitar:** Persistir ou modificar `OrderItem` por fora do aggregate sem aplicar suas regras.

#### contexts/orders/domain/value-objects/

Modelam conceitos como `Money`, `Quantity`, `OrderId` e endereço de entrega como valores imutáveis.

- **Responsabilidade e limites:** Validação, igualdade e operações matemáticas coerentes.
- **Exemplo concreto:** R$ 10,00 é 1000 unidades menores em BRL; não se soma BRL a USD sem conversão explícita.
- **O que evitar:** Usar float, supor que toda moeda tem duas casas ou deixar valores negativos entrarem sem política.

```ts money.vo.ts
export class Money {
  constructor(readonly minor: bigint, readonly currency: string) {
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Moeda inválida');
  }
  add(other: Money) {
    if (this.currency !== other.currency) throw new Error('Moedas diferentes');
    return new Money(this.minor + other.minor, this.currency);
  }
}
// Validar códigos ISO suportados e escala conforme política do produto.
// Serializar bigint como string em JSON.
```

#### contexts/orders/domain/events/

Fatos internos como `OrderPlaced`, `OrderCancelled` ou `OrderPaid`. Não são payloads externos por definição.

- **Responsabilidade e limites:** Descrever alterações sem depender de broker, com `tenantId`, `aggregateId` e `eventId`.
- **Exemplo concreto:** `OrderPlaced` é produzido junto ao pedido e convertido em contrato de integração após commit.
- **O que evitar:** Enviar eventos antes do commit ou incluir dados pessoais/segredos desnecessários.

#### contexts/orders/domain/repositories/

Define contratos tenant-aware para persistir e recuperar aggregates.

- **Responsabilidade e limites:** Operações com escopo explícito de tenant e sem tipos do ORM.
- **Exemplo concreto:** `findById(tenantId, orderId)` impede API de repository ambígua; RLS protege contra consultas incorretas.
- **O que evitar:** `findById(orderId)` sem contexto obrigatório ou permitir que consumidor escolha tenant arbitrário.

```ts order.repository.ts
export interface OrderRepository {
  findById(tenantId: string, orderId: string): Promise<Order | null>;
  insert(order: Order): Promise<void>;
}
// Implementação deve verificar tenantId contra contexto autorizado
// e executar dentro de sessão/transação tenant-scoped.
```

#### contexts/orders/domain/services/

Políticas de negócio que não pertencem a uma única entidade, por exemplo elegibilidade de checkout.

- **Responsabilidade e limites:** Regras puras sobre fatos recebidos, sem acesso a SDKs ou banco.
- **Exemplo concreto:** Uma política avalia se combinação de moeda, itens e canal é permitida.
- **O que evitar:** Colocar I/O, checkout HTTP e SQL no domain service.

#### contexts/orders/application/

Orquestra operações do contexto por meio de comandos, queries e contratos externos.

- **Responsabilidade e limites:** Validação de políticas, transação, chamadas a portas e mapeamento de retorno.
- **Exemplo concreto:** `CreateOrder` consulta catálogo pelo contrato, monta aggregate e grava pedido + outbox.
- **O que evitar:** Confundir aplicação com domínio ou permitir bypass de tenancy por chamadas internas.

#### contexts/orders/application/commands/

Comandos representam intenção de modificar estado. CQRS é separação entre comandos e consultas; não exige Event Sourcing nem bancos separados.

- **Responsabilidade e limites:** DTOs de comando e handlers quando adotado CQRS; idempotência e autorização por operação.
- **Exemplo concreto:** `PlaceOrderCommand` contém `cartId` e `idempotencyKey`; tenant vem do contexto autorizado.
- **O que evitar:** Aceitar preço final ou `tenantId` do cliente como verdade.

```ts place-order.command.ts
export type PlaceOrderCommand = {
  cartId: string;
  idempotencyKey: string;
};
// O ator/tenant autorizado é fornecido separadamente.
```

#### contexts/orders/application/queries/

Consultas retornam representações de leitura, sem alterar estado de negócio.

- **Responsabilidade e limites:** Handlers/read models, paginação, filtros e escopo tenant-aware.
- **Exemplo concreto:** `ListOrdersQuery` filtra pedidos de Aurora com ordenação estável e cursor.
- **O que evitar:** Usar query para alterar pedido ou criar read model cross-tenant acessível a tenant-admin.

#### contexts/orders/application/use-cases/

Executa operações de aplicação. Se commands/queries já contêm handlers, definir se eles delegam aos use cases ou são os próprios use cases; evitar duas camadas redundantes.

- **Responsabilidade e limites:** Coordenar políticas, autorização, dependências e unidade de trabalho.
- **Exemplo concreto:** `PlaceOrderUseCase` obtém carrinho e preços confiáveis, cria pedido e registra outbox na mesma transação.
- **O que evitar:** Fazer chamada de PSP dentro da transação do pedido ou publicar antes do commit.

```ts place-order.use-case.ts
export class PlaceOrderUseCase {
  constructor(private readonly context: TenantContextService,
              private readonly policy: CheckoutPolicy,
              private readonly checkoutQuote: CheckoutQuotePort,
              private readonly uow: OrderUnitOfWork) {}

  async execute(cmd: PlaceOrderCommand) {
    const scope = this.context.require();
    await this.policy.assertCanCheckout(scope, cmd.cartId);
    // Snapshot de preço confiável obtido por contrato do catálogo/carrinho.
    const snapshot = await this.checkoutQuote.get(scope.tenantId, cmd.cartId);
    return this.uow.run(scope.tenantId, async (tx) => {
      const previous = await tx.idempotency.find(scope.actorId, cmd.idempotencyKey);
      if (previous) return previous; // validar também fingerprint do comando
      const order = Order.place(scope.tenantId, randomUUID(),
        snapshot.customerId, snapshot.currency, snapshot.lines);
      await tx.orders.insert(order);
      await tx.outbox.append(toOrderPlacedV1(order));
      const result = toOrderResponse(order);
      await tx.idempotency.store(scope.actorId, cmd.idempotencyKey, result);
      return result;
    });
  }
}
// Contratos ilustrativos; chave única e reserva idempotente atômica
// são necessárias contra requisições concorrentes, além de validade da cotação.
```

#### contexts/orders/application/ports/

Contratos de entrada/saída usados por orders para consultar outras capacidades e persistir estado.

- **Responsabilidade e limites:** Interfaces como `CatalogQuotePort`, `OrderRepository`, `UnitOfWork` e `EventPublisher` quando relevantes.
- **Exemplo concreto:** Order consulta preço pelo contrato de catálogo, sem importar tabelas internas.
- **O que evitar:** Copiar SDK externo para porta ou transformar acesso cross-context em SQL direto.

#### contexts/orders/application/dto/

Define entradas e resultados independentes do transporte, com campos públicos e formatos estáveis.

- **Responsabilidade e limites:** Projeção de resposta, comandos e representações de consulta.
- **Exemplo concreto:** `totalMinor` é string no JSON, evitando perda de precisão com bigint.
- **O que evitar:** Retornar aggregate completo, dados internos do PSP ou valores monetários em float.

```ts order.response.ts
export type OrderResponse = {
  id: string; status: string;
  totalMinor: string; currency: string;
};
export function toOrderResponse(order: Order): OrderResponse {
  return { id: order.id, status: order.currentStatus,
    totalMinor: order.totalMinor.toString(), currency: order.currency };
}
```

## Orders: Infrastructure, Presentation e Contracts

Implementações técnicas permanecem fora do domínio. A apresentação tem interfaces distintas para compradores e administradores; contratos de integração são versionados independentemente da persistência.

#### contexts/orders/infrastructure/

Implementações específicas de orders: persistência, mensageria e integrações.

- **Responsabilidade e limites:** Adaptar contratos do contexto para I/O concreto e traduzir falhas.
- **Exemplo concreto:** `OrderRepository` PostgreSQL usa sessão tenant-scoped; consumer recebe eventos de payments.
- **O que evitar:** Repetir regras de negócio em adapter ou consultar outro tenant usando credenciais globais.

#### contexts/orders/infrastructure/persistence/

Agrupa implementações de armazenamento do contexto. Diferencia contratos do domínio da tecnologia.

- **Responsabilidade e limites:** Mapeamento, queries parametrizadas, transações e integridade referencial.
- **Exemplo concreto:** Persistir order e itens dentro da mesma transação.
- **O que evitar:** Compartilhar tabelas sem ownership de contexto ou usar ORM como modelo de domínio.

#### contexts/orders/infrastructure/persistence/postgres/

Implementação PostgreSQL. No modelo pool, todas as tabelas tenant-scoped carregam `tenant_id`, chaves compostas e RLS.

- **Responsabilidade e limites:** DDL, índices, repository e mappers. FK composta evita referenciar entidade de outro tenant.
- **Exemplo concreto:** Pedido de Aurora não pode apontar para customer de Orion mesmo que UUID exista.
- **O que evitar:** Usar RLS como única autorização, role `BYPASSRLS`, PK/FK sem tenant quando isolamento exige integridade composta.

```sql create-orders.sql
CREATE TABLE orders (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL,
  customer_id uuid NOT NULL,
  status text NOT NULL,
  currency char(3) NOT NULL,
  total_minor bigint NOT NULL CHECK (total_minor >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, customer_id)
    REFERENCES customers (tenant_id, id)
);
CREATE INDEX orders_tenant_created_idx
  ON orders (tenant_id, created_at DESC, id DESC);
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;
CREATE POLICY orders_tenant_policy ON orders
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
-- customers deve possuir chave única (tenant_id, id).
-- Runtime: role não proprietária, sem SUPERUSER/BYPASSRLS.
-- Aplicar política correspondente a TODAS as tabelas tenant-scoped.
```

#### contexts/orders/infrastructure/messaging/

Integra orders com outros contextos por mensagens e eventos.

- **Responsabilidade e limites:** Publicar via outbox, consumir contratos versionados, correlacionar tenant e operação.
- **Exemplo concreto:** `PaymentCaptured` pode atualizar estado do pedido sem payments acessar tabela orders.
- **O que evitar:** Publicar mensagens sem `tenantId` ou usar evento eventual para operações que exigem resposta síncrona imediata.

#### contexts/orders/infrastructure/messaging/consumers/

Adapters de entrada para fatos externos. Reconstroem contexto a partir de envelope autenticado/autorizado e delegam ao caso de uso.

- **Responsabilidade e limites:** Validar esquema, emissor, tenant e correlação com recurso; Inbox, idempotência, ACK pós-commit e política de retry/DLQ.
- **Exemplo concreto:** `PaymentCaptured` de Aurora só pode alterar pedido Aurora correspondente ao `paymentId` registrado.
- **O que evitar:** Confiar em envelope arbitrário, executar handler em contexto anterior ou ACK antes de persistir.

```ts payment-captured.consumer.ts
export async function consumePaymentCaptured(event: PaymentCapturedV1) {
  await verifyTrustedEnvelopeAndTenant(event);
  return tenantContext.run({
    tenantId: event.tenantId, actorId: 'service:payments',
    requestId: event.eventId,
  }, async () => {
    await uow.run(event.tenantId, async (tx) => {
      if (!await tx.inbox.tryInsert('orders.payment-captured', event.eventId)) return;
      await markOrderPaid.executeInTransaction(tx, event);
    });
    // Broker ACK somente após sucesso da transação.
  });
}
// Validação de origem, correlação de valor/moeda e lifecycle são obrigatórias.
// Reconciliar capturas pendentes mesmo quando tenant estiver suspenso.
```

#### contexts/orders/infrastructure/integrations/

Adapters de comunicação com outros contextos ou serviços externos. Podem ser chamadas locais por interfaces, RPC ou HTTP.

- **Responsabilidade e limites:** Traduzir dados e erros, configurar timeout e idempotência; aplicar autenticação serviço-a-serviço e tenant autorizado.
- **Exemplo concreto:** Consultar cotação do catálogo ou iniciar pagamento por contrato público.
- **O que evitar:** Enviar credenciais de tenant sem necessidade, importar repository de payments ou retry indiscriminado.

#### contexts/orders/presentation/

Adapta o domínio de pedidos a interfaces de entrada.

- **Responsabilidade e limites:** Controllers, validação, autenticação, políticas, DTOs de transporte e tradução de resultado.
- **Exemplo concreto:** Checkout do comprador e backoffice do lojista oferecem capacidades diferentes.
- **O que evitar:** Duplicar lógica de criação de pedido em cada controller.

#### contexts/orders/presentation/http/

Fronteira REST, subdividida por perfil de acesso.

- **Responsabilidade e limites:** Rotas, validação e políticas adequadas à audiência.
- **Exemplo concreto:** Storefront e tenant-admin usam o mesmo núcleo com operações e permissões distintas.
- **O que evitar:** Dar acesso administrativo ao comprador só porque ambos pertencem ao mesmo tenant.

#### contexts/orders/presentation/http/storefront/

Endpoints para compradores e sessões de compra. Tenant pode ser resolvido por domínio, mas leitura de pedido exige ownership/autorização.

- **Responsabilidade e limites:** Checkout, consulta dos próprios pedidos e cancelamento quando permitido.
- **Exemplo concreto:** Comprador Ana de Aurora acessa somente seus pedidos, não todos os pedidos Aurora.
- **O que evitar:** Tratar hostname como autenticação ou permitir IDOR dentro do próprio tenant.

```ts storefront-orders.controller.ts
@Controller('storefront/orders')
@UseGuards(CustomerAuthGuard, CustomerTenantGuard)
@UseInterceptors(TenantContextInterceptor)
export class StorefrontOrdersController {
  constructor(private readonly placeOrder: PlaceOrderUseCase) {}
  @Post()
  place(@Body() dto: PlaceOrderDto) {
    return this.placeOrder.execute(dto);
  }
}
// Guards e política de ownership devem estar montados.
```

#### contexts/orders/presentation/http/tenant-admin/

Endpoints administrativos para membros autorizados do tenant. Não são rotas globais do Control Plane.

- **Responsabilidade e limites:** Consulta de pedidos do tenant, operações permitidas, filtros, auditoria e exportações.
- **Exemplo concreto:** Gerente com `orders:read` consulta pedidos Aurora; gerente sem `orders:refund` não pode iniciar estorno.
- **O que evitar:** Assumir que papel admin permite todas as ações ou remover filtro de tenant em exportações.

```ts tenant-orders.controller.ts
@Controller('tenant-admin/orders')
@UseGuards(AuthGuard, TenantAccessGuard, PermissionGuard)
@UseInterceptors(TenantContextInterceptor)
export class TenantOrdersController {
  constructor(private readonly listOrders: ListOrdersQueryHandler) {}
  @Get()
  @RequirePermission('orders:read')
  list(@Query() query: ListOrdersDto) {
    return this.listOrders.execute(query);
  }
}
// PermissionGuard e decorator são extensões ilustrativas.
```

#### contexts/orders/contracts/

Contratos públicos do contexto para integração. Não expõem entidades ou schemas internos.

- **Responsabilidade e limites:** DTOs e eventos versionados usados por consumidores externos.
- **Exemplo concreto:** Payments depende de `OrderPlacedV1`, não da classe Order.
- **O que evitar:** Compartilhar modelos internos como API pública e quebrar consumidores sem versão.

#### contexts/orders/contracts/events/

Agrupa contratos de Integration Events, distintos dos Domain Events internos.

- **Responsabilidade e limites:** Schema de mensagem, tipo, versão, `tenantId`, `eventId`, timestamps e payload mínimo.
- **Exemplo concreto:** `OrderPlaced` pode ser convertido em `orders.placed.v1` com dados mínimos necessários.
- **O que evitar:** Publicar PII, usar data do broker como única identidade do evento ou alterar significado sem versionar.

#### contexts/orders/contracts/events/v1/

Versão inicial de contratos externos. Evoluir de modo compatível ou criar v2 e período de transição.

- **Responsabilidade e limites:** Especificar tipos, validação runtime e semântica de entrega. `eventId` é estável em retries.
- **Exemplo concreto:** Consumidores podem aceitar campos adicionais opcionais sem quebrar; mudança de unidade monetária exige contrato novo.
- **O que evitar:** Mudar valor de centavos para reais mantendo v1 ou assumir TypeScript valida JSON.

```ts order-placed.v1.ts
export type OrderPlacedV1 = {
  type: 'orders.placed.v1';
  eventId: string;
  tenantId: string;
  occurredAt: string;
  aggregateId: string;
  data: { totalMinor: string; currency: string };
};
// Definir schema runtime para produtores/consumidores.
// Não publicar detalhes de cartão, senha ou endereço sem necessidade.
```

#### contexts/orders/orders.module.ts

Composition root NestJS do contexto orders. Conecta controllers, casos de uso, repositories e dependências autorizadas.

- **Responsabilidade e limites:** Registrar providers por tokens, importar módulos públicos e exportar somente contratos necessários.
- **Exemplo concreto:** `OrdersModule` importa `TenancyModule` e um módulo que fornece `UnitOfWork`, sem expor pool global aos controllers.
- **O que evitar:** Instanciar repository diretamente nos controllers ou importar módulos inteiros para acessar tabela interna.

```ts orders.module.ts
@Module({
  imports: [TenancyModule, SharedDatabaseModule],
  controllers: [StorefrontOrdersController, TenantOrdersController],
  providers: [
    { provide: ORDER_REPOSITORY, useClass: PostgresOrderRepository },
    // Factories com tokens para ports, use cases e queries.
  ],
  exports: [], // expor contrato público apenas quando necessário
})
export class OrdersModule {}
```

## Shared Kernel — fundamentos reutilizáveis

Um Shared Kernel, no sentido de DDD, é um subconjunto pequeno de modelos e contratos compartilhados, com evolução coordenada. Nesta árvore ele contém principalmente abstrações técnicas de domínio; não é um lugar para fundir todos os modelos de negócio.

#### shared/

Agrupa componentes realmente transversais: abstrações de domínio, recursos de infraestrutura e mecanismos de apresentação.

- **Responsabilidade e limites:** Reutilizar contratos estáveis sem eliminar fronteiras de contextos.
- **Exemplo concreto:** `TenantSession` e Outbox podem ser utilizados por orders e payments sem compartilhar suas entidades.
- **O que evitar:** Usar shared como depósito de serviços específicos ou criar dependências circulares.

#### shared/kernel/

Define primitivas de modelagem comuns e contratos mínimos. O kernel deve ser pequeno e cuidadosamente governado.

- **Responsabilidade e limites:** Classes-base e tipos de retorno independentes de frameworks.
- **Exemplo concreto:** Orders e Tenancy podem usar a mesma abstração de Entity, mas seus modelos permanecem próprios.
- **O que evitar:** Compartilhar Customer, Payment e Order como modelos universais.

#### shared/kernel/domain/

Primitivas de domínio reutilizáveis, sem acesso a I/O ou decorators de frameworks.

- **Responsabilidade e limites:** Identidade, igualdade, imutabilidade e eventos de domínio.
- **Exemplo concreto:** `AggregateRoot` acumula eventos até persistência; não publica no broker.
- **O que evitar:** Incluir ORM, conexão ou dados de request nessa camada.

#### shared/kernel/domain/aggregate-root.ts

Classe-base que combina identidade de entidade e registro de fatos de domínio. Não é um serviço de mensageria.

- **Responsabilidade e limites:** Registrar eventos em memória, oferecer leitura e limpeza após persistência bem-sucedida. O exemplo é uma alternativa para agregados que precisem acumular vários eventos.
- **Exemplo concreto:** Order registra `OrderPlaced` e `PaymentCaptured` conforme transições; Unit of Work converte eventos em Outbox antes do commit.
- **O que evitar:** Drenar eventos antes de saber se a transação foi confirmada, emitir integração no construtor ou expor array mutável.

```ts aggregate-root.ts
export abstract class AggregateRoot extends Entity {
  private readonly pending: DomainEvent[] = [];
  protected record(event: DomainEvent) { this.pending.push(event); }
  getEvents(): readonly DomainEvent[] { return [...this.pending]; }
  clearEventsAfterCommit(): void { this.pending.length = 0; }
}
// A classe deve ser usada apenas quando simplificar o aggregate.
// Limpeza só após confirmação da gravação dos eventos.
```

#### shared/kernel/domain/entity.ts

Classe-base opcional para objetos identificados. Igualdade de identidade deve considerar tipo e escopo, não atributos mutáveis.

- **Responsabilidade e limites:** Fornecer ID e comparação de entidade; para entidades tenant-scoped, incluir tenant na chave de identidade.
- **Exemplo concreto:** Order com id X no tenant A não é o mesmo que id X no tenant B quando a identidade é composta.
- **O que evitar:** Comparar entidades de tipos diferentes pelo mesmo ID, ou esquecer tenant na comparação.

```ts entity.ts
export abstract class Entity {
  protected constructor(readonly id: string,
    readonly scopeKey: string = 'platform') {}
  equals(other: Entity): boolean {
    return this.constructor === other.constructor &&
      this.id === other.id && this.scopeKey === other.scopeKey;
  }
}
// Para entidades tenant-scoped, scopeKey deve ser o tenantId validado.
```

#### shared/kernel/domain/value-object.ts

Classe-base opcional para igualdade por valor e representação imutável. Nem todo VO exige herança.

- **Responsabilidade e limites:** Definir igualdade coerente; componentes internos devem ser imutáveis e validados pelo subtipo.
- **Exemplo concreto:** Money compara moeda e unidades menores; `TenantId` compara UUID canônico.
- **O que evitar:** Usar `JSON.stringify` como igualdade universal, congelar só o objeto superficial e permitir mutação de arrays internos.

```ts value-object.ts
export abstract class ValueObject<T> {
  protected constructor(protected readonly props: Readonly<T>) {}
  abstract equals(other: this): boolean;
}
// Cada VO define comparação semântica; Readonly não congela runtime.
```

#### shared/kernel/domain/domain-event.ts

Contrato comum de fatos internos. Não contém exchange, routing key nem mecanismo de ACK.

- **Responsabilidade e limites:** Identidade, instante, aggregate e tenant quando a operação é tenant-scoped.
- **Exemplo concreto:** Evento de suspensão carrega `tenantId`; evento global da plataforma pode não carregar `tenantId` e precisa política específica.
- **O que evitar:** Tratar todo evento global como evento de um tenant fictício ou assumir que tipo TypeScript valida mensagem externa.

```ts domain-event.ts
export interface DomainEvent {
  readonly eventId: string;
  readonly type: string;
  readonly occurredAt: string;
  readonly aggregateId: string;
  readonly tenantId?: string;
}
// Eventos de domínio exemplificados anteriormente podem adaptar
// este contrato; não é obrigatório herdar uma classe-base.
```

#### shared/kernel/application/

Primitivas de coordenação usadas por múltiplos contextos sem conhecimento de frameworks.

- **Responsabilidade e limites:** Tipos de resultado, contratos básicos e abstrações realmente compartilhadas.
- **Exemplo concreto:** Representar falha esperada sem lançar exceção genérica em todos os casos.
- **O que evitar:** Criar uma abstração de aplicação que acessa NestJS ou PostgreSQL diretamente.

#### shared/kernel/application/result.ts

Discriminated union que representa sucesso ou falha esperada. Complementa ou substitui exceções conforme convenção do contexto.

- **Responsabilidade e limites:** Retornar código semântico e resultado tipado; erros técnicos inesperados podem continuar como exceções.
- **Exemplo concreto:** Quota excedida retorna resultado de falha; o adapter traduz para status HTTP conforme contrato.
- **O que evitar:** Misturar Result e exceções arbitrariamente ou retornar sempre HTTP 200 para falhas.

```ts result.ts
export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> =>
  ({ ok: true, value });
export const fail = <E>(error: E): Result<never, E> =>
  ({ ok: false, error });

// O chamador diferencia branches por result.ok.
```

## Shared Infrastructure: banco e isolamento

O isolamento precisa ser aplicado nos mecanismos que realmente acessam os dados. Um `TenantContext` correto não basta se um repository usa uma conexão sem escopo. Para PostgreSQL pool, a sessão é configurada dentro da transação e o mesmo client é utilizado em toda operação.

#### shared/infrastructure/

Infraestrutura técnica compartilhada por contextos: banco, mensagens, cache, storage, segurança e observabilidade.

- **Responsabilidade e limites:** Fornecer mecanismos reutilizáveis e bem delimitados; sem regras de negócio de orders ou tenancy.
- **Exemplo concreto:** `TransactionManager` é usado por orders e payments com suas próprias unidades de trabalho.
- **O que evitar:** Fornecer um pool bruto a qualquer controller ou tratar infraestrutura como domínio compartilhado.

#### shared/infrastructure/database/

Agrupa recursos de acesso a dados: gerenciamento de conexões, transações, migrações e escopo tenant-aware.

- **Responsabilidade e limites:** Separar conexão de Control Plane e Data Plane; fornecer acesso tenant-scoped por padrão.
- **Exemplo concreto:** Control Plane consulta registro de tenants; Data Plane opera sob RLS e role runtime.
- **O que evitar:** Permitir fallback automático para conexão administrativa quando o contexto estiver ausente.

#### shared/infrastructure/database/connection-pool/

Reutiliza conexões físicas, controla concorrência e limita recursos. No pool compartilhado, um conjunto de conexões atende múltiplos tenants.

- **Responsabilidade e limites:** Criar pools com limites, timeouts, health checks e encerramento. Em silo, pool registry precisa limite global e eviction controlada.
- **Exemplo concreto:** 10 réplicas com `maxPool` 20 podem demandar até 200 conexões de aplicação para o mesmo banco, além das administrativas e outras dependências.
- **O que evitar:** Criar pool a cada request, abrir um pool sem limite por tenant ou considerar pool uma barreira de isolamento.

```ts data-pool.ts
import { Pool } from 'pg';

const { dataUrl, maxPool } = databaseConfig().database;
export const dataPool = new Pool({
  connectionString: dataUrl,
  max: maxPool,
  connectionTimeoutMillis: 3000,
  idleTimeoutMillis: 30000,
});
// Sem este ouvinte, a queda de uma conexão ociosa derruba o processo.
dataPool.on('error', (err) => console.error('Conexão ociosa perdida', err.message));
// Role runtime sem BYPASSRLS. Fechar com pool.end() no shutdown.
```

#### shared/infrastructure/database/unit-of-work/

Unit of Work agrupa alterações que devem ser confirmadas juntas. No exemplo, pedido, itens, idempotência e outbox compartilham uma transação.

- **Responsabilidade e limites:** Criar repositories vinculados ao mesmo client e escopo, coordenar commit/rollback. Não é uma transação entre bancos/broker.
- **Exemplo concreto:** Se inserir outbox falhar, o pedido também sofre rollback.
- **O que evitar:** Abrir transações independentes por repository ou executar publicação externa dentro da unidade de trabalho.

```ts order.unit-of-work.ts
export class OrderUnitOfWork {
  constructor(private readonly transactions: TransactionManager) {}
  run<T>(tenantId: string, work: (tx: OrderTx) => Promise<T>) {
    return this.transactions.run(tenantId, (client) =>
      work(makeOrderTx(client, tenantId)));
  }
}
// makeOrderTx cria adapters que compartilham o mesmo client.
// Não usar pool.query dentro deles: perderia o vínculo transacional.
```

#### shared/infrastructure/database/tenant-session/

Define o escopo de banco de dados de uma execução. No modelo RLS, define variável PostgreSQL local à transação; em schema-per-tenant, define namespace autorizado.

- **Responsabilidade e limites:** Validar escopo com contexto e configurar sessão dentro da transação, em client reservado.
- **Exemplo concreto:** A consulta de Aurora e a de Orion podem reutilizar a mesma conexão em momentos diferentes sem conservar configuração anterior.
- **O que evitar:** SET de sessão fora da transação sem reset, interpolar nome de schema de header ou executar query em client diferente.

```ts bind-tenant.ts
export async function bindTenant(client: PoolClient, tenantId: string) {
  const id = TenantId.of(tenantId).value;
  await client.query("SELECT set_config('app.tenant_id', $1, true)", [id]);
}
// true => configuração local à transação; chamar após BEGIN.
// A origem de tenantId deve ser o contexto autorizado.
```

#### shared/infrastructure/database/migrations/

Controla evolução versionada dos schemas e constraints. Estratégia de tenancy muda a operação de rollout.

- **Responsabilidade e limites:** Pool: migração global; schema/silo: catálogo de versões por tenant, lotes, retries e visibilidade. Usar role de migração separada.
- **Exemplo concreto:** Adicionar coluna de forma compatível, migrar em lotes e só depois tornar obrigatória quando necessário.
- **O que evitar:** Executar migrations automaticamente a cada request, bloquear todos os tenants ou deixar versões desconhecidas.

1. Expandir schema de forma compatível.
2. Deploy com leitura/escrita compatíveis.
3. Backfill em lotes por tenant.
4. Verificar dados e versões.
5. Contrair schema após retirada do código antigo.

#### shared/infrastructure/database/transaction-manager/

Gerencia ciclo BEGIN/COMMIT/ROLLBACK e devolução segura do client. Diferentemente de Unit of Work, é mecanismo de transação, não conjunto de operações de negócio.

- **Responsabilidade e limites:** Reservar conexão, conferir contexto autorizado, configurar tenant, garantir cleanup e preservar falhas. Tratar erro de rollback descartando conexão.
- **Exemplo concreto:** A configuração local de tenant desaparece ao terminar transação; request seguinte precisa estabelecer o próprio escopo.
- **O que evitar:** Usar `pool.query` para BEGIN e outras queries, executar callbacks após release ou continuar operação sem tenant.

```ts transaction-manager.ts
export class TransactionManager {
  constructor(private readonly pool: Pool,
              private readonly context: TenantContextService) {}

  async run<T>(tenantId: string,
      work: (client: PoolClient) => Promise<T>): Promise<T> {
    if (this.context.require().tenantId !== tenantId) {
      throw new Error('Escopo incompatível');
    }
    const client = await this.pool.connect();
    let discard = false;
    try {
      await client.query('BEGIN');
      await bindTenant(client, tenantId);
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      try { await client.query('ROLLBACK'); }
      catch { discard = true; }
      throw err;
    } finally {
      client.release(discard);
    }
  }
}
// Falha de conexão durante COMMIT pode tornar resultado ambíguo.
// Usar idempotência/reconciliação, não repetir automaticamente qualquer erro.
```

## Shared Infrastructure: mensageria e integrações

Multi-Tenancy precisa atravessar fronteiras assíncronas. ALS não atravessa processos. Cada evento externo precisa carregar `tenantId` verificado pelo produtor, e o consumidor precisa validar origem, escopo e política antes de abrir sua própria transação.

#### shared/infrastructure/messaging/

Mecanismos reutilizáveis para publicar e consumir eventos com confiabilidade.

- **Responsabilidade e limites:** Event Bus, Outbox, Inbox, retentativas, DLQ e propagação de contexto.
- **Exemplo concreto:** Orders publica fato; Payments consome sob escopo do tenant, sem importar entidades de orders.
- **O que evitar:** Usar fila compartilhada sem validação do tenant ou prometer entrega exatamente uma vez.

#### shared/infrastructure/messaging/event-bus/

Abstrai comunicação por eventos. Pode ser in-process ou broker-backed conforme implementação; a semântica precisa ser explícita.

- **Responsabilidade e limites:** Publicar contratos versionados e configurar roteamento, confirmação e tratamento de falhas.
- **Exemplo concreto:** RabbitMQ exchange recebe `orders.placed.v1`; consumidores independentes recebem por binding apropriado.
- **O que evitar:** Confundir evento local com integração durável ou usar event bus como RPC síncrono genérico.

```ts event-bus.ts
export type IntegrationEnvelope = {
  eventId: string; tenantId: string; type: string;
  occurredAt: string; data: unknown;
};
export interface EventBus {
  publish(event: IntegrationEnvelope): Promise<void>;
}
// Definir semântica de confirmação; não significa que consumidor concluiu.
```

#### shared/infrastructure/messaging/outbox/

Transactional Outbox resolve o dual write entre persistência de estado e publicação externa. O evento é gravado junto ao estado, depois publicado por worker.

- **Responsabilidade e limites:** Registrar evento durável na mesma transação, claim seguro, confirmação e atualização de status. Worker privilegiado requer role específica e escopo mínimo; alternativa: processamento tenant por tenant.
- **Exemplo concreto:** Pedido e outbox são confirmados juntos; broker indisponível não perde o fato. Crash após publicação e antes de marcação pode gerar duplicata.
- **O que evitar:** Publicar antes do commit, gravar outbox em outro banco fora da transação ou marcar enviado antes da confirmação.

```sql create-outbox.sql
CREATE TABLE outbox (
  tenant_id uuid NOT NULL,
  event_id uuid NOT NULL,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  PRIMARY KEY (tenant_id, event_id)
);
-- Aplicar RLS e política específica ao produtor.
-- Worker deve usar acesso restrito a outbox, sem bypass geral
-- das tabelas de negócio; claim/lease, retry e índices omitidos.
```

#### shared/infrastructure/messaging/inbox/

Inbox registra mensagens processadas e evita repetir efeitos de negócio quando a entrega é at-least-once.

- **Responsabilidade e limites:** Deduplicação por tenant + consumidor + `eventId`; gravação e efeito na mesma transação quando possível. ACK após commit.
- **Exemplo concreto:** `PaymentCaptured` chega duas vezes; a segunda execução encontra chave existente e não atualiza pedido novamente.
- **O que evitar:** Consultar existência e inserir sem unicidade atômica ou registrar Inbox em transação diferente do efeito.

```sql create-inbox.sql
CREATE TABLE inbox (
  tenant_id uuid NOT NULL,
  consumer text NOT NULL,
  event_id uuid NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, consumer, event_id)
);
-- INSERT ... ON CONFLICT DO NOTHING RETURNING event_id;
-- se nenhuma linha retornar, a mensagem já foi processada.
-- Mesmo client e transação do efeito de negócio.
```

#### shared/infrastructure/messaging/retry/

Reexecuta falhas transitórias com limites e espaçamento. Não transforma toda falha em retentativa.

- **Responsabilidade e limites:** Classificar erro recuperável/permanente, aplicar exponential backoff com jitter, limite de tentativas e deadlines.
- **Exemplo concreto:** Timeout transitório do PSP pode exigir reconciliação antes de repetir uma cobrança; payload inválido não deve repetir indefinidamente.
- **O que evitar:** Retry infinito, tempestade de chamadas simultâneas ou repetir operação não idempotente sem saber seu resultado.

```ts delay.ts
export function delayMs(attempt: number, base = 500, cap = 30000) {
  const bound = Math.min(cap, base * 2 ** Math.min(attempt, 16));
  return Math.floor(Math.random() * bound); // full jitter
}
// Aplicar limite de tentativas e classificação de erro.
```

#### shared/infrastructure/messaging/dead-letter/

DLQ armazena mensagens que não podem ser processadas conforme política. É recurso operacional, não substituto de correção.

- **Responsabilidade e limites:** Preservar `eventId`, `tenantId`, motivo sanitizado, tentativas e correlação; monitorar e permitir replay autorizado.
- **Exemplo concreto:** Evento inválido após validação é encaminhado para quarentena; após correção, operador reprocessa com o mesmo `eventId`.
- **O que evitar:** Replay indiscriminado, DLQ sem alertas ou expor payload de um tenant a outro.

#### shared/infrastructure/cache/

Cache reduz latência e carga; não pode quebrar fronteiras de isolamento. Chaves e políticas de invalidação incluem tenant e, quando necessário, ator/permissão.

- **Responsabilidade e limites:** Namespace, TTL, versionamento, proteção contra stampede e invalidação de status. Cache não é fonte final para revogações sensíveis.
- **Exemplo concreto:** Produto SKU X de Aurora e Orion possuem chaves distintas; mudança de status tenant invalida resolução conforme política.
- **O que evitar:** Chave `product:SKU` sem tenant, cache de resposta autenticada compartilhado ou TTL infinito para membership.

```ts catalog-key.ts
export function catalogKey(tenantId: string, productId: string) {
  return ['catalog', 'v1', TenantId.of(tenantId).value,
    encodeURIComponent(productId)].join(':');
}
// Respostas com autorização personalizada exigem escopo adicional
// ou não devem ser cacheadas de forma compartilhada.
```

#### shared/infrastructure/storage/

Armazenamento de objetos e arquivos, com namespace e políticas de acesso tenant-aware.

- **Responsabilidade e limites:** Gerar chave a partir de tenant autorizado, validar ownership, emitir URLs temporárias restritas e aplicar limites de tamanho/tipo.
- **Exemplo concreto:** Aurora faz upload em `tenants/{tenantId}/invoices/{id}`; download só após autorização.
- **O que evitar:** Usar nome de arquivo fornecido pelo cliente como path completo, bucket público ou URL pré-assinada para chave arbitrária.

```ts object-key.ts
export function objectKey(tenantId: string, objectId: string) {
  const tenant = TenantId.of(tenantId).value;
  const id = TenantId.of(objectId).value; // UUID ilustrativo
  return 'tenants/' + tenant + '/objects/' + id;
}
// IAM/bucket policies e aplicação precisam garantir autorização;
// prefixo por si só não impede acesso.
```

#### shared/infrastructure/observability/

Permite diagnosticar falhas de disponibilidade, desempenho e isolamento por tenant sem expor dados indevidos.

- **Responsabilidade e limites:** Logs estruturados, traces e métricas com cardinalidade controlada, auditoria segregada e alertas.
- **Exemplo concreto:** Trace de checkout correlaciona `requestId`, `tenantId` e `eventId`, com acesso aos logs restrito.
- **O que evitar:** Incluir PII, tokens e credenciais em logs, ou label `tenantId` em toda série de métricas sem avaliar volume.

#### shared/infrastructure/security/

Mecanismos técnicos de proteção: verificação de tokens, segredo, hashing, encryption e segurança de integrações. As políticas de negócio permanecem em access-control.

- **Responsabilidade e limites:** Fornecer verificação criptográfica, gestão de chaves, validação de assinatura e proteção de credenciais.
- **Exemplo concreto:** Webhook é validado com assinatura e replay window antes de correlacionar `paymentId`; token verifica issuer e audience.
- **O que evitar:** Usar JWT decode como autenticação, chaves compartilhadas indiscriminadamente, ou confiar que um prefixo de cache protege autorização.

## Shared Presentation — transporte HTTP

Componentes HTTP transversais convertem comportamentos técnicos e propagam contexto sem duplicar lógica em todos os controllers.

#### shared/presentation/

Agrupa mecanismos de apresentação compartilhados, separados dos contratos internos de domínio.

- **Responsabilidade e limites:** Tradução de erros, interceptação e decorators reutilizáveis.
- **Exemplo concreto:** Todos os módulos HTTP podem retornar formato de erro consistente.
- **O que evitar:** Colocar regra de negócio ou repository em helpers de resposta.

#### shared/presentation/http/

Agrupa mecanismos específicos do transporte HTTP. Outros transportes devem ter adaptações próprias.

- **Responsabilidade e limites:** Filters, interceptors e decorators NestJS.
- **Exemplo concreto:** Consumer RabbitMQ não depende de `HttpExceptionFilter`.
- **O que evitar:** Transformar erro HTTP em contrato de aplicação universal.

#### shared/presentation/http/filters/

Exception Filters capturam falhas e convertem para status e envelope seguros.

- **Responsabilidade e limites:** Mapear erros conhecidos e técnicos, não expor stack trace, SQL ou informação de outro tenant; registrar correlação.
- **Exemplo concreto:** `ResourceNotFound` retorna 404, podendo ocultar existência cross-tenant; erro desconhecido retorna 500.
- **O que evitar:** Retornar mensagem original de driver ao cliente ou criar diferenças de resposta que revelem registros de outro tenant.

#### shared/presentation/http/interceptors/

Interceptors executam comportamento ao redor da chamada ao handler. Aqui podem inicializar ALS após guards e medir duração.

- **Responsabilidade e limites:** Propagar contexto autorizado durante a execução e subscription real do Observable; rotas globais e públicas precisam políticas próprias.
- **Exemplo concreto:** Guard escreve `req.authorizedTenant`; interceptor envolve `next.handle().subscribe` dentro de `ALS.run`.
- **O que evitar:** Criar ALS em guard e supor que continua no handler, ou retornar Observable frio criado dentro de run sem envolver subscription.

```ts tenant-context.interceptor.ts
@Injectable()
export class TenantContextInterceptor implements NestInterceptor {
  constructor(private readonly context: TenantContextService) {}
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (!req.authorizedTenant) throw new ForbiddenException();
    return new Observable(subscriber =>
      this.context.run(req.authorizedTenant, () =>
        next.handle().subscribe(subscriber)));
  }
}
// Registrar apenas em rotas com escopo autorizado.
// Storefront público precisa inicialização específica para ator anônimo.
```

#### shared/presentation/http/decorators/

Decorators descrevem metadados de transporte e facilitam extração de dados já autorizados.

- **Responsabilidade e limites:** Definir permissões requeridas, recuperar ator/tenant verificado e documentar política; enforcement fica em guards.
- **Exemplo concreto:** `@RequirePermission('orders:read')` é interpretado por `PermissionGuard`; `@CurrentTenant` recupera contexto autorizado.
- **O que evitar:** Decorator que lê `tenantId` diretamente de body/header ou metadado de permissão que nenhum guard aplica.

```ts tenant.decorators.ts
export const RequirePermission = (permission: string) =>
  SetMetadata('required_permission', permission);

export const CurrentTenant = createParamDecorator((_data, ctx) => {
  const req = ctx.switchToHttp().getRequest();
  if (!req.authorizedTenant) throw new ForbiddenException();
  return req.authorizedTenant;
});
// CurrentTenant facilita acesso; não substitui autorização.
```

## Tests — estratégia de verificação

#### tests/

Agrupa suites de arquitetura, integração, isolamento e ponta a ponta.

O teste de isolamento não é apenas um teste funcional: precisa tentar violar as fronteiras. Excluir testes do artefato de produção quando apropriado; fixtures e credenciais devem ser descartáveis.

#### tests/architecture/

Verificar automaticamente a direção das dependências, o acesso aos contratos públicos e a separação entre contextos.

- **Exemplo concreto:** Impedir que `orders/domain` importe `pg`, NestJS ou infrastructure; impedir acesso direto ao repository interno de payments.
- **Como fazer:** Usar ESLint ou dependency-cruiser com regras por caminho e exceções revisadas.
- **O que lembrar:** A árvore de pastas não garante arquitetura sozinha.

#### tests/integration/

Testar integração real com PostgreSQL, RLS, Redis, broker e migrações.

- **Responsabilidade e limites:** Verificar constraints, FK composta, rollback, versão concorrente, outbox e inbox.
- **Exemplo concreto:** Simular falha após gravar pedido e outbox e confirmar que ambos sofrem rollback.
- **Como fazer:** Usar a role de runtime, nunca superuser, para provar RLS.

```ts order-outbox.spec.ts
it('pedido e outbox sofrem rollback juntos', async () => {
  await expect(runAsTenant(tenantA, () =>
    uow.run(tenantA, async tx => {
      await tx.orders.insert(orderA);
      await tx.outbox.append(eventA);
      throw new Error('falha simulada');
    })
  )).rejects.toThrow('falha simulada');
  expect(await readOrderAs(tenantA, orderA.id)).toBeNull();
  expect(await readOutboxAs(tenantA, eventA.eventId)).toBeNull();
});
// Helpers e fixtures são ilustrativos.
```

#### tests/tenancy-isolation/

Provar que o tenant A não consegue consultar, criar, alterar, excluir, exportar ou referenciar dados de B.

- **Responsabilidade e limites:** Testar HTTP, queries diretas sob role runtime, cache, storage, eventos, workers e requisições concorrentes. Testar o contexto ausente e a reutilização de conexões.
- **O que evitar:** Testar apenas os filtros da aplicação.

```ts rls.spec.ts
it('RLS impede leitura cross-tenant', async () => {
  // Fixture: pedido B tem ID exclusivo e já está persistido.
  const rows = await runAsTenant(tenantA, () =>
    transactionManager.run(tenantA, async client => {
      // Omissão deliberada de tenant_id para testar defesa em profundidade.
      return (await client.query(
        'SELECT id FROM orders WHERE id=$1', [orderB.id])).rows;
    })
  );
  expect(rows).toEqual([]);
});
it('contexto ausente falha fechado', async () => {
  await expect(transactionManager.run(tenantA, async () => 1))
    .rejects.toThrow();
});
```

#### tests/e2e/

Exercitar lifecycle, resolução por hostname, autenticação, autorização, compra, pagamento e suspensão com infraestrutura isolada.

- **Exemplo concreto:** Token de Aurora no domínio Orion não é aceito sem vínculo.
- **O que evitar:** Considerar somente status 200. Verificar dados, efeitos persistidos e mensagens quando aplicável.

```ts cross-tenant.e2e.spec.ts
it('não permite acesso do administrador de A ao pedido de B', async () => {
  const result = await request(app)
    .get('/api/tenant-admin/orders/' + orderB.id)
    .set('Host', verifiedHostA)
    .set('Authorization', 'Bearer ' + adminTokenA);
  expect(result.status).toBe(404);
});
// Pressupõe endpoint de consulta individual e configuração de
// ingresso/resolução apropriada ao ambiente de teste.
```

## Matriz de testes de segurança

| Cenário | Resultado esperado |
| --- | --- |
| Host inexistente ou domínio não verificado | Falhar fechado |
| Token válido de A + host de B, sem membership | 403 |
| ID de pedido B sob contexto A | 404 ou negação sem revelar existência |
| INSERT com `tenant_id` B em sessão A | RLS rejeita |
| FK de customer B em order A | Constraint rejeita |
| Contexto ALS ausente | Operação recusada |
| Conexão reutilizada A → B | Sem escopo residual |
| Chave de cache com mesmo SKU em A/B | Valores independentes |
| URL de arquivo B solicitada por A | Negada |
| Evento duplicado | Um único efeito lógico |
| Evento forjado ou tenant divergente | Quarentena/negação |
| Suspensão concorrente com checkout | Aplicar política de corrida definida |
| Dois provisionamentos concorrentes | Um recurso lógico, sem duplicação |

## Fluxos de execução completos

### Onboarding

```fluxo
Organização e ator autenticados
Validar permissão e quota
Criar tenant PROVISIONING com chave idempotente
Gravar job durável na mesma transação
Worker prepara recursos
Verificar prontidão e domínio
Ativar com versionamento
Disponibilizar operação
```

Em falha, registrar progresso, retentar etapas idempotentes ou marcar `FAILED`. Nunca publicar `ACTIVE` antes de readiness.

### Requisição tenant-scoped

```fluxo
Cliente
Gateway confiável
Resolver hostname
Autenticação
Membership, política e status
Interceptor cria o TenantContext (ALS)
Controller
Use case
Transaction manager reserva client
BEGIN + set_config local
Repository SQL parametrizado + RLS
COMMIT ou ROLLBACK
Release
Resposta pública
```

Cada etapa tem responsabilidade própria. A autorização de ação e recurso continua necessária mesmo depois de resolver o tenant. A role RLS protege contra consultas incorretas, mas não contra um servidor comprometido que pode alterar o próprio contexto de sessão.

### Checkout e pagamento

1. Cliente autorizado solicita checkout com `cartId` e `idempotencyKey`.
2. Orders consulta cotação confiável, verifica pertencimento e cria snapshot comercial.
3. Transação grava Order + itens + idempotência + Outbox.
4. Worker publica `OrderPlaced`; Payments consome com Inbox.
5. Payments cria tentativa e chama PSP com chave idempotente.
6. Webhook autenticado é correlacionado ao pagamento registrado.
7. Transação registra captura + evento `PaymentCaptured`.
8. Orders consome fato validado, deduplica e atualiza pedido.
9. Wallets, commissions e settlements processam seus próprios fatos e reconciliações.

Falhas exigem compensação, retentativa e reconciliação conforme semântica. [EDA](/conceitos/arquitetura-orientada-a-eventos) não elimina transações locais; coordena consistência entre elas.

### Suspensão

Atualizar status e evento no Control Plane com versionamento; invalidar cache; negar novas operações protegidas. Definir política explícita para requisições já iniciadas, janelas de cache, webhooks, estornos e reconciliações. Para ações de alto risco, revalidar estado na fronteira de autorização/commit conforme estratégia. Não presumir bloqueio instantâneo distribuído apenas por um evento.

## Operação, escalabilidade e segurança

### Noisy neighbor

Quando tenants compartilham recursos, um cliente com carga elevada pode degradar os demais. Mitigar com rate limiting por tenant/ator, limites de concorrência, quotas, fairness de workers, backpressure, índices e isolamento físico para requisitos superiores. Limite de plano e limite técnico são coisas distintas.

### Migração entre estratégias

Para mover tenant do pool para silo: inventariar dependências, preparar destino e schema, copiar dados tenant-scoped, verificar contagens e checksums adequados, controlar alterações concorrentes (janela de manutenção ou replicação), trocar roteamento com fencing, observar e definir rollback. Não manter dual write descontrolado nem excluir origem antes de cumprir política de retenção e confirmar migração.

### Backup e recuperação

Pool simplifica backup global, mas restaurar apenas um tenant exige recuperação isolada, extração e verificação de referências. Silo permite recuperação por banco com mais facilidade operacional relativa, não automática. Definir RPO/RTO, testar restauração e garantir que exportações não incluam dados de terceiros.

### Auditoria e acesso privilegiado

Registrar ator, tenant, ação, recurso, horário, resultado e correlação conforme necessidade, sem segredos. Operações cross-tenant administrativas devem usar capacidade explícita, justificativa, autorização reforçada e role restrita; nunca um fallback de contexto ausente. Definir retenção, acesso e proteção dos logs.

## Checklist arquitetural

- [ ] Tenant é identidade estável, distinta de organização e storefront?
- [ ] Domínio customizado é verificado e normalizado antes do uso?
- [ ] Resolver, autenticação, autorização e isolamento são mecanismos separados?
- [ ] Toda operação tenant-scoped exige contexto verificado?
- [ ] RLS, constraints compostas e role runtime são aplicadas em todas as tabelas relevantes?
- [ ] Transação mantém o mesmo client e escopo local?
- [ ] Cache, storage, jobs e mensagens incluem namespace tenant-aware?
- [ ] Invalidação e política de suspensão consideram atrasos e corridas?
- [ ] Provisionamento é retomável e idempotente?
- [ ] Outbox e Inbox são atômicos com seus respectivos efeitos locais?
- [ ] Acesso administrativo global é auditado e restrito?
- [ ] Testes negativos executam com dois ou mais tenants e role real?
- [ ] Existe política de backup, offboarding e recuperação?

> [!sim] Princípio central
>
> O princípio central não é ter `tenant_id` em todas as tabelas, mas garantir que nenhuma operação autorizada para A consiga acessar ou produzir efeitos em B, em nenhuma fronteira do sistema. Tabelas globais legítimas precisam de política explícita própria.

---

> [!atencao] Escopo
>
> Os exemplos de NestJS, PostgreSQL, RLS e mensageria são fragmentos didáticos, com imports, fixtures e providers auxiliares omitidos. Não constituem uma aplicação auditada ou pronta para produção.
