## Fundamentos de microsserviços

Microsserviços são aplicações autônomas que realizam capacidades de negócio bem delimitadas, possuem contratos explícitos e podem ser implantadas independentemente. O objetivo não é maximizar a quantidade de serviços: é reduzir acoplamento de mudanças e permitir autonomia operacional quando os custos de distribuição são justificados.

Imagine um comércio: catálogo define produtos e preços; pedidos controla seu ciclo de vida; pagamentos controla cobranças e capturas. Cada serviço é responsável pela própria fonte de verdade. Orders não atualiza a tabela de Payments e Payments não escreve diretamente em Orders. Eles colaboram por contratos gRPC e eventos versionados.

### Monólito, monólito modular e microsserviços

| Característica | Monólito tradicional | Monólito modular | Microsserviços |
| --- | --- | --- | --- |
| Deploy | Uma unidade | Uma unidade | Independente por serviço |
| Comunicação | Chamadas locais | Contratos locais | Rede e/ou mensagens |
| Dados | Geralmente compartilhados | Ownership lógico por módulo | Ownership e acesso privado por serviço |
| Consistência | Transação local simples | Transações locais possíveis | Transações locais e coordenação distribuída |
| Escala | Aplicação inteira | Aplicação inteira | Workload/serviço |
| Falhas | Mesmo processo | Mesmo processo | Possível isolamento, não automático |
| Operação | Menor overhead | Intermediário | Maior complexidade de infraestrutura e observabilidade |

Monorepo descreve organização do código; monólito descreve a unidade de runtime/deploy. É possível ter microsserviços em monorepo ou em vários repositórios. Um conjunto de processos que precisam fazer deploy simultaneamente, compartilham dados e dependem de cadeias síncronas frágeis constitui um monólito distribuído, mesmo usando containers separados.

### Bounded Context e definição de limites

Um bounded context delimita significado e regras de um modelo. Produto no catálogo é diferente de item do pedido: o catálogo muda preço; pedido preserva um snapshot histórico. Um serviço pode encapsular um ou mais contextos coesos. Não existe regra universal de um microsserviço por entidade ou por tabela.

| Serviço | É dono de | Não é dono de |
| --- | --- | --- |
| API Gateway | Adaptação pública, roteamento e políticas de borda | Estado de pedido, produto ou pagamento |
| Catalog | Produto, preço, cotação | Pedido, cobrança |
| Orders | Pedido, itens históricos e status | Dados internos do PSP |
| Payments | Tentativas, referências PSP e captura | Atualização direta de pedidos |

**Critérios de extração:** mudanças independentes, perfis de carga distintos, requisitos de disponibilidade, segurança, escala organizacional e ownership claro. Se dois contextos sempre mudam juntos e exigem invariantes transacionais frequentes, a separação pode estar errada.

### Comunicação síncrona x assíncrona

| Modelo | Uso indicado | Riscos |
| --- | --- | --- |
| REST | API pública interoperável | Latência, timeout, contrato de transporte |
| gRPC | Operação interna que exige resposta imediata | Dependência de disponibilidade, deadlines, compatibilidade de protobuf |
| SNS/SQS | Fatos de integração e processamento posterior | Duplicatas, atraso, reordenação, reconciliação |
| Banco direto de outro serviço | Evitar como padrão | Acoplamento de schema, acesso e deploy |

Uma leitura de preço pode usar gRPC porque Orders precisa de cotação antes de criar pedido. A confirmação de captura é evento assíncrono porque Payments pode registrar o resultado e informar Orders posteriormente. Não usar fila só para simular RPC bloqueante.

### Database per Service

Cada serviço possui responsabilidade exclusiva sobre suas tabelas, migrations e credenciais. Pode utilizar banco lógico próprio no mesmo cluster RDS para reduzir custo inicial, desde que roles e grants sejam segregados. O cluster continua sendo um domínio de falha e capacidade compartilhado; banco físico dedicado pode ser necessário para isolamento superior.

A aplicação externa não faz `JOIN` entre bancos de Orders e Payments. Para leitura composta, usar API composition, projeção assíncrona ou data warehouse autorizado. Cada escolha tem custo de latência, atualização e disponibilidade.

### Consistência e falhas distribuídas

- ACID protege a transação local, não uma sequência de RPCs.
- Consistência eventual significa convergência segundo regras e recuperação explícitas.
- CAP descreve o trade-off entre consistência e disponibilidade na presença de partição de rede, não uma licença para ignorar integridade financeira.
- Uma chamada pode ter timeout mesmo quando o servidor concluiu a operação. Retries de escrita precisam de idempotência.
- Outbox, Inbox e reconciliação controlam perda e duplicação de efeitos; não garantem exatamente uma vez de ponta a ponta.
- Saga coordena transações locais e compensações sem rollback distribuído automático.

### Topologia

```diagrama
topologia-de-microsservicos
```

- **Cobrança:** outbox de Orders → SNS → fila SQS de Payments → worker de Payments.
- **Confirmação:** outbox de Payments → SNS → fila SQS de Orders → worker de Orders.
- **Descoberta privada:** Cloud Map e DNS.
- **Observabilidade:** logs, métricas e traces por serviço e operação.

> [!atencao] Decisões didáticas
>
> Monorepo pnpm, NestJS/TypeScript, PostgreSQL/TypeORM, gRPC, SNS/SQS Standard e ECS Fargate. Gateway é uma aplicação própria, não o produto Amazon API Gateway. Identity é fornecida por um IdP externo.
>
> A estrutura foca no checkout e omite inventário, catálogo administrativo, gestão completa de pagamentos e outros serviços que não são necessários para ilustrar a arquitetura.

## Raiz do repositório e organização

A raiz reúne aplicações deployáveis, bibliotecas técnicas, infraestrutura e documentação. Não deve existir dependência de runtime direta entre as pastas src de dois serviços.

#### commerce-platform/

Raiz do sistema em monorepo. Centraliza automação e desenvolvimento local sem obrigar deploy conjunto.

- **Responsabilidade e limites:** Manter workspaces, infraestrutura, documentação e testes de sistema; cada aplicativo gera artefato próprio.
- **Exemplo concreto:** Alterar Orders pode disparar somente seu build/deploy e os testes de contrato afetados.
- **O que evitar:** Confundir compartilhar Git com compartilhar banco ou processo.

#### apps/

Contém unidades executáveis e independentemente implantáveis.

- **Responsabilidade e limites:** Cada app tem entrypoint, módulo raiz, dependências, Dockerfile e testes.
- **Exemplo concreto:** Gateway pode escalar para mais réplicas sem aumentar réplicas de Catalog.
- **O que evitar:** Importar `OrdersService` diretamente pelo caminho `apps/orders-service/src` em outro serviço.

#### pnpm-workspace.yaml

Define projetos do workspace para resolução local de dependências.

- **Responsabilidade e limites:** Incluir apps e packages; lockfile raiz versionado e instalações congeladas em CI.
- **Exemplo concreto:** `pnpm --filter orders-service build` executa o script de Orders quando o package tem esse nome.
- **O que evitar:** Permitir que workspace esconda imports sem dependência declarada.

```yaml pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

#### package.json

Centraliza scripts de lint, teste, build e verificações comuns.

- **Responsabilidade e limites:** Orquestrar tarefas sem transferir ownership de negócio ao pacote raiz.
- **Exemplo concreto:** `pnpm -r test` executa suites de pacotes configurados.
- **O que evitar:** Um script `deploy-all` obrigatório para qualquer alteração.

```json package.json
{
  "name": "commerce-platform",
  "private": true,
  "scripts": {
    "build": "pnpm -r build",
    "test": "pnpm -r test",
    "lint": "pnpm -r lint"
  }
}
```

#### README.md

Ponto de entrada para desenvolvedores e operadores.

- **Responsabilidade e limites:** Descrever topologia, requisitos locais, comandos, contratos e links para ADR/runbooks.
- **Exemplo concreto:** Novo engenheiro identifica como executar somente Gateway e Catalog.
- **O que evitar:** Concentrar toda documentação sem indicar ownership ou procedimento de teste.

#### apps/*/package.json

Cada aplicação (api-gateway, catalog-service, orders-service, payments-service) declara suas próprias dependências e scripts. Orders e Payments incluem script do worker; os demais têm apenas processo servidor.

- **Responsabilidade e limites:** Build e execução independentes; dependências workspace declaradas explicitamente.
- **Exemplo concreto:** Orders usa contracts, messaging, observability, resilience; Catalog não precisa de SQS se não publica eventos.
- **O que evitar:** Depender de pacote interno não declarado ou incluir todos os SDKs em todas as aplicações.

```json package.json
{
  "name": "orders-service",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "nest build",
    "start": "node dist/main.js",
    "start:worker": "node dist/worker.js",
    "test": "vitest run"
  },
  "dependencies": {
    "@commerce/contracts": "workspace:*",
    "@commerce/messaging": "workspace:*"
  }
}
```

É um fragmento: declarar NestJS, TypeORM, gRPC, bibliotecas e tooling conforme implementação e configurar build dos workspaces.

#### apps/*/Dockerfile

Cada aplicação tem Dockerfile próprio para empacotar somente o serviço e dependências de runtime. Pode reutilizar template técnico de build.

- **Responsabilidade e limites:** Build multi-stage, usuário não root, imagem imutável e entrypoint adequado. Workers usam a mesma imagem de Orders/Payments com comando diferente.
- **Exemplo concreto:** Orders API executa `dist/main.js`; Orders worker executa `dist/worker.js` como workload separado.
- **O que evitar:** Copiar toda aplicação e segredos para imagem, usar tag latest como versão de produção ou executar migrations em toda réplica.

```dockerfile Dockerfile
# Esboço: build a partir da raiz do monorepo.
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Artefato preparado pelo CI: dist e dependências runtime autocontidas.
COPY --chown=node:node deploy/orders-service/ ./
USER node
CMD ["node", "dist/main.js"]
# CI deve gerar deploy/orders-service, inclusive workspace packages
# compilados; não é Dockerfile autossuficiente sem a etapa de empacotamento.
```

#### apps/*/test/

Suite local de cada aplicação.

- **Responsabilidade e limites:** Unitários, testes de domínio, adaptadores e integração focada no serviço.
- **Exemplo concreto:** Orders testa invariantes, rollback local e consumer duplicado; Gateway testa mapeamento de status gRPC.
- **O que evitar:** Depender de todos os outros serviços para executar testes unitários.

## API Gateway — entrada pública

O gateway adapta HTTP REST para chamadas internas, aplica políticas transversais e compõe respostas quando necessário. Não é proprietário das regras de checkout. O ALB faz distribuição de tráfego e WAF protege a borda; o gateway de aplicação interpreta contratos de negócio públicos.

#### apps/api-gateway/

Serviço de borda stateless. Serve a API pública e encaminha capacidades dos serviços internos.

- **Responsabilidade e limites:** Autenticação inicial, roteamento, validação, rate limiting e resposta HTTP; autorização de recurso continua no serviço proprietário.
- **Exemplo concreto:** `POST /orders` chama Orders por gRPC e traduz resposta para 201.
- **O que evitar:** Transformar gateway em super-service que contém todas as regras de negócio ou acessa todos os bancos.

#### apps/api-gateway/src/

Código do gateway, sem domínio de pedidos ou pagamentos.

- **Responsabilidade e limites:** Bootstrap, configuração, guards, controllers, clientes e resiliência.
- **Exemplo concreto:** Mudança de contrato público pode ser adaptada sem alterar aggregate de Orders.
- **O que evitar:** Compartilhar classes privadas do serviço remoto.

#### apps/api-gateway/src/main.ts

Inicializa servidor HTTP NestJS e políticas comuns.

- **Responsabilidade e limites:** Habilitar validação, shutdown, segurança, autenticação e observabilidade; configuração validada antes de listen.
- **Exemplo concreto:** Configurar prefixo /api, limite de body e formato de erros.
- **O que evitar:** Receber tráfego antes de estar pronto ou habilitar CORS irrestrito.

```ts main.ts
async function main() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true,
  }));
  app.enableShutdownHooks();
  await app.listen(app.get(ConfigService).getOrThrow('PORT'));
}
main().catch(() => process.exit(1));
```

#### apps/api-gateway/src/app.module.ts

Composition root do gateway, registra controllers, providers, auth e clientes gRPC.

- **Responsabilidade e limites:** Definir tokens de DI e dependências explícitas; registrar clientes com configuração privada e TLS conforme desenho.
- **Exemplo concreto:** `OrdersGrpcClient` é injetado em `OrdersController`, não instanciado por requisição.
- **O que evitar:** Importar `OrdersModule` do serviço remoto para executar regra local.

```ts app.module.ts
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv })],
  controllers: [CatalogController, OrdersController],
  providers: [JwtAuthGuard, CatalogGrpcClient, OrdersGrpcClient, GrpcCallPolicy],
})
export class AppModule {}
// Registrar canais/clientes, tokens específicos e o filtro que traduz
// status gRPC em HTTP.
```

#### apps/api-gateway/src/config/

Configuração técnica do gateway.

- **Responsabilidade e limites:** Porta HTTP, endpoint gRPC privado, timeouts e issuer/audience do IdP.
- **Exemplo concreto:** Staging usa DNS interno distinto sem alterar controller.
- **O que evitar:** Colocar preço e limites de negócio em env global do gateway.

#### apps/api-gateway/src/config/env.schema.ts

Validação runtime das configurações do gateway.

- **Responsabilidade e limites:** Exigir endpoints, issuer e audience; validar porta e orçamento de deadline.
- **Exemplo concreto:** Endpoint vazio de Orders impede inicialização.
- **O que evitar:** Guardar segredo em log ou aceitar endpoint de produção fornecido por request.

```ts env.schema.ts
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CATALOG_GRPC_URL: z.string().min(1),
  ORDERS_GRPC_URL: z.string().min(1),
  JWT_ISSUER: z.string().url(),
  JWT_AUDIENCE: z.string().min(1),
});
export const validateEnv = (raw: unknown) => schema.parse(raw);
```

#### apps/api-gateway/src/auth/

Mecanismos de identidade e autenticação de borda.

- **Responsabilidade e limites:** Verificar token, expiração, issuer, audience e políticas de algoritmo; transportar contexto confiável aos serviços.
- **Exemplo concreto:** Identidade do comprador vem de token verificado, não do body.
- **O que evitar:** Confiar em cabeçalho `x-user-id` vindo da internet.

#### apps/api-gateway/src/auth/jwt-auth.guard.ts

Guard valida credencial pública usando JWKS/IdP. O serviço interno também valida credencial ou identidade de serviço e contexto de usuário autenticado.

- **Responsabilidade e limites:** Extrair bearer token e verificar claims; rejeitar token ausente/inválido. Autorização fina permanece no domínio proprietário.
- **Exemplo concreto:** Token com audience errada é rejeitado mesmo com assinatura válida.
- **O que evitar:** Usar `jwt.decode`, confiar em algoritmo arbitrário ou propagar claims sem proteção.

```ts jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly verifier: TokenVerifier) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = extractBearer(req.headers.authorization);
    if (!token) throw new UnauthorizedException();
    req.user = await this.verifier.verify(token);
    return true;
  }
}
// verifier usa issuer/audience, JWKS e algoritmo configurados.
```

#### apps/api-gateway/src/controllers/

Controllers adaptam REST, não implementam regras de domínio remoto.

- **Responsabilidade e limites:** Validar DTO, obter ator autenticado, chamar client, traduzir códigos gRPC para HTTP.
- **Exemplo concreto:** `NOT_FOUND` vira 404; `UNAVAILABLE` pode virar 503.
- **O que evitar:** Retry de escrita indiscriminado ou capturar todo erro como 500.

#### apps/api-gateway/src/controllers/catalog.controller.ts

Expõe consulta de cotação de catálogo, delegando a Catalog.

- **Responsabilidade e limites:** Validar produto, quantidade e acesso; aplicar deadline e devolver representação pública.
- **Exemplo concreto:** `GET /catalog/products/:id/quote?quantity=2` solicita cotação ao serviço.
- **O que evitar:** Calcular preço local no gateway.

```ts catalog.controller.ts
@Controller('catalog/products')
@UseGuards(JwtAuthGuard)
export class CatalogController {
  constructor(private readonly catalog: CatalogGrpcClient) {}
  @Get(':id/quote')
  quote(@Param('id') id: string, @Query() dto: QuoteQueryDto,
        @Req() req: AuthRequest) {
    return this.catalog.getQuote(
      { productId: id, quantity: dto.quantity }, req.user);
  }
}
```

#### apps/api-gateway/src/controllers/orders.controller.ts

Fronteira REST para criar e consultar pedido.

- **Responsabilidade e limites:** Extrair ator autenticado e chave idempotente; delegar por gRPC; mapear erros com segurança.
- **Exemplo concreto:** POST retorna pedido `PENDING_PAYMENT` e GET devolve estado atual.
- **O que evitar:** Receber valor financeiro final do browser ou consultar banco de Orders.

```ts orders.controller.ts
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersGrpcClient) {}
  @Post()
  create(@Body() dto: PlaceOrderDto, @Headers('idempotency-key') key: string,
         @Req() req: AuthRequest) {
    return this.orders.placeOrder({
      productId: dto.productId, quantity: dto.quantity,
      idempotencyKey: validateKey(key),
    }, req.user);
  }
  @Get(':id')
  get(@Param('id') id: string, @Req() req: AuthRequest) {
    return this.orders.getOrder({ orderId: id }, req.user);
  }
}
```

#### apps/api-gateway/src/clients/

Adapters de clientes gRPC. Encapsulam detalhes de canal, metadata e transporte.

- **Responsabilidade e limites:** Reutilizar canais, obter stubs gerados, aplicar deadline, autenticação serviço-a-serviço e mapeamento de erros.
- **Exemplo concreto:** Controller não conhece o endereço DNS do Orders.
- **O que evitar:** Abrir canal por requisição ou ignorar cancelamento.

#### apps/api-gateway/src/clients/catalog-grpc.client.ts

Cliente tipado da capacidade `GetQuote`.

- **Responsabilidade e limites:** Chamada unary de leitura, deadline, correlação e autenticação; pode retentar dentro do orçamento quando seguro.
- **Exemplo concreto:** Falha transitória de catálogo pode receber uma retentativa curta.
- **O que evitar:** Retry infinito, enviar metadata arbitrária do cliente.

```ts catalog-grpc.client.ts
@Injectable()
export class CatalogGrpcClient {
  constructor(private readonly stub: CatalogServiceClient,
              private readonly policy: GrpcCallPolicy) {}
  getQuote(request: GetQuoteRequest, actor: VerifiedActor) {
    return this.policy.read(({ deadline, metadata }) =>
      unaryGetQuote(this.stub, request, metadata, deadline), actor);
  }
}
// unaryGetQuote é wrapper Promise do stub grpc-js gerado,
// usando deadline real da chamada e cancelamento.
```

#### apps/api-gateway/src/clients/orders-grpc.client.ts

Cliente tipado de `PlaceOrder`/`GetOrder`.

- **Responsabilidade e limites:** Chamar RPC com chave idempotente preservada; respeitar deadline e autenticação.
- **Exemplo concreto:** Timeout de `PlaceOrder` não prova que pedido não foi criado; cliente pode reenviar a mesma chave.
- **O que evitar:** Gerar nova chave a cada retry ou tratar `UNAVAILABLE` como recusa financeira.

```ts orders-grpc.client.ts
@Injectable()
export class OrdersGrpcClient {
  constructor(private readonly stub: OrdersServiceClient,
              private readonly policy: GrpcCallPolicy) {}
  placeOrder(req: PlaceOrderRequest, actor: VerifiedActor) {
    return this.policy.write(({ deadline, metadata }) =>
      unaryPlaceOrder(this.stub, req, metadata, deadline), actor);
  }
  getOrder(req: GetOrderRequest, actor: VerifiedActor) {
    return this.policy.read(({ deadline, metadata }) =>
      unaryGetOrder(this.stub, req, metadata, deadline), actor);
  }
}
```

#### apps/api-gateway/src/resilience/

Políticas de chamada remota aplicadas na borda, utilizando bibliotecas técnicas comuns.

- **Responsabilidade e limites:** Deadline, retry seletivo, bulkhead, circuit breaker, mapeamento de erros.
- **Exemplo concreto:** Gateway limita chamadas em voo para um serviço saturado.
- **O que evitar:** Aplicar retry em todas as camadas, multiplicando carga.

#### apps/api-gateway/src/resilience/grpc-call.policy.ts

Define política por classe de operação. Deadline é orçamento total, não timeout renovado em cada retry.

- **Responsabilidade e limites:** Leituras idempotentes podem retentar erros transitórios; escritas só com semântica idempotente explícita. Propagar cancelamento e reduzir orçamento restante.
- **Exemplo concreto:** Deadline total de 800 ms: primeira tentativa consome 500 ms, restam menos de 300 ms para retry/backoff.
- **O que evitar:** Retry de `INVALID_ARGUMENT`, `PERMISSION_DENIED` ou qualquer falha de negócio.

```ts grpc-call.policy.ts
const BUDGET_MS = 800;
const READ_RETRYABLE = new Set([status.UNAVAILABLE]);
type Invoke<T> = (call: { deadline: Date; metadata: Metadata }) => Promise<T>;

@Injectable()
export class GrpcCallPolicy {
  constructor(private readonly credentials: ServiceCredentials) {}

  async read<T>(invoke: Invoke<T>, actor: VerifiedActor): Promise<T> {
    const end = Date.now() + BUDGET_MS;
    const metadata = await this.credentials.metadataFor(actor);
    const call = { deadline: new Date(end), metadata };
    try { return await invoke(call); }
    catch (err) {
      if (!READ_RETRYABLE.has(grpcCode(err)) || end - Date.now() < 150) throw err;
      await sleep(50);
      return invoke(call); // mesmo deadline, sem renovar o orçamento
    }
  }

  async write<T>(invoke: Invoke<T>, actor: VerifiedActor): Promise<T> {
    const deadline = new Date(Date.now() + BUDGET_MS);
    const metadata = await this.credentials.metadataFor(actor);
    return invoke({ deadline, metadata });
  }
}
// Política completa inclui jitter, cancelamento, bulkhead e circuit breaker.
// PlaceOrder não recebe retry automático sem idempotência comprovada.
```

## Catalog Service — proprietário de produtos e cotações

Catalog é responsável por preços e disponibilidade comercial. Orders consulta uma cotação confiável por contrato, preservando snapshot. Estoque/reserva física e administração de produtos são extensões, não estão implementados nesta referência.

#### apps/catalog-service/

Aplicação independente de catálogo, com servidor gRPC e banco próprio.

- **Responsabilidade e limites:** Manter produtos e oferecer leitura/cotação; escalar conforme tráfego de catálogo.
- **Exemplo concreto:** Gateway e Orders consultam o mesmo serviço por contrato.
- **O que evitar:** Permitir que Orders leia tabelas de Catalog diretamente.

#### apps/catalog-service/src/

Código executável do serviço.

- **Responsabilidade e limites:** Entrypoint, módulo, domínio, aplicação, persistência e servidor gRPC.
- **Exemplo concreto:** Mudar ORM não precisa alterar contrato protobuf.
- **O que evitar:** Exportar src como biblioteca de domínio para outros apps.

#### apps/catalog-service/src/main.ts

Inicia microservice gRPC NestJS com proto do catálogo.

- **Responsabilidade e limites:** Configurar bind privado, TLS/autenticação conforme topologia e shutdown. Readiness deve considerar dependências obrigatórias.
- **Exemplo concreto:** Serviço escuta internamente e é descoberto pelo DNS privado.
- **O que evitar:** Expor porta gRPC publicamente sem política ou aceitar chamadas de qualquer workload.

```ts main.ts
async function main() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CatalogModule, { transport: Transport.GRPC,
      options: { url: '0.0.0.0:50051', package: 'commerce.catalog.v1',
        protoPath: catalogProtoPath } });
  app.enableShutdownHooks();
  await app.listen();
}
main().catch(() => process.exit(1));
// TLS/mTLS, health protocol e credenciais são extensões necessárias.
```

#### apps/catalog-service/src/catalog.module.ts

Composition root de Catalog.

- **Responsabilidade e limites:** Registrar use case, controller gRPC, repository e `DataSource` próprios.
- **Exemplo concreto:** Provider `PRODUCT_REPOSITORY` aponta para `ProductRepositoryImpl`.
- **O que evitar:** Usar `DataSource` de Orders ou exportar repository remoto.

```ts catalog.module.ts
@Module({
  controllers: [CatalogGrpcController],
  providers: [GetQuoteUseCase,
    { provide: PRODUCT_REPOSITORY, useClass: ProductRepositoryImpl }],
})
export class CatalogModule {}
// Registrar configuração e DataSource local, factories/DI e guards.
```

#### apps/catalog-service/src/domain/

Modelo de negócio do catálogo, independente de ORM/gRPC.

- **Responsabilidade e limites:** Aggregate Product e contrato de persistência.
- **Exemplo concreto:** Produto desativado não gera cotação válida.
- **O que evitar:** Depender de controller ou protobuf no aggregate.

#### apps/catalog-service/src/domain/product.aggregate.ts

Representa produto, preço e status. A cotação é derivada de estado válido; valor usa unidade menor inteira.

- **Responsabilidade e limites:** Aplicar regras de publicação, moeda e quantidade; preservar versão/referência de preço.
- **Exemplo concreto:** Produto BRL 2500 centavos × 2 = 5000 centavos.
- **O que evitar:** Aceitar preço arbitrário do consumidor ou misturar reserva de estoque sem política.

```ts product.aggregate.ts
export class Product {
  constructor(readonly id: string, readonly unitMinor: bigint,
              readonly currency: string, readonly active: boolean,
              readonly version: number) {
    if (unitMinor < 0n) throw new Error('Preço inválido');
  }
  quote(quantity: number) {
    if (!this.active || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new Error('Produto indisponível ou quantidade inválida');
    }
    return { productId: this.id, unitMinor: this.unitMinor,
      currency: this.currency, quantity, priceVersion: this.version };
  }
}
```

#### apps/catalog-service/src/domain/product.repository.ts

Contrato de persistência definido pelo domínio.

- **Responsabilidade e limites:** Buscar produto por ID, representar ausência como null.
- **Exemplo concreto:** Fake em testes devolve Product sem banco.
- **O que evitar:** Retornar `ProductOrmEntity` ou tipos TypeORM.

```ts product.repository.ts
export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');

export interface ProductRepository {
  findById(id: string): Promise<Product | null>;
}
```

#### apps/catalog-service/src/application/

Coordena capacidades do catálogo.

- **Responsabilidade e limites:** Validar autorização conforme política, consultar repository e invocar domínio.
- **Exemplo concreto:** `GetQuoteUseCase` devolve projeção estável.
- **O que evitar:** Copiar regras de preço no gateway.

#### apps/catalog-service/src/application/get-quote.use-case.ts

Calcula cotação a partir de produto registrado. Exemplo é snapshot de leitura, não reserva nem garantia temporal de preço.

- **Responsabilidade e limites:** Consultar produto autorizado, aplicar política e serializar valor em string para contrato.
- **Exemplo concreto:** Orders salva preço e versão retornados.
- **O que evitar:** Usar valor do browser, assumir que cotação garante estoque ou expiração sem contrato.

```ts get-quote.use-case.ts
@Injectable()
export class GetQuoteUseCase {
  constructor(@Inject(PRODUCT_REPOSITORY)
              private readonly products: ProductRepository) {}
  async execute(productId: string, quantity: number) {
    const product = await this.products.findById(productId);
    if (!product) throw new ProductNotFoundError();
    const quote = product.quote(quantity);
    return { ...quote, unitMinor: quote.unitMinor.toString() };
  }
}
// Autorização, validade temporal e reserva são políticas adicionais.
```

#### apps/catalog-service/src/infrastructure/

Implementações técnicas internas do serviço.

- **Responsabilidade e limites:** Adaptar banco próprio e configurações locais.
- **Exemplo concreto:** Repository TypeORM reidrata Product.
- **O que evitar:** Expor banco como endpoint remoto.

#### apps/catalog-service/src/infrastructure/persistence/

Modelo relacional, consultas e migrations do catálogo.

- **Responsabilidade e limites:** Aplicar constraints e mapeamento local.
- **Exemplo concreto:** `price_minor` bigint com CHECK não negativo.
- **O que evitar:** Compartilhar schema com Orders por conveniência.

#### apps/catalog-service/src/infrastructure/persistence/product.orm-entity.ts

Representa tabela física; TypeORM bigint retorna string conforme configuração.

- **Responsabilidade e limites:** PK, preço, moeda, versão e status.
- **Exemplo concreto:** `ProductOrmEntity` não é a entidade de domínio.
- **O que evitar:** Usar float ou converter bigint para number sem checar precisão.

```ts product.orm-entity.ts
@Entity('products')
export class ProductOrmEntity {
  @PrimaryColumn('uuid') id!: string;
  @Column('bigint', { name: 'price_minor' }) unitMinor!: string;
  @Column('char', { length: 3 }) currency!: string;
  @Column('boolean') active!: boolean;
  @Column('integer') version!: number;
}
```

#### apps/catalog-service/src/infrastructure/persistence/product.repository.impl.ts

Implementação do contrato por TypeORM.

- **Responsabilidade e limites:** Mapear registros para Product; distinguir ausência e falha técnica.
- **Exemplo concreto:** Consulta por PK com retorno null quando inexistente.
- **O que evitar:** Capturar falha de banco e devolver produto inexistente.

```ts product.repository.impl.ts
@Injectable()
export class ProductRepositoryImpl implements ProductRepository {
  constructor(private readonly em: EntityManager) {}
  async findById(id: string) {
    const row = await this.em.findOneBy(ProductOrmEntity, { id });
    return row ? new Product(row.id, BigInt(row.unitMinor),
      row.currency, row.active, row.version) : null;
  }
}
```

#### apps/catalog-service/src/infrastructure/persistence/migrations/

Migrations são propriedade exclusiva do catálogo.

- **Responsabilidade e limites:** Criar tabelas/índices e evoluir de forma backward-compatible.
- **Exemplo concreto:** Adicionar coluna opcional antes de deploy que depende dela.
- **O que evitar:** Executar schema synchronize em produção.

#### apps/catalog-service/src/presentation/

Fronteira de comunicação do catálogo.

- **Responsabilidade e limites:** Converter input/resultado do núcleo para contrato gRPC.
- **Exemplo concreto:** `GetQuoteRequest` é validado e traduzido ao use case.
- **O que evitar:** Usar protobuf como modelo de domínio.

#### apps/catalog-service/src/presentation/grpc/

Adapters do transporte gRPC.

- **Responsabilidade e limites:** Métodos RPC, autenticação interna e tradução de erros.
- **Exemplo concreto:** Produto inexistente vira `NOT_FOUND`.
- **O que evitar:** Retornar stack trace ou erro SQL para caller.

#### apps/catalog-service/src/presentation/grpc/catalog.grpc.controller.ts

Implementa `GetQuote` do proto versionado.

- **Responsabilidade e limites:** Validar identidade de serviço e payload, invocar `GetQuoteUseCase` e mapear resultado.
- **Exemplo concreto:** RPC de quantidade inválida recebe `INVALID_ARGUMENT`.
- **O que evitar:** Confiar apenas em rede privada como autenticação.

```ts catalog.grpc.controller.ts
@Controller()
export class CatalogGrpcController {
  constructor(private readonly quote: GetQuoteUseCase) {}
  @GrpcMethod('CatalogService', 'GetQuote')
  getQuote(req: GetQuoteRequest) {
    return this.quote.execute(
      validateProductId(req.productId), validateQuantity(req.quantity));
  }
}
// Guards/interceptors gRPC validam identidade e mapeiam erros.
```

## Orders Service: domínio e aplicação

Orders é dono do estado do pedido. A operação síncrona consulta Catalog antes da transação, obtém snapshot comercial e registra pedido com Outbox. A operação assíncrona processa confirmação de pagamento com Inbox. Não há transação distribuída entre Catalog, Orders e Payments.

#### apps/orders-service/

Serviço independente que cria pedidos, oferece leitura e reage a capturas.

- **Responsabilidade e limites:** Banco e migrations próprios; processo gRPC e processo worker com escalabilidade independente.
- **Exemplo concreto:** API aceita pedido mesmo se SNS estiver indisponível, desde que DB e cotação estejam disponíveis.
- **O que evitar:** Importar `PaymentRepository` ou exigir que todos os serviços estejam disponíveis para confirmar a transação local.

#### apps/orders-service/src/

Código executável de Orders organizado por [DDD](/conceitos/introducao-ao-ddd) em camadas.

- **Responsabilidade e limites:** Entrypoints, composition roots, domínio, aplicação, infraestrutura e apresentação.
- **Exemplo concreto:** A mesma regra de confirmar pagamento pode ser chamada por consumer ou teste sem SQS.
- **O que evitar:** Manter todos os handlers e regras em um service gigante.

#### apps/orders-service/src/main.ts

Entrypoint gRPC para chamadas internas de Gateway.

- **Responsabilidade e limites:** Iniciar transporte, autenticação, health checks e shutdown; não ativar polling.
- **Exemplo concreto:** Escalar 3 réplicas gRPC sem iniciar 3 consumidores extras.
- **O que evitar:** Inicializar workers como efeito colateral de imports.

```ts main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(
  OrdersModule, { transport: Transport.GRPC,
    options: { url: '0.0.0.0:50052', package: 'commerce.orders.v1',
      protoPath: ordersProtoPath } });
app.enableShutdownHooks();
await app.listen();
// Credenciais/TLS, health e interceptor de identidade exigem configuração.
```

#### apps/orders-service/src/worker.ts

Entrypoint sem porta gRPC para background jobs.

- **Responsabilidade e limites:** Iniciar publisher do outbox local e consumidor `PaymentCaptured`, com shutdown e concorrência limitada.
- **Exemplo concreto:** Workload ECS executa `node dist/worker.js` e usa task role de mensagens.
- **O que evitar:** Compartilhar lifecycle do HTTP ou deixar promises em voo sem drenagem.

```ts worker.ts
const ctx = await NestFactory.createApplicationContext(WorkerModule);
ctx.enableShutdownHooks();
// Providers implementam start/stop e drenagem no lifecycle.
```

#### apps/orders-service/src/orders.module.ts

Composition root dos componentes usados pela API de Orders.

- **Responsabilidade e limites:** Registrar use cases, adapter gRPC Catalog, banco próprio e controllers; não iniciar workers.
- **Exemplo concreto:** Use case recebe repository/UoW por token e quote port.
- **O que evitar:** Importar `CatalogModule` de outro app em vez de usar contrato gRPC.

```ts orders.module.ts
@Module({
  controllers: [OrdersGrpcController],
  providers: [PlaceOrderUseCase, GetOrderUseCase, ConfirmPaymentUseCase,
    { provide: CATALOG_QUOTE, useClass: CatalogGrpcAdapter }],
  exports: [ConfirmPaymentUseCase],
})
export class OrdersModule {}
// Registrar DataSource, UoW, tokens/factories e dependências de configuração.
```

#### apps/orders-service/src/worker.module.ts

Composition root do processamento assíncrono local.

- **Responsabilidade e limites:** Montar casos de uso e workers com adapters compartilhados configurados para o DB/filas de Orders.
- **Exemplo concreto:** `PaymentCapturedConsumer` e `OutboxPublisherWorker` são ativados somente no processo worker.
- **O que evitar:** Consumir fila de Payments ou usar outbox de outro serviço.

```ts worker.module.ts
@Module({
  imports: [OrdersModule],
  providers: [PaymentCapturedConsumer, OrdersWorkerLifecycle],
})
export class WorkerModule {}
// Lifecycle instancia publisher e consumer com configuração específica.
```

#### apps/orders-service/src/domain/

Núcleo sem dependência de rede e ORM.

- **Responsabilidade e limites:** Aggregates, entidades, VOs, eventos e contratos internos.
- **Exemplo concreto:** Confirmar pagamento usa Money e transições do Order.
- **O que evitar:** Usar protobuf como modelo de negócio.

#### apps/orders-service/src/domain/aggregates/

Roots que controlam unidade de consistência de pedido.

- **Responsabilidade e limites:** Proteger status, snapshot dos itens, total e eventos.
- **Exemplo concreto:** `OrderPlaced` representa criação válida do aggregate.
- **O que evitar:** Atualizar item de pedido diretamente por outra transação ignorando root.

#### apps/orders-service/src/domain/aggregates/order.aggregate.ts

Controla criação e confirmação de pagamento, sem realizar I/O. Registra fatos internos pendentes.

- **Responsabilidade e limites:** Identidade, estado, valor, itens e transições; reidratação sem novos eventos.
- **Exemplo concreto:** Captura de valor divergente é rejeitada; confirmação repetida da mesma referência não produz novo efeito.
- **O que evitar:** Marcar pago no callback do frontend, publicar SNS no aggregate ou expor setter de status.

```ts order.aggregate.ts
export type OrderStatus = 'PENDING_PAYMENT' | 'PAID';

export class Order {
  private status: OrderStatus = 'PENDING_PAYMENT';
  private paymentId?: string;
  private events: OrderDomainEvent[] = [];

  private constructor(readonly id: string, readonly customerId: string,
    readonly items: readonly OrderItem[], readonly total: Money) {}

  static place(id: string, customerId: string,
               items: readonly OrderItem[], currency: string) {
    if (!items.length) throw new Error('Pedido sem itens');
    const total = items.reduce((sum, item) => sum.add(item.total),
      new Money(0n, currency));
    const order = new Order(id, customerId, Object.freeze([...items]), total);
    order.events.push(new OrderPlacedEvent(id, total));
    return order;
  }

  // Reidrata status, itens, paymentId e total, sem eventos novos.
  static restore(saved: { id: string; customerId: string; total: Money;
      items: readonly OrderItem[]; status: OrderStatus; paymentId: string | null }) {
    const order = new Order(saved.id, saved.customerId,
      Object.freeze([...saved.items]), saved.total);
    order.status = saved.status;
    order.paymentId = saved.paymentId ?? undefined;
    return order;
  }

  confirmPayment(paymentId: string, amount: Money) {
    if (!this.total.equals(amount)) throw new Error('Valor divergente');
    if (this.status === 'PAID' && this.paymentId === paymentId) return;
    if (this.status !== 'PENDING_PAYMENT') throw new Error('Transição inválida');
    this.paymentId = paymentId;
    this.status = 'PAID';
    this.events.push(new OrderPaidEvent(this.id, paymentId));
  }

  get currentStatus() { return this.status; }
  get paidWith() { return this.paymentId; }
  getEvents() { return [...this.events]; }
}
```

#### apps/orders-service/src/domain/entities/

Entidades internas do aggregate de pedido.

- **Responsabilidade e limites:** Identidade da linha, snapshot de preço, quantidade e invariantes.
- **Exemplo concreto:** Dois itens iguais podem ter identificadores diferentes.
- **O que evitar:** Usar produto remoto como entidade interna do pedido.

#### apps/orders-service/src/domain/entities/order-item.entity.ts

Representa item histórico do pedido e versão de preço do catálogo.

- **Responsabilidade e limites:** Preservar valor unitário, produto, quantidade e versão; impedir quantidades inválidas.
- **Exemplo concreto:** Preço atual pode mudar depois do pedido, sem alterar seu total histórico.
- **O que evitar:** Buscar preço atual toda vez que ler pedido.

```ts order-item.entity.ts
export class OrderItem {
  constructor(readonly id: string, readonly productId: string,
    readonly quantity: number, readonly unitPrice: Money,
    readonly priceVersion: number) {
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

#### apps/orders-service/src/domain/value-objects/

Conceitos definidos por valor, sem identidade própria.

- **Responsabilidade e limites:** Representações imutáveis e operações semânticas.
- **Exemplo concreto:** Money protege igualdade de moeda e valor.
- **O que evitar:** Criar VOs dependentes de banco.

#### apps/orders-service/src/domain/value-objects/money.vo.ts

Representa dinheiro em unidades menores com bigint.

- **Responsabilidade e limites:** Somar apenas moedas compatíveis, comparar valores e serializar por representação textual.
- **Exemplo concreto:** 1250 unidades menores BRL representam R$ 12,50; não presumir duas casas em toda moeda.
- **O que evitar:** Usar float para contabilidade ou `JSON.stringify` em bigint sem conversão.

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

#### apps/orders-service/src/domain/events/

Fatos internos produzidos por mudanças válidas.

- **Responsabilidade e limites:** Identidade estável, instante, `aggregateId` e dados mínimos.
- **Exemplo concreto:** `OrderPlaced` é transformado em Integration Event dentro da transação.
- **O que evitar:** Depender de tópico SNS no domínio.

#### apps/orders-service/src/domain/events/order-placed.event.ts

Fato de criação do pedido no domínio, convertido em evento durável após persistência.

- **Responsabilidade e limites:** Identificar pedido e total; não carregar dados privados desnecessários.
- **Exemplo concreto:** Payment recebe contrato externo com `orderId`, moeda e valor.
- **O que evitar:** Publicar antes do commit.

```ts order-placed.event.ts
export class OrderPlacedEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  readonly type = 'OrderPlaced';
  constructor(readonly aggregateId: string, readonly total: Money) {}
}
```

#### apps/orders-service/src/domain/events/order-paid.event.ts

Fato de pedido atualizado para `PAID` após validação da captura.

- **Responsabilidade e limites:** Carregar `orderId` e `paymentId`; consumer externo pode reagir.
- **Exemplo concreto:** Fulfillment poderá ouvir `orders.paid.v1`.
- **O que evitar:** Confundir pagamento capturado com pedido entregue ou repasse liquidado.

```ts order-paid.event.ts
export class OrderPaidEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  readonly type = 'OrderPaid';
  constructor(readonly aggregateId: string, readonly paymentId: string) {}
}
```

#### apps/orders-service/src/domain/repositories/

Contratos de persistência do aggregate.

- **Responsabilidade e limites:** Métodos com semântica explícita e controle concorrente.
- **Exemplo concreto:** `findForUpdate` bloqueia registro na unidade de trabalho atual.
- **O que evitar:** Retornar `QueryBuilder` ou ORM entity ao núcleo.

#### apps/orders-service/src/domain/repositories/order.repository.ts

Interface interna de persistência de Orders.

- **Responsabilidade e limites:** Inserir, localizar, atualizar e bloquear quando necessária alteração concorrente.
- **Exemplo concreto:** Implementação TypeORM e fake respeitam a mesma semântica.
- **O que evitar:** Usar upsert para criação sem verificar conflito.

```ts order.repository.ts
export interface OrderRepository {
  insert(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  findForUpdate(id: string): Promise<Order | null>;
  update(order: Order): Promise<void>;
}
```

#### apps/orders-service/src/application/

Orquestra operações e transações do serviço.

- **Responsabilidade e limites:** Obter cotação, validar permissão, coordenar aggregate e persistência.
- **Exemplo concreto:** `PlaceOrder` e `ConfirmPayment` são operações diferentes.
- **O que evitar:** Misturar integração SDK no caso de uso sem limite contratual.

#### apps/orders-service/src/application/commands/

Representações de intenção de escrita.

- **Responsabilidade e limites:** Contrato tipado de operação e idempotência quando necessário.
- **Exemplo concreto:** `PlaceOrderCommand` é independente de HTTP/gRPC.
- **O que evitar:** Usar comando como evento ocorrido.

#### apps/orders-service/src/application/commands/place-order.command.ts

Comando de criação proveniente de ator verificado.

- **Responsabilidade e limites:** Produto, quantidade, chave idempotente e identidade do comprador fornecida por contexto confiável.
- **Exemplo concreto:** Gateway não envia preço final; Orders consulta Catalog.
- **O que evitar:** Aceitar `customerId` do cliente como prova de acesso.

```ts place-order.command.ts
export type PlaceOrderCommand = {
  customerId: string; productId: string;
  quantity: number; idempotencyKey: string;
};
```

#### apps/orders-service/src/application/queries/

Solicitações de leitura sem mutação de negócio.

- **Responsabilidade e limites:** Definir critérios e autorização.
- **Exemplo concreto:** `GetOrder` não cria tentativa de pagamento.
- **O que evitar:** Emitir eventos como efeito colateral de consulta.

#### apps/orders-service/src/application/queries/get-order.query.ts

Contrato interno de consulta de pedido.

- **Responsabilidade e limites:** `orderId` e identidade autorizada.
- **Exemplo concreto:** Comprador lê somente seus próprios pedidos.
- **O que evitar:** Confiar em UUID difícil de adivinhar.

```ts get-order.query.ts
export type GetOrderQuery = { orderId: string; customerId: string };
```

#### apps/orders-service/src/application/use-cases/

Orquestra casos de uso específicos.

- **Responsabilidade e limites:** Chamar domínio, portas e unidade de trabalho; separar operações de leitura/escrita.
- **Exemplo concreto:** `ConfirmPayment` usa Inbox e lock local.
- **O que evitar:** Fazer HTTP/gRPC remoto durante transação de escrita.

#### apps/orders-service/src/application/use-cases/place-order.use-case.ts

Consulta cotação confiável antes de transação, cria pedido e grava Outbox.

- **Responsabilidade e limites:** Idempotência HTTP/RPC por comprador e chave, fingerprint do comando, snapshot e commit atômico.
- **Exemplo concreto:** Se resposta se perde após commit, mesma chave recupera pedido existente.
- **O que evitar:** Nova chave a cada retry, check-then-insert sem unicidade ou publicar antes do commit.

```ts place-order.use-case.ts
@Injectable()
export class PlaceOrderUseCase {
  constructor(
    private readonly requests: IdempotencyReader,
    @Inject(CATALOG_QUOTE) private readonly catalog: CatalogQuotePort,
    @Inject(ORDER_UNIT_OF_WORK) private readonly uow: UnitOfWork<OrderTx>,
    @Inject(EVENT_MAPPER) private readonly eventMapper: EventMapper,
  ) {}

  async execute(cmd: PlaceOrderCommand) {
    const fingerprint = hashCanonicalCommand(cmd);
    // Consultar resultado anterior antes do RPC permite recuperar
    // resposta mesmo se Catalog estiver indisponível.
    const existing = await this.requests.findCompleted(
      cmd.customerId, cmd.idempotencyKey);
    if (existing) return assertSameRequest(existing, fingerprint);

    const q = await this.catalog.getQuote(cmd.productId, cmd.quantity);
    const item = new OrderItem(randomUUID(), q.productId, q.quantity,
      new Money(BigInt(q.unitMinor), q.currency), q.priceVersion);

    return this.uow.run(async tx => {
      const claim = await tx.requests.claim(
        cmd.customerId, cmd.idempotencyKey, fingerprint);
      if (claim.completed) return assertSameRequest(claim, fingerprint);
      const order = Order.place(randomUUID(), cmd.customerId,
        [item], q.currency);
      await tx.orders.insert(order);
      for (const event of order.getEvents()) {
        await tx.outbox.append(this.eventMapper.map(event));
      }
      const result = toOrderResponse(order);
      await tx.requests.complete(claim.id, result);
      return result;
    });
  }
}
// requests exige UNIQUE(customer_id, key), claim concorrente seguro,
// fingerprint e política de expiração. Cotação exige contrato de validade.
```

#### apps/orders-service/src/application/use-cases/get-order.use-case.ts

Consulta estado local autorizado.

- **Responsabilidade e limites:** Buscar por `orderId` + `customerId` ou validar política de recurso; devolver DTO sem detalhes internos.
- **Exemplo concreto:** Cliente recebe `PENDING_PAYMENT` até confirmação chegar.
- **O que evitar:** Fazer consulta ao banco de Payments para compor status a cada GET.

```ts get-order.use-case.ts
@Injectable()
export class GetOrderUseCase {
  constructor(private readonly reader: OrderReader) {}

  async execute(query: GetOrderQuery) {
    const order = await this.reader.findForCustomer(
      query.orderId, query.customerId);
    return order ? toOrderResponse(order) : null;
  }
}
```

#### apps/orders-service/src/application/use-cases/confirm-payment.use-case.ts

Consome fato `PaymentCaptured` verificado e aplica transição de forma atômica.

- **Responsabilidade e limites:** Inbox + lock + atualização de Order + Outbox; valida vínculo, moeda e valor. Falhas provocam rollback.
- **Exemplo concreto:** Após commit, reentrega é deduplicada e mensagem pode ser removida.
- **O que evitar:** Registrar Inbox em transação separada, aceitar confirmação do cliente ou ignorar divergência financeira.

```ts confirm-payment.use-case.ts
@Injectable()
export class ConfirmPaymentUseCase {
  constructor(
    @Inject(ORDER_UNIT_OF_WORK) private readonly uow: UnitOfWork<OrderTx>,
    @Inject(EVENT_MAPPER) private readonly eventMapper: EventMapper,
  ) {}

  async execute(event: PaymentCapturedEnvelope) {
    await this.uow.run(async tx => {
      if (!await tx.inbox.tryInsert(
        'orders.payment-captured', event.eventId)) return;
      const order = await tx.orders.findForUpdate(event.data.orderId);
      if (!order) throw new OrderNotFoundError();
      await assertExpectedPayment(order, event.data);
      order.confirmPayment(event.data.paymentId,
        new Money(BigInt(event.data.amountMinor), event.data.currency));
      await tx.orders.update(order);
      for (const fact of order.getEvents()) {
        await tx.outbox.append(this.eventMapper.map(fact));
      }
    });
  }
}
// Política de captura inesperada e reconciliação são necessárias.
```

#### apps/orders-service/src/application/ports/

Contratos de capacidades externas exigidas pelos casos de uso.

- **Responsabilidade e limites:** Definir semântica de cotação sem expor protobuf/SDK no núcleo.
- **Exemplo concreto:** Fake `CatalogQuotePort` permite testar criação isoladamente.
- **O que evitar:** Definir porta que aceita stub grpc-js como parâmetro.

#### apps/orders-service/src/application/ports/catalog-quote.port.ts

Contrato interno de leitura de preço de catálogo.

- **Responsabilidade e limites:** Identidade, quantidade, valor, moeda e versão; definir semântica de validade.
- **Exemplo concreto:** Orders recebe snapshot consistente para formar pedido.
- **O que evitar:** Retornar Product aggregate remoto ou expor detalhes do transporte.

```ts catalog-quote.port.ts
export interface CatalogQuotePort {
  getQuote(productId: string, quantity: number): Promise<{
    productId: string; quantity: number; unitMinor: string;
    currency: string; priceVersion: number;
  }>;
}
export const CATALOG_QUOTE = Symbol('CATALOG_QUOTE');
```

## Orders Service: infraestrutura e apresentação

O serviço persiste somente em seu banco. Outbox e Inbox são mecanismos técnicos compartilhados como código, mas tabelas e transações são locais a Orders.

#### apps/orders-service/src/infrastructure/

Adapters de persistência, integração síncrona e mensagens.

- **Responsabilidade e limites:** Implementar contratos internos, traduzir falhas e configurar recursos.
- **Exemplo concreto:** `CatalogGrpcAdapter` chama serviço externo sem levar gRPC ao domínio.
- **O que evitar:** Compartilhar conexão de Payments.

#### apps/orders-service/src/infrastructure/persistence/

Modelo físico e unidade de trabalho de Orders.

- **Responsabilidade e limites:** Entidades ORM, mappers, repository e migrations.
- **Exemplo concreto:** Pedido e outbox gravados pelo mesmo `EntityManager`.
- **O que evitar:** Usar transação global para todos os serviços.

#### apps/orders-service/src/infrastructure/persistence/order.orm-entity.ts

Tabela de pedidos. JSONB de itens é simplificação do exemplo.

- **Responsabilidade e limites:** Campos de identidade, comprador, status, moeda, total, `paymentId` e snapshot.
- **Exemplo concreto:** Snapshot preserva versão do preço.
- **O que evitar:** Usar relacionamento ORM com tabela de catálogo remota.

```ts order.orm-entity.ts
@Entity('orders')
export class OrderOrmEntity {
  @PrimaryColumn('uuid') id!: string;
  @Column('uuid', { name: 'customer_id' }) customerId!: string;
  @Column('text') status!: OrderStatus;
  @Column('bigint', { name: 'total_minor' }) totalMinor!: string;
  @Column('char', { length: 3 }) currency!: string;
  @Column('jsonb') items!: unknown[];
  @Column('uuid', { name: 'payment_id', nullable: true })
  paymentId!: string | null;
}
```

#### apps/orders-service/src/infrastructure/persistence/order.mapper.ts

Traduz aggregate para row e row para aggregate.

- **Responsabilidade e limites:** Serializar unidades menores como string e restaurar eventos vazios; preservar status.
- **Exemplo concreto:** Order `PAID` reidratado continua `PAID`.
- **O que evitar:** Usar factory place durante leitura.

```ts order.mapper.ts
export function toDomain(row: OrderOrmEntity) {
  return Order.restore({
    id: row.id, customerId: row.customerId, status: row.status,
    total: new Money(BigInt(row.totalMinor), row.currency),
    items: restoreItems(row.items), paymentId: row.paymentId,
  });
}
// O mapper inverso, toPersistence, também é necessário.
```

#### apps/orders-service/src/infrastructure/persistence/order.repository.impl.ts

Repository concreto usa `EntityManager` local.

- **Responsabilidade e limites:** Consultas parametrizadas, lock pessimista e escrita explícita.
- **Exemplo concreto:** `findForUpdate` só funciona dentro de transação apropriada.
- **O que evitar:** Consultar tabela Catalog pelo mesmo manager.

```ts order.repository.impl.ts
export class OrderRepositoryImpl implements OrderRepository {
  constructor(private readonly em: EntityManager) {}
  async findById(id: string) {
    const row = await this.em.findOneBy(OrderOrmEntity, { id });
    return row ? toDomain(row) : null;
  }
  async findForUpdate(id: string) {
    const row = await this.em.findOne(OrderOrmEntity, {
      where: { id }, lock: { mode: 'pessimistic_write' },
    });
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

#### apps/orders-service/src/infrastructure/persistence/order-unit-of-work.ts

Fronteira de transação de Orders. Instancia adapters usando mesmo manager do `DataSource` próprio.

- **Responsabilidade e limites:** Commit/rollback de pedido, Inbox, Outbox e idempotência. Não chama rede durante callback.
- **Exemplo concreto:** Falha ao gravar outbox reverte inserção do pedido.
- **O que evitar:** Usar repository global para uma parte do workflow.

```ts order-unit-of-work.ts
@Injectable()
export class OrderUnitOfWork implements UnitOfWork<OrderTx> {
  constructor(private readonly ordersDb: DataSource) {}
  run<T>(work: (tx: OrderTx) => Promise<T>): Promise<T> {
    return this.ordersDb.transaction(em => work({
      orders: new OrderRepositoryImpl(em),
      inbox: new InboxRepository(em),
      outbox: new OutboxRepository(em),
      requests: new IdempotencyRepository(em),
    }));
  }
}
// IdempotencyRepository e OrderTx são auxiliares a implementar.
```

#### apps/orders-service/src/infrastructure/persistence/migrations/

Migrations exclusivas do banco Orders.

- **Responsabilidade e limites:** Criar orders, outbox, inbox, tabela de idempotência e constraints/índices.
- **Exemplo concreto:** Rodar job de migration antes de deploy que precisa de campo novo.
- **O que evitar:** Fazer uma migration cross-service coordenada como regra.

#### apps/orders-service/src/infrastructure/integrations/

Adapters de chamadas para outros serviços.

- **Responsabilidade e limites:** Autenticar serviço, propagar deadline e aplicar políticas de resiliência.
- **Exemplo concreto:** Catalog consultado por DNS privado.
- **O que evitar:** Acessar banco remoto para evitar RPC.

#### apps/orders-service/src/infrastructure/integrations/catalog-grpc.adapter.ts

Implementa `CatalogQuotePort` usando cliente gRPC gerado.

- **Responsabilidade e limites:** Mapear resposta e falha de transporte, autenticar e limitar chamada; preservar orçamento de deadline da requisição.
- **Exemplo concreto:** Se Catalog indisponível, criação pode falhar com 503 sem persistir pedido incorreto.
- **O que evitar:** Criar pedido com preço zero em fallback ou assumir que timeout cancela efeito remoto.

```ts catalog-grpc.adapter.ts
@Injectable()
export class CatalogGrpcAdapter implements CatalogQuotePort {
  constructor(private readonly stub: CatalogServiceClient,
              private readonly credentials: ServiceCredentials) {}

  async getQuote(productId: string, quantity: number) {
    const deadline = remainingDeadline(500); // limite local dentro do orçamento
    const q = await unaryGetQuote(this.stub, { productId, quantity },
      await this.credentials.metadataFor(), deadline);
    return validateQuote(q);
  }
}
// Reutilizar canal, validar identidade remota e contrato.
```

#### apps/orders-service/src/infrastructure/messaging/

Adapta fatos internos e mensagens recebidas.

- **Responsabilidade e limites:** Mapper de integração, consumer e validação runtime.
- **Exemplo concreto:** `PaymentCapturedConsumer` delega `ConfirmPayment`.
- **O que evitar:** Implementar transição de estado diretamente no consumer.

#### apps/orders-service/src/infrastructure/messaging/order-event.mapper.ts

Converte fatos de domínio em envelope versionado; preserva `eventId`.

- **Responsabilidade e limites:** Selecionar dados públicos mínimos e serializar valores. Injetar contrato do mapper no use case para evitar dependência de infrastructure.
- **Exemplo concreto:** `OrderPlaced` → `orders.placed.v1`; `OrderPaid` → `orders.paid.v1`.
- **O que evitar:** Gerar ID novo em retry.

```ts order-event.mapper.ts
@Injectable()
export class OrderEventMapper implements EventMapper {
  map(event: OrderDomainEvent): EventEnvelope<unknown> {
    const common = { eventId: event.eventId, aggregateId: event.aggregateId,
      occurredAt: event.occurredAt };
    if (event instanceof OrderPlacedEvent) return { ...common,
      type: 'orders.placed.v1',
      data: { orderId: event.aggregateId,
        totalMinor: event.total.minor.toString(), currency: event.total.currency } };
    if (event instanceof OrderPaidEvent) return { ...common,
      type: 'orders.paid.v1',
      data: { orderId: event.aggregateId, paymentId: event.paymentId } };
    throw new Error('Evento desconhecido');
  }
}
```

#### apps/orders-service/src/infrastructure/messaging/payment-captured.consumer.ts

Driving adapter de eventos da fila Orders.

- **Responsabilidade e limites:** Validar envelope, tipo e origem autorizada; chamar use case. Worker remove mensagem após sucesso.
- **Exemplo concreto:** Duplicata já processada retorna normalmente.
- **O que evitar:** Deletar mensagem antes do commit ou assumir que toda mensagem SQS é confiável.

```ts payment-captured.consumer.ts
@Injectable()
export class PaymentCapturedConsumer {
  constructor(private readonly confirm: ConfirmPaymentUseCase) {}
  async handle(raw: unknown) {
    const event = paymentCapturedEnvelopeSchema.parse(raw);
    await this.confirm.execute(event);
  }
}
```

#### apps/orders-service/src/presentation/

Fronteira síncrona do serviço.

- **Responsabilidade e limites:** Validação, autenticação, autorização e tradução para RPC.
- **Exemplo concreto:** Gateway chama `PlaceOrder`/`GetOrder` sem acessar internals.
- **O que evitar:** Expor entidade ORM como resposta.

#### apps/orders-service/src/presentation/grpc/

Implementações de métodos Protocol Buffers.

- **Responsabilidade e limites:** Converter request e metadata verificada em comandos, traduzir erros gRPC.
- **Exemplo concreto:** Pedido não localizado vira `NOT_FOUND`.
- **O que evitar:** Usar metadata `x-user-id` sem verificação.

#### apps/orders-service/src/presentation/grpc/orders.grpc.controller.ts

Servidor RPC de Orders, não controller REST.

- **Responsabilidade e limites:** Validar credencial serviço-a-serviço e contexto de usuário, payload e autorização; propagar deadline.
- **Exemplo concreto:** `PlaceOrder` retorna ID e estado local, sem esperar captura.
- **O que evitar:** Confiar exclusivamente no gateway para autorização de recurso.

```ts orders.grpc.controller.ts
@Controller()
export class OrdersGrpcController {
  constructor(private readonly place: PlaceOrderUseCase,
              private readonly get: GetOrderUseCase) {}
  @GrpcMethod('OrdersService', 'PlaceOrder')
  async placeOrder(req: PlaceOrderRequest, metadata: Metadata) {
    const actor = await verifyInternalActor(metadata);
    return this.place.execute({
      customerId: actor.customerId,
      productId: validateId(req.productId),
      quantity: validateQuantity(req.quantity),
      idempotencyKey: validateKey(req.idempotencyKey),
    });
  }
  @GrpcMethod('OrdersService', 'GetOrder')
  async getOrder(req: GetOrderRequest, metadata: Metadata) {
    const actor = await verifyInternalActor(metadata);
    const found = await this.get.execute({ orderId: validateId(req.orderId),
      customerId: actor.customerId });
    if (!found) throw new RpcException({
      code: status.NOT_FOUND, message: 'Pedido inexistente' });
    return found;
  }
}
```

## Payments Service — domínio financeiro e recuperação

Payments é proprietário de tentativas e capturas. A criação de uma tentativa ocorre por evento `OrderPlaced`. O envio ao PSP fica fora da transação e precisa de idempotência e reconciliação. O exemplo é deliberadamente reduzido: pagamentos reais exigem regras de autorização, captura parcial, estorno, conciliação e controles adicionais.

#### apps/payments-service/

Aplicação independente responsável por ciclo de vida financeiro.

- **Responsabilidade e limites:** Banco e role próprios, endpoint HTTP de webhook e worker SQS.
- **Exemplo concreto:** Payments fica indisponível sem impedir necessariamente criação local de pedido; status permanece pendente.
- **O que evitar:** Atualizar Orders diretamente ou declarar pago sem confirmação externa.

#### apps/payments-service/src/

Código de Payments organizado por domínio, aplicação, infraestrutura e transporte.

- **Responsabilidade e limites:** Isolar integração PSP do núcleo e separar processos.
- **Exemplo concreto:** Webhook e consumer reutilizam regras de aplicação.
- **O que evitar:** Misturar captura com faturamento SaaS ou repasse.

#### apps/payments-service/src/main.ts

Entrypoint HTTP para webhook do PSP; ingresso ALB dedicado/roteado.

- **Responsabilidade e limites:** Preservar raw body quando protocolo exige assinatura, configurar segurança e shutdown.
- **Exemplo concreto:** PSP envia evento para endpoint `/webhooks/payments`.
- **O que evitar:** Expor endpoints administrativos publicamente ou reconstruir JSON para verificar assinatura.

```ts main.ts
const app = await NestFactory.create(PaymentsModule, { rawBody: true });
app.enableShutdownHooks();
await app.listen(3000);
// Configurar porta por env e limites, autenticação de webhook, health.
```

#### apps/payments-service/src/worker.ts

Processo de consumo de `OrderPlaced`, publicação de Outbox e reconciliação.

- **Responsabilidade e limites:** Iniciar jobs controlados; recuperar tentativas pendentes; drenar no shutdown.
- **Exemplo concreto:** PSP timeout gera tentativa a reconciliar; não bloquear API webhook.
- **O que evitar:** Executar jobs concorrentes sem lease/lock.

#### apps/payments-service/src/payments.module.ts

Composition root do serviço financeiro.

- **Responsabilidade e limites:** Registrar `DataSource` próprio, gateway port, use cases e webhook; disponibilizar capacidades ao worker.
- **Exemplo concreto:** PSP adapter é injetado por token.
- **O que evitar:** Importar `OrderRepository` de outro serviço.

#### apps/payments-service/src/worker.module.ts

Monta lifecycle dos consumidores e jobs de reconciliação/publicação.

- **Responsabilidade e limites:** Configurar fila Payments, outbox local e concorrência conforme PSP.
- **Exemplo concreto:** Workers podem escalar sem aumentar servidor de webhook.
- **O que evitar:** Inicializar consumidor Orders com credenciais Payments.

#### apps/payments-service/src/domain/

Modelo interno de pagamento independente de provedor.

- **Responsabilidade e limites:** Aggregate, evento capturado e contrato de persistência.
- **Exemplo concreto:** Status financeiro não depende de enum do PSP.
- **O que evitar:** Usar classe de domínio de Orders para Money; implementar valor local ou contrato governado.

#### apps/payments-service/src/domain/payment.aggregate.ts

Representa tentativa durável e transições. Valores são bigint locais, não import de domínio de Orders.

- **Responsabilidade e limites:** Identidade, pedido, valor, moeda, status e referência de provedor; validar captura.
- **Exemplo concreto:** Repetir confirmação da mesma captura não gera novo fato.
- **O que evitar:** Marcar `CAPTURED` em mera solicitação de cobrança.

```ts payment.aggregate.ts
export class Payment {
  private status: 'PENDING' | 'SUBMITTED' | 'CAPTURED' = 'PENDING';
  constructor(readonly id: string, readonly orderId: string,
    readonly amountMinor: bigint, readonly currency: string) {
    if (amountMinor < 0n) throw new Error('Valor inválido');
  }
  get isTerminal() { return this.status === 'CAPTURED'; }

  capture(amount: bigint, currency: string) {
    if (this.amountMinor !== amount || this.currency !== currency) {
      throw new Error('Captura divergente');
    }
    if (this.status === 'CAPTURED') return null;
    this.status = 'CAPTURED';
    return new PaymentCapturedEvent(this.id, this.orderId, amount, currency);
  }
}
// Restore, referência PSP, versão, estorno e outros estados omitidos.
```

#### apps/payments-service/src/domain/payment-captured.event.ts

Fato interno de captura financeira confirmada.

- **Responsabilidade e limites:** Identidade, valor, moeda, `orderId` e `paymentId`.
- **Exemplo concreto:** Mapper converte para `payments.captured.v1`.
- **O que evitar:** Gerar novo evento em reentrega da mesma captura.

```ts payment-captured.event.ts
export class PaymentCapturedEvent {
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();
  constructor(readonly aggregateId: string, readonly orderId: string,
    readonly amountMinor: bigint, readonly currency: string) {}
}
```

#### apps/payments-service/src/domain/payment.repository.ts

Contrato de persistência local, incluindo tentativa idempotente e consulta com lock.

- **Responsabilidade e limites:** Localizar por pedido/referência, inserir com unicidade e atualizar estado.
- **Exemplo concreto:** Uma tentativa inicial por pedido neste exemplo; novas tentativas requerem modelo explícito.
- **O que evitar:** Permitir captura concorrente sem versionamento/lock.

```ts payment.repository.ts
export interface PaymentRepository {
  getOrCreateAttempt(orderId: string, minor: bigint,
    currency: string): Promise<Payment>;
  findForUpdateByProviderRef(ref: string): Promise<Payment | null>;
  update(payment: Payment): Promise<void>;
}
```

#### apps/payments-service/src/application/

Coordena processamento de eventos e ações do provedor.

- **Responsabilidade e limites:** Use cases de solicitação, captura e reconciliação; contrato de gateway.
- **Exemplo concreto:** Transação local antes de enviar cobrança.
- **O que evitar:** Manter lock durante requisição PSP.

#### apps/payments-service/src/application/request-payment.use-case.ts

Processa `OrderPlaced` e registra tentativa antes de I/O externo.

- **Responsabilidade e limites:** Inbox e tentativa atômicos; reentrega recupera tentativa, não cria cobrança nova. Job durável permite retomada.
- **Exemplo concreto:** Crash após commit antes de PSP: reconciliador busca tentativa pendente.
- **O que evitar:** Deduplicar evento e perder trabalho externo ainda não executado.

```ts request-payment.use-case.ts
@Injectable()
export class RequestPaymentUseCase {
  constructor(
    @Inject(PAYMENT_UNIT_OF_WORK) private readonly uow: UnitOfWork<PaymentTx>,
    private readonly reconcile: ReconcilePaymentUseCase,
  ) {}

  async execute(event: OrderPlacedEnvelope) {
    const attempt = await this.uow.run(async tx => {
      await tx.inbox.tryInsert('payments.order-placed', event.eventId);
      return tx.payments.getOrCreateAttempt(event.data.orderId,
        BigInt(event.data.totalMinor), event.data.currency);
    });
    // Recuperar tentativa existente em reentregas e validar valor/moeda.
    await this.reconcile.execute(attempt.id);
  }
}
// A reconciliação usa lease e referência estável; não deve
// regredir estado CAPTURED se webhook chegar antes da resposta.
```

#### apps/payments-service/src/application/record-capture.use-case.ts

Recebe captura já autenticada e a registra atomicamente.

- **Responsabilidade e limites:** Inbox por evento de provedor e conta, lock de tentativa, validação financeira, estado e Outbox.
- **Exemplo concreto:** Duplicata de webhook não produz novo `PaymentCaptured`.
- **O que evitar:** Confiar em `orderId` do webhook sem referência registrada.

```ts record-capture.use-case.ts
@Injectable()
export class RecordCaptureUseCase {
  constructor(
    @Inject(PAYMENT_UNIT_OF_WORK) private readonly uow: UnitOfWork<PaymentTx>,
    @Inject(PAYMENT_EVENT_MAPPER) private readonly mapper: PaymentEventMapperPort,
  ) {}

  async execute(input: VerifiedCapture) {
    await this.uow.run(async tx => {
      if (!await tx.inbox.tryInsert(
        input.providerAccount, input.providerEventId)) return;
      const payment = await tx.payments.findForUpdateByProviderRef(
        input.providerRef);
      if (!payment) throw new Error('Tentativa não correlacionada');
      const event = payment.capture(BigInt(input.amountMinor), input.currency);
      if (event) {
        await tx.payments.update(payment);
        await tx.outbox.append(this.mapper.map(event));
      }
    });
  }
}
```

#### apps/payments-service/src/application/reconcile-payment.use-case.ts

Recupera resultado de operação ambígua. Timeout pode significar que PSP aceitou cobrança mas resposta não chegou.

- **Responsabilidade e limites:** Consultar PSP por referência estável, validar valor e identidade, aplicar resultado monotônico. Job controla leases e retentativas.
- **Exemplo concreto:** Tentativa `PENDING` com captura confirmada externamente é recuperada e gera evento.
- **O que evitar:** Repetir cobrança indiscriminadamente ou sobrescrever `CAPTURED` com `SUBMITTED`.

```ts reconcile-payment.use-case.ts
@Injectable()
export class ReconcilePaymentUseCase {
  constructor(
    private readonly reader: PaymentReader,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGatewayPort,
    private readonly recordCapture: RecordCaptureUseCase,
    private readonly submission: PaymentSubmission,
  ) {}

  async execute(attemptId: string) {
    const attempt = await this.reader.findById(attemptId);
    if (!attempt || attempt.isTerminal) return;
    const result = await this.gateway.lookup(attempt.id);
    if (result.kind === 'CAPTURED') {
      await this.recordCapture.execute(toVerifiedCapture(result, attempt));
    } else if (result.kind === 'NOT_FOUND' && canSafelySubmit(attempt)) {
      await this.submission.submitWithStableKey(attempt);
    }
    // UNKNOWN: reagendar/reconciliar, não inferir ausência.
  }
}
```

#### apps/payments-service/src/application/payment-gateway.port.ts

Contrato interno do PSP, independente de fornecedor.

- **Responsabilidade e limites:** Submit idempotente e lookup por referência; distinguir resultado ambíguo de falha permanente.
- **Exemplo concreto:** Substituir PSP exige preservar semântica e reconciliação.
- **O que evitar:** Expor SDK proprietário no use case.

```ts payment-gateway.port.ts
export interface PaymentGatewayPort {
  submit(attemptId: string, amountMinor: string,
    currency: string): Promise<SubmissionResult>;
  lookup(attemptId: string): Promise<LookupResult>;
}
export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');
// Tipos de resultado devem distinguir CAPTURED, PENDING, NOT_FOUND e UNKNOWN.
```

#### apps/payments-service/src/infrastructure/

Adapters técnicos internos de Payments.

- **Responsabilidade e limites:** Persistência, PSP e mensageria.
- **Exemplo concreto:** Provider externo traduzido por adapter.
- **O que evitar:** Acessar DB de Orders.

#### apps/payments-service/src/infrastructure/persistence/

Modelo físico e transações do serviço financeiro.

- **Responsabilidade e limites:** Tentativas, referências, Inbox, Outbox e migrations.
- **Exemplo concreto:** Restrição única por conta e referência do provedor impede ambiguidade.
- **O que evitar:** Registrar dados de cartão desnecessários.

#### apps/payments-service/src/infrastructure/persistence/payment.orm-entity.ts

Tabela local de tentativas.

- **Responsabilidade e limites:** IDs, pedido externo como referência sem FK cross-database, moeda, valor, status, referência PSP e versão/lease.
- **Exemplo concreto:** `orderId` é referência contratual, não relação ORM com Orders.
- **O que evitar:** Criar FK para banco remoto ou usar float.

```ts payment.orm-entity.ts
@Entity('payments')
export class PaymentOrmEntity {
  @PrimaryColumn('uuid') id!: string;
  @Column('uuid', { name: 'order_id', unique: true }) orderId!: string;
  @Column('bigint', { name: 'amount_minor' }) amountMinor!: string;
  @Column('char', { length: 3 }) currency!: string;
  @Column('text') status!: string;
  @Column('text', { name: 'provider_ref', nullable: true })
  providerRef!: string | null;
}
// Exemplo de tentativa inicial única; definir índice composto
// de provider + account + providerRef e lease/version nas migrations.
```

#### apps/payments-service/src/infrastructure/persistence/payment.repository.impl.ts

Repository TypeORM local com operações idempotentes.

- **Responsabilidade e limites:** `INSERT ON CONFLICT`, leitura com lock, validação de referência e atualização monotônica.
- **Exemplo concreto:** Reentrega de `OrderPlaced` recupera tentativa existente.
- **O que evitar:** Criar tentativa a cada entrega.

```ts payment.repository.impl.ts
export class PaymentRepositoryImpl implements PaymentRepository {
  constructor(private readonly em: EntityManager) {}

  async getOrCreateAttempt(orderId: string, amountMinor: bigint, currency: string) {
    await this.em.query(
      'INSERT INTO payments(id,order_id,amount_minor,currency,status) ' +
      'VALUES($1,$2,$3,$4,$5) ON CONFLICT(order_id) DO NOTHING',
      [randomUUID(), orderId, amountMinor.toString(), currency, 'PENDING']);
    const row = await this.em.findOneByOrFail(PaymentOrmEntity, { orderId });
    if (BigInt(row.amountMinor) !== amountMinor || row.currency !== currency) {
      throw new Error('Tentativa existente com valor divergente');
    }
    return toDomain(row);
  }
  // Demais métodos: busca por providerRef com lock e atualização monotônica.
}
```

#### apps/payments-service/src/infrastructure/persistence/payment-unit-of-work.ts

Unit of Work do banco Payments, isolada da de Orders.

- **Responsabilidade e limites:** Vincular repository, inbox e outbox ao manager local.
- **Exemplo concreto:** Capture + Outbox confirmados juntos.
- **O que evitar:** Tentar commit simultâneo em dois bancos com uma UoW.

```ts payment-unit-of-work.ts
@Injectable()
export class PaymentUnitOfWork implements UnitOfWork<PaymentTx> {
  constructor(private readonly paymentsDb: DataSource) {}

  run<T>(work: (tx: PaymentTx) => Promise<T>): Promise<T> {
    return this.paymentsDb.transaction(em => work({
      payments: new PaymentRepositoryImpl(em),
      inbox: new InboxRepository(em),
      outbox: new OutboxRepository(em),
    }));
  }
}
```

#### apps/payments-service/src/infrastructure/persistence/migrations/

Evolução exclusiva do banco financeiro.

- **Responsabilidade e limites:** Criar tabelas, índices, constraints, outbox/inbox e estruturas de recuperação.
- **Exemplo concreto:** Deploy de Payments não altera schema Orders.
- **O que evitar:** Migrar todos os serviços em lockstep.

#### apps/payments-service/src/infrastructure/integrations/

Integrações externas de Payments.

- **Responsabilidade e limites:** Timeout, credenciais, verificação de respostas, idempotência e reconciliação.
- **Exemplo concreto:** PSP chamado com `attemptId` estável.
- **O que evitar:** Repetir POST financeiro sem saber efeito anterior.

#### apps/payments-service/src/infrastructure/integrations/psp-http.adapter.ts

Implementa `PaymentGatewayPort` via HTTP.

- **Responsabilidade e limites:** Enviar chave idempotente quando suportada, autenticar, validar contrato e classificar falhas.
- **Exemplo concreto:** Timeout é `UNKNOWN`, não falha definitiva.
- **O que evitar:** Assumir HTTP 200 como captura ou aceitar segredo via body.

```ts psp-http.adapter.ts
@Injectable()
export class PspHttpAdapter implements PaymentGatewayPort {
  constructor(@Inject(PSP_CONFIG) private readonly psp: PspConfig) {}

  async submit(attemptId: string, amountMinor: string,
               currency: string): Promise<SubmissionResult> {
    let response: Response;
    try {
      response = await fetch(this.psp.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json',
          authorization: 'Bearer ' + this.psp.token,
          'idempotency-key': attemptId },
        body: JSON.stringify({ reference: attemptId, amountMinor, currency }),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      return { kind: 'UNKNOWN' }; // timeout ou rede: a cobrança pode existir
    }
    return parseProviderSubmission(response);
  }
}
// Contrato, idempotência e lookup dependem do PSP real.
```

#### apps/payments-service/src/infrastructure/messaging/

Adapters de mensagens e tradução de eventos financeiros.

- **Responsabilidade e limites:** Consumer `OrderPlaced` e mapper `PaymentCaptured`.
- **Exemplo concreto:** Validação de contratos externos antes de aplicação.
- **O que evitar:** Processar mensagens de tópico não autorizado.

#### apps/payments-service/src/infrastructure/messaging/order-placed.consumer.ts

Recebe `OrderPlacedV1` da fila Payments e delega tentativa.

- **Responsabilidade e limites:** Validar schema, tipo e origem; retornar sucesso apenas quando efeito local e trabalho externo forem recuperáveis.
- **Exemplo concreto:** Evento duplicado reutiliza tentativa.
- **O que evitar:** Gerar nova chave de PSP por reentrega.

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

#### apps/payments-service/src/infrastructure/messaging/payment-event.mapper.ts

Transforma fato interno em contrato externo.

- **Responsabilidade e limites:** Preservar `eventId` e serializar bigint como string; não publicar dados de cartão.
- **Exemplo concreto:** `payments.captured.v1` inclui `orderId`, `paymentId`, amountMinor e currency.
- **O que evitar:** Expor referência secreta de integração.

```ts payment-event.mapper.ts
@Injectable()
export class PaymentEventMapper implements PaymentEventMapperPort {
  map(event: PaymentCapturedEvent): EventEnvelope<PaymentCapturedV1> {
    return { eventId: event.eventId, aggregateId: event.aggregateId,
      occurredAt: event.occurredAt, type: 'payments.captured.v1',
      data: { orderId: event.orderId, paymentId: event.aggregateId,
        amountMinor: event.amountMinor.toString(), currency: event.currency } };
  }
}
```

#### apps/payments-service/src/presentation/

Entrada pública limitada ao webhook do PSP.

- **Responsabilidade e limites:** Validação de transporte e tradução para aplicação.
- **Exemplo concreto:** Webhook não exige credencial de usuário final, mas autenticação específica do fornecedor.
- **O que evitar:** Tratar webhook como endpoint anônimo sem verificação.

#### apps/payments-service/src/presentation/http/

Transporte HTTP do webhook.

- **Responsabilidade e limites:** Verificar raw bytes e assinatura, limitar tamanho, responder conforme contrato.
- **Exemplo concreto:** ALB encaminha somente path aprovado.
- **O que evitar:** Usar rota genérica que encaminha qualquer request a Payments.

#### apps/payments-service/src/presentation/http/payment-webhook.controller.ts

Verifica autenticidade e replay conforme protocolo PSP, e delega captura.

- **Responsabilidade e limites:** Correlacionar evento à tentativa registrada, responder após persistência; erros seguem contrato do provedor.
- **Exemplo concreto:** Duplicata legítima recebe sucesso após deduplicação.
- **O que evitar:** Confiar em JSON não assinado ou marcar pedido pago diretamente.

```ts payment-webhook.controller.ts
@Controller('webhooks/payments')
export class PaymentWebhookController {
  constructor(private readonly verifier: ProviderWebhookVerifier,
              private readonly capture: RecordCaptureUseCase) {}
  @Post()
  @HttpCode(200)
  async handle(@Req() req: RawBodyRequest<Request>) {
    const event = await this.verifier.verifyAndParse(req.rawBody, req.headers);
    if (event.type === 'capture') await this.capture.execute(event.capture);
    return { received: true };
  }
}
```

## Packages: contratos versionados

Bibliotecas compartilhadas são dependências de build, não serviços que executam em runtime. Compartilhar modelos de domínio ou repositories entre contextos torna os serviços fortemente acoplados; compartilhar contratos de transporte e mecanismos técnicos é aceitável com governança e compatibilidade. Cada serviço fixa versões compatíveis e empacota sua própria cópia.

#### packages/

Workspaces de código reutilizável, sem ownership de dados de negócio.

- **Responsabilidade e limites:** Contratos, mensageria, observabilidade e resiliência. Definir APIs públicas e limites de imports.
- **Exemplo concreto:** Orders e Gateway usam o mesmo contrato protobuf, mas não compartilham Order aggregate.
- **O que evitar:** Transformar packages em um shared monolith ou exigir upgrade de todos os serviços para mudança local.

#### packages/contracts/

Catálogo de interfaces públicas entre serviços.

- **Responsabilidade e limites:** Protobuf, schemas de eventos e geração de stubs; compatibilidade de evolução e ownership do produtor.
- **Exemplo concreto:** Gateway usa Orders v1, enquanto Orders pode adicionar campos opcionais sem forçar redeploy do gateway.
- **O que evitar:** Exportar entidades, ORM, segredos ou métodos privados de serviços.

#### packages/contracts/proto/

Contratos de comunicação gRPC. Arquivo .proto descreve mensagens e serviços; o código gerado é artefato.

- **Responsabilidade e limites:** Versionar namespace, números de campos, métodos e semântica.
- **Exemplo concreto:** Adicionar campo novo com tag nunca usada é normalmente compatível em nível de wire, mas semântica ainda precisa revisão.
- **O que evitar:** Renumerar ou reutilizar tags removidas; alterar tipo sem verificar compatibilidade.

#### packages/contracts/proto/catalog/

Namespace de contratos de Catalog, com ownership desse serviço.

- **Responsabilidade e limites:** Agrupar versões e capacidades públicas.
- **Exemplo concreto:** Catalog pode lançar v2 mantendo v1 durante transição.
- **O que evitar:** Colocar contrato Orders dentro do namespace Catalog.

#### packages/contracts/proto/catalog/v1/

Primeira versão pública do protocolo Catalog.

- **Responsabilidade e limites:** Manter schema e semântica compatíveis; reservar números removidos.
- **Exemplo concreto:** `GetQuote` v1 preserva moeda e representação de valor.
- **O que evitar:** Remover campo obrigatório para regra sem migração de consumidores.

#### packages/contracts/proto/catalog/v1/catalog.proto

Define o serviço Catalog e as mensagens de cotação. Valor monetário usa string decimal de unidades menores para interoperabilidade e precisão.

- **Responsabilidade e limites:** `GetQuote` recebe produto e quantidade e retorna snapshot, não reserva de estoque.
- **Exemplo concreto:** Gateway e Orders geram stubs a partir deste proto.
- **O que evitar:** Enviar bigint diretamente como JSON ou confiar que proto3 valida regras semânticas.

```proto catalog.proto
syntax = "proto3";
package commerce.catalog.v1;

service CatalogService {
  rpc GetQuote(GetQuoteRequest) returns (GetQuoteResponse);
}

message GetQuoteRequest {
  string product_id = 1;
  uint32 quantity = 2;
}

message GetQuoteResponse {
  string product_id = 1;
  uint32 quantity = 2;
  string unit_minor = 3;
  string currency = 4;
  uint32 price_version = 5;
}
// Configurar geração/loader para camelCase consistente com TypeScript.
```

#### packages/contracts/proto/orders/

Namespace de contratos do serviço Orders.

- **Responsabilidade e limites:** Agrupar APIs e versões de pedidos.
- **Exemplo concreto:** Gateway importa apenas contratos publicados por Orders.
- **O que evitar:** Expor métodos genéricos de acesso a banco.

#### packages/contracts/proto/orders/v1/

Primeira versão da API gRPC de pedidos.

- **Responsabilidade e limites:** Preservar operações e contrato durante rolling deploy.
- **Exemplo concreto:** Gateway antigo continua utilizando `GetOrder` v1 após deploy de Orders.
- **O que evitar:** Obrigar deploy simultâneo por mudança incompatível.

#### packages/contracts/proto/orders/v1/orders.proto

Define operações `PlaceOrder` e `GetOrder`; identidade de usuário é fornecida via credencial/contexto autenticado, não campo arbitrário do request.

- **Responsabilidade e limites:** Mensagens pequenas e estáveis, campos numerados, estado local e `idempotencyKey`.
- **Exemplo concreto:** `PlaceOrder` retorna ID/status/valor; GET lê representação autorizada.
- **O que evitar:** Enviar senha, segredo ou domínio inteiro no proto.

```proto orders.proto
syntax = "proto3";
package commerce.orders.v1;

service OrdersService {
  rpc PlaceOrder(PlaceOrderRequest) returns (OrderResponse);
  rpc GetOrder(GetOrderRequest) returns (OrderResponse);
}

message PlaceOrderRequest {
  string product_id = 1;
  uint32 quantity = 2;
  string idempotency_key = 3;
}

message GetOrderRequest { string order_id = 1; }

message OrderResponse {
  string id = 1;
  string status = 2;
  string total_minor = 3;
  string currency = 4;
}
```

#### packages/contracts/events/

Contratos de eventos de integração; diferentes dos Domain Events internos.

- **Responsabilidade e limites:** Envelope e schemas runtime para cada fato publicado.
- **Exemplo concreto:** Consumers validam payload antes de iniciar transação.
- **O que evitar:** Publicar objeto interno serializado automaticamente.

#### packages/contracts/events/event-envelope.ts

Metadados comuns para identificação, roteamento e observabilidade. `eventId` identifica fato lógico, não tentativa de transporte.

- **Responsabilidade e limites:** Tipo/versionamento, timestamp, `aggregateId`, `correlationId` e `causationId`; `tenantId` obrigatório quando tenant-scoped.
- **Exemplo concreto:** Retry preserva `eventId`; `correlationId` conecta checkout, captura e confirmação.
- **O que evitar:** Gerar `eventId` em cada publish ou confiar em envelope sem validação.

```ts event-envelope.ts
export const envelopeBase = z.object({
  eventId: z.string().uuid(),
  aggregateId: z.string().uuid(),
  occurredAt: z.string().datetime(),
  correlationId: z.string().optional(),
  causationId: z.string().optional(),
});
export type EventEnvelope<T> = z.infer<typeof envelopeBase> & {
  type: string; data: T;
};
// Tenant-aware: estender schema exigindo tenantId em eventos desse escopo.
```

#### packages/contracts/events/orders/

Eventos públicos produzidos por Orders.

- **Responsabilidade e limites:** Ownership do schema de `OrderPlaced`/`OrderPaid`.
- **Exemplo concreto:** Payments consome `OrderPlaced` sem importar domínio Orders.
- **O que evitar:** Colocar evento de captura PSP neste namespace.

#### packages/contracts/events/orders/v1/

Versão inicial de eventos Orders.

- **Responsabilidade e limites:** Schemas runtime, fixtures e política de compatibilidade.
- **Exemplo concreto:** Campo opcional novo pode ser aceito por consumidor antigo que ignora extras.
- **O que evitar:** Alterar significado de valor monetário em v1.

#### packages/contracts/events/orders/v1/order-placed.schema.ts

Valida evento externo de criação persistida do pedido.

- **Responsabilidade e limites:** Tipo literal, identidade e dados financeiros mínimos; verificar coerência do `aggregateId`.
- **Exemplo concreto:** Payments rejeita payload sem valor ou moeda.
- **O que evitar:** Aceitar número float ou dados sem schema.

```ts order-placed.schema.ts
export const orderPlacedEnvelopeSchema = envelopeBase.extend({
  type: z.literal('orders.placed.v1'),
  data: z.object({
    orderId: z.string().uuid(),
    totalMinor: z.string().regex(/^\d+$/),
    currency: z.string().regex(/^[A-Z]{3}$/),
  }),
}).refine(e => e.aggregateId === e.data.orderId);
export type OrderPlacedEnvelope = z.infer<typeof orderPlacedEnvelopeSchema>;
```

#### packages/contracts/events/orders/v1/order-paid.schema.ts

Valida fato de que o pedido foi marcado pago.

- **Responsabilidade e limites:** `orderId`/`paymentId` e identidade do evento.
- **Exemplo concreto:** Serviço de entrega pode reagir a `orders.paid.v1`.
- **O que evitar:** Confundir com repasse concluído.

```ts order-paid.schema.ts
export const orderPaidEnvelopeSchema = envelopeBase.extend({
  type: z.literal('orders.paid.v1'),
  data: z.object({ orderId: z.string().uuid(), paymentId: z.string().uuid() }),
}).refine(e => e.aggregateId === e.data.orderId);
```

#### packages/contracts/events/payments/

Contratos externos produzidos por Payments.

- **Responsabilidade e limites:** Fatos financeiros estáveis e dados mínimos.
- **Exemplo concreto:** Orders depende do schema público `PaymentCaptured`.
- **O que evitar:** Compartilhar Payment aggregate ou credencial de PSP.

#### packages/contracts/events/payments/v1/

Primeira versão de eventos de pagamentos.

- **Responsabilidade e limites:** Compatibilidade de valor, moeda, identidade e semântica.
- **Exemplo concreto:** Novo status com significado diferente pode exigir outro tipo de evento.
- **O que evitar:** Usar status do PSP como contrato de integração universal.

#### packages/contracts/events/payments/v1/payment-captured.schema.ts

Valida confirmação de captura financeira.

- **Responsabilidade e limites:** Identidade, `orderId`, `paymentId`, valor e moeda; conferir `aggregateId`.
- **Exemplo concreto:** Orders recebe evento validado, mas ainda compara valor e vínculo esperado.
- **O que evitar:** Interpretar captura somente pelo nome de evento sem validar conteúdo.

```ts payment-captured.schema.ts
export const paymentCapturedEnvelopeSchema = envelopeBase.extend({
  type: z.literal('payments.captured.v1'),
  data: z.object({
    orderId: z.string().uuid(), paymentId: z.string().uuid(),
    amountMinor: z.string().regex(/^\d+$/),
    currency: z.string().regex(/^[A-Z]{3}$/),
  }),
}).refine(e => e.aggregateId === e.data.paymentId);
export type PaymentCapturedEnvelope = z.infer<typeof paymentCapturedEnvelopeSchema>;
export type PaymentCapturedV1 = PaymentCapturedEnvelope['data'];
```

#### packages/contracts/generated/

Artefatos gerados dos arquivos protobuf.

- **Responsabilidade e limites:** Stubs cliente/servidor, tipos e código de serialização; geração determinística e CI contra drift.
- **Exemplo concreto:** Alterar `catalog.proto` e regenerar stubs com toolchain fixada.
- **O que evitar:** Editar arquivos gerados manualmente ou incluir domínio nesse pacote.

#### packages/contracts/package.json

Manifesta API pública, versões e scripts de geração/build.

- **Responsabilidade e limites:** Exportar schemas e tipos gerados; incluir protos no artefato quando carregados em runtime.
- **Exemplo concreto:** Consumidor usa `@commerce/contracts` com versão compatível, não caminho de src de outro app.
- **O que evitar:** Alterar package e exigir que todos os serviços sejam implantados simultaneamente.

## Packages: mensageria reutilizável

Código de mensageria é reutilizado, mas cada serviço possui suas próprias tabelas Outbox/Inbox e configurações de filas. A atomicidade é local a um `DataSource` e uma transação. Um outbox global em outro banco não resolve dual write.

#### packages/messaging/

Biblioteca técnica para integração durável.

- **Responsabilidade e limites:** Adapters SNS/SQS, outbox, inbox e retry parametrizáveis.
- **Exemplo concreto:** Orders e Payments instanciam publisher apontando ao próprio banco e tópico autorizado.
- **O que evitar:** Criar worker central com acesso irrestrito a todos os bancos.

#### packages/messaging/src/

Implementações da biblioteca técnica.

- **Responsabilidade e limites:** Exportar interfaces e classes com configuração injetada, sem regras de pedido.
- **Exemplo concreto:** Consumer recebe handler do serviço.
- **O que evitar:** Importar Order ou Payment na biblioteca.

#### packages/messaging/src/sns-event-bus.ts

Adapter que publica envelopes JSON em SNS com atributo `eventType` para filtro de assinatura.

- **Responsabilidade e limites:** Usar SDK v3 e IAM da workload; preservar `eventId` e correlação; tratar falhas do broker.
- **Exemplo concreto:** `orders.placed.v1` é encaminhado para fila Payments, `payments.captured.v1` para Orders.
- **O que evitar:** Considerar SNS Publish confirmação de consumo downstream.

```ts sns-event-bus.ts
export class SnsEventBus {
  constructor(private readonly sns: SNSClient,
              private readonly topicArn: string) {}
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

#### packages/messaging/src/sqs-consumer.worker.ts

Loop de long polling que recebe mensagens, limita concorrência, invoca handler e remove somente após sucesso durável.

- **Responsabilidade e limites:** `ReceiveMessage`, `DeleteMessage`, controle de visibilidade, shutdown e backpressure. Estender visibilidade para processamento longo; receipt handle muda entre entregas.
- **Exemplo concreto:** Commit ocorreu mas `DeleteMessage` falhou: mensagem reaparece e Inbox impede novo efeito.
- **O que evitar:** `DeleteMessage` antes do commit, retry infinito ou processamento sem semáforo.

```ts sqs-consumer.worker.ts
export class SqsConsumerWorker {
  constructor(private readonly sqs: SQSClient,
              private readonly limiter: Limiter,
              private readonly logger: Logger) {}

  async poll(binding: QueueBinding) {
    const { Messages = [] } = await this.sqs.send(new ReceiveMessageCommand({
      QueueUrl: binding.url, MaxNumberOfMessages: 10,
      WaitTimeSeconds: 20, VisibilityTimeout: 60,
    }));
    await Promise.allSettled(Messages.map(msg =>
      this.limiter.run(async () => {
        try {
          if (!msg.Body || !msg.ReceiptHandle) throw new Error('Mensagem inválida');
          const raw = JSON.parse(msg.Body);
          await binding.handle(raw); // schema + transação local
          await this.sqs.send(new DeleteMessageCommand({
            QueueUrl: binding.url, ReceiptHandle: msg.ReceiptHandle,
          }));
        } catch (err) {
          this.logger.warn({ messageId: msg.MessageId, errorType: errorName(err) });
          // Não remover; política de retry/redrive trata a falha.
        }
      })
    ));
  }
}
// Heartbeat de visibility, cancelamento de polling e drain devem
// ser implementados no loop real. Raw delivery SNS habilitado.
```

#### packages/messaging/src/outbox.repository.ts

Persiste evento dentro da unidade de trabalho local e implementa claim/lease do publisher.

- **Responsabilidade e limites:** Inserir usando `EntityManager` transacional; claim com `SKIP LOCKED`, lease token/expiry e marcação condicional. Nunca segurar lock durante publish.
- **Exemplo concreto:** Dois workers reivindicam lotes sem processar mesma linha dentro da janela de lease.
- **O que evitar:** Buscar pendentes sem lock ou gravar outbox em banco separado.

```sql create-outbox.sql
-- Estrutura criada em cada banco produtor, pela migration local.
CREATE TABLE outbox (
  event_id uuid PRIMARY KEY,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_token uuid,
  lease_until timestamptz
);
CREATE INDEX outbox_pending_idx ON outbox(next_attempt_at, created_at)
  WHERE published_at IS NULL;
```

```sql claim-outbox.sql
-- Claim atômico em transação curta:
WITH batch AS (
  SELECT event_id FROM outbox
  WHERE published_at IS NULL AND next_attempt_at <= now()
    AND (lease_until IS NULL OR lease_until < now())
  ORDER BY created_at, event_id LIMIT $1 FOR UPDATE SKIP LOCKED
)
UPDATE outbox o
SET lease_token=$2, lease_until=now()+interval '60 seconds',
    attempts=attempts+1
FROM batch WHERE o.event_id=batch.event_id RETURNING o.*;
-- markPublished deve conferir event_id + lease_token.
```

#### packages/messaging/src/outbox-publisher.worker.ts

Lê registros confirmados do banco, publica externamente e atualiza status. Crash depois de publish antes de marcar pode causar duplicata.

- **Responsabilidade e limites:** Claim, batch limitado, publish, mark/retry, renovação de lease, alerta de registros persistentemente falhos.
- **Exemplo concreto:** SNS indisponível: pedido continua persistido e outbox pendente.
- **O que evitar:** Excluir evento antes de confirmação, assumir exatamente uma vez ou repetir sem controle.

```ts outbox-publisher.worker.ts
export class OutboxPublisherWorker {
  constructor(private readonly outbox: OutboxRepository,
              private readonly bus: SnsEventBus) {}

  async tick() {
    const token = randomUUID();
    const batch = await this.outbox.claim(10, token);
    await Promise.allSettled(batch.map(async row => {
      try {
        await this.bus.publish(row.payload);
        await this.outbox.markPublished(row.eventId, token);
      } catch {
        await this.outbox.reschedule(
          row.eventId, token, retryDelay(row.attempts));
      }
    }));
  }
}
// Implementar leases, timeout, limite e monitoramento no worker real.
```

#### packages/messaging/src/inbox.repository.ts

Registra evento consumido com unicidade para deduplicação local. Inserção deve ocorrer na mesma transação do efeito.

- **Responsabilidade e limites:** Chave consumer + `eventId`; `INSERT ON CONFLICT DO NOTHING RETURNING`; política de retenção por janela de replay.
- **Exemplo concreto:** Duas entregas simultâneas de `PaymentCaptured`: uma vence, a outra não repete efeito.
- **O que evitar:** `SELECT` seguido de `INSERT` sem constraint, gravar Inbox em outra transação ou usar `MessageId` de SQS.

```ts inbox.repository.ts
// Cada banco consumidor possui tabela com PRIMARY KEY(consumer,event_id).
export class InboxRepository {
  constructor(private readonly em: EntityManager) {}

  async tryInsert(consumer: string, eventId: string) {
    const rows = await this.em.query(
      'INSERT INTO inbox(consumer,event_id) VALUES($1,$2) ' +
      'ON CONFLICT DO NOTHING RETURNING event_id',
      [consumer, eventId]);
    return rows.length === 1;
  }
}
```

#### packages/messaging/src/retry-policy.ts

Classifica falhas transitórias e permanentes. Retry de broker, de RPC e de PSP têm semânticas diferentes.

- **Responsabilidade e limites:** Backoff exponencial com jitter, limites, deadlines e encaminhamento de falhas persistentes.
- **Exemplo concreto:** `UNAVAILABLE` transitório recebe retry; payload inválido vai à quarentena conforme política.
- **O que evitar:** Retry de cobrança ambígua sem reconciliação ou duplicar políticas em camadas.

```ts retry-policy.ts
export function retryDelay(attempt: number, base = 500, cap = 30000) {
  const limit = Math.min(cap, base * 2 ** Math.min(attempt, 16));
  return Math.floor(Math.random() * limit);
}
// Limitar número de tentativas e aplicar política por operação.
```

#### packages/messaging/package.json

Declara dependências e exports da biblioteca técnica.

- **Responsabilidade e limites:** Versionar API de configuração e empacotar SDK AWS/TypeORM conforme dependências declaradas.
- **Exemplo concreto:** Atualização interna de polling pode ser adotada por Orders sem redeploy obrigatório de Catalog.
- **O que evitar:** Exportar instância global com configuração fixa de produção.

## Packages: observabilidade e resiliência

Rede, filas e bancos falham independentemente. Resiliência limita propagação de falhas; observabilidade permite identificar o ponto em que a operação parou. Bibliotecas técnicas ajudam a manter padrões consistentes sem compartilhar regras de negócio.

#### packages/observability/

Biblioteca transversal para logs, métricas e tracing.

- **Responsabilidade e limites:** Configuração por serviço, propagação de contexto e sanitização.
- **Exemplo concreto:** Trace de HTTP liga chamadas gRPC e consumo de evento.
- **O que evitar:** Criar dependência obrigatória de um backend de observabilidade para executar regra de domínio.

#### packages/observability/src/

Implementações e inicialização dos instrumentos.

- **Responsabilidade e limites:** Exportar logger, tracing e métricas com service name configurado.
- **Exemplo concreto:** Cada app usa resource `service.name` distinto.
- **O que evitar:** Misturar eventos de negócio com logs técnicos como fonte de verdade.

#### packages/observability/src/logger.ts

Logging estruturado, com campos pesquisáveis.

- **Responsabilidade e limites:** Service name, `requestId`, `correlationId`, `eventId` e erro sanitizado; proteger PII e segredos.
- **Exemplo concreto:** Log de `PaymentCaptured` permite investigar pedido sem imprimir payload PSP completo.
- **O que evitar:** Registrar JWT, credenciais, dados de cartão ou body integral.

```ts logger.ts
export const logger = pino({
  base: { service: process.env.SERVICE_NAME },
  redact: ['password', 'token', 'authorization', 'req.headers.authorization'],
});
// Registrar somente campos permitidos; redaction não substitui allowlist.
```

#### packages/observability/src/tracing.ts

Instrumentação OpenTelemetry e propagação de contexto entre HTTP, gRPC, outbox e filas.

- **Responsabilidade e limites:** Inicializar SDK antes das bibliotecas instrumentadas; propagar `traceparent` e usar links quando apropriado para async.
- **Exemplo concreto:** Um trace e seus links mostram duração de quote, transação e consumer.
- **O que evitar:** Assumir ALS atravessa processos ou colocar dados pessoais em baggage.

```ts tracing.ts
const tracer = trace.getTracer('commerce');

export async function traceConsume<T>(event: T, verifiedTraceHeaders: unknown,
    handle: (event: T) => Promise<void>) {
  const ctx = propagation.extract(ROOT_CONTEXT, verifiedTraceHeaders);
  await tracer.startActiveSpan('orders.consume', {}, ctx, async span => {
    try { await handle(event); }
    catch (err) { span.setStatus({ code: SpanStatusCode.ERROR }); throw err; }
    finally { span.end(); }
  });
}
```

#### packages/observability/src/metrics.ts

Instrumentos para medir disponibilidade, latência e saturação por operação.

- **Responsabilidade e limites:** RED (Rate, Errors, Duration) nos serviços; pool DB, age/depth de filas, outbox, retries, DLQ e latência PSP.
- **Exemplo concreto:** Backlog cresce embora HTTP esteja saudável; alarme identifica falha assíncrona.
- **O que evitar:** Usar orderId/eventId como labels de alta cardinalidade.

```ts metrics.ts
const meter = metrics.getMeter('commerce');
const requests = meter.createCounter('requests');
const duration = meter.createHistogram('request.duration', { unit: 'ms' });

export function recordPlaceOrder(elapsedMs: number) {
  requests.add(1, { service: 'orders', operation: 'place_order', result: 'ok' });
  duration.record(elapsedMs, { service: 'orders', operation: 'place_order' });
}
// Instrumentos ilustrativos; definir units e agregações adequadas.
```

#### packages/observability/package.json

Manifesta dependências de instrumentação e entrypoints.

- **Responsabilidade e limites:** Versionar API, documentar preload e configuração dos exporters.
- **Exemplo concreto:** Serviços usam a biblioteca com `service.name` e endpoints próprios.
- **O que evitar:** Inicializar SDK várias vezes no mesmo processo.

#### packages/resilience/

Implementa políticas reutilizáveis para chamadas remotas e concorrência.

- **Responsabilidade e limites:** Timeout, retry, circuit breaker e bulkhead; métricas e comportamento configurável.
- **Exemplo concreto:** Catalog read pode retentar; operação financeira pode não retentar sem reconciliação.
- **O que evitar:** Uma política universal para todas as dependências.

#### packages/resilience/src/

Código das políticas técnicas, sem decisão de negócio.

- **Responsabilidade e limites:** Composição de wrappers e contratos de erro.
- **Exemplo concreto:** Orders define orçamento específico para cotação.
- **O que evitar:** Acoplar políticas ao controller ou ao domínio financeiro.

#### packages/resilience/src/timeout.ts

Limita duração de chamada e propaga cancelamento quando suportado. Deadline é um instante limite acumulado; timeout é duração local.

- **Responsabilidade e limites:** Combinar orçamento restante com timeout local; liberar timer/recursos. Timeout não desfaz efeito remoto.
- **Exemplo concreto:** Request tem 800 ms total, Catalog recebe máximo de 500 ms e nunca mais do que orçamento restante.
- **O que evitar:** `Promise.race` sem cancelamento como única proteção; gerar deadline novo a cada retry.

```ts timeout.ts
export function effectiveDeadline(parentDeadline: number, localMs: number) {
  const end = Math.min(parentDeadline, Date.now() + localMs);
  if (end <= Date.now()) throw new Error('Deadline esgotado');
  return new Date(end);
}
// Usar deadline real do gRPC/AbortSignal no transporte.
```

#### packages/resilience/src/retry.ts

Reexecuta somente operações elegíveis dentro de orçamento e limites.

- **Responsabilidade e limites:** Classificar status e idempotência, backoff com jitter, respeitar cancelamento.
- **Exemplo concreto:** Read de catálogo pode retentar `UNAVAILABLE` uma vez.
- **O que evitar:** Retries aninhados exponenciais: 3 tentativas em 3 camadas podem gerar até 27 chamadas downstream.

```ts retry.ts
export async function retryRead<T>(
    invoke: (deadline: Date) => Promise<T>, end: number) {
  for (let attempt = 0; ; attempt++) {
    try { return await invoke(effectiveDeadline(end, 300)); }
    catch (err) {
      if (!isTransient(err) || attempt >= 1 || end - Date.now() < 100) throw err;
      await sleep(Math.random() * 50);
    }
  }
}
// Em produção, sleep também respeita cancelamento.
```

#### packages/resilience/src/circuit-breaker.ts

Interrompe chamadas a dependência degradada para reduzir falhas em cascata. Estados `CLOSED`, `OPEN`, `HALF_OPEN`.

- **Responsabilidade e limites:** Contar falhas técnicas elegíveis, abrir após limiar, testar recuperação com poucas sondas; emitir métricas.
- **Exemplo concreto:** Catalog indisponível repetidamente: falhar rápido no checkout, sem saturar pool e threads.
- **O que evitar:** Abrir circuito por 404/validação ou usar fallback com preço inventado.

```ts circuit-breaker.ts
// Exemplo de política, não implementação do algoritmo:
export const catalogCircuit = {
  failureThreshold: 5,
  openForMs: 10000,
  halfOpenMaxConcurrent: 1,
};
// Usar biblioteca/implementação concorrente testada e classificar erros.
```

#### packages/resilience/src/bulkhead.ts

Compartimentaliza recursos e concorrência para que uma dependência não consuma toda capacidade do serviço.

- **Responsabilidade e limites:** Semáforos por destino, fila limitada, rejeição/backpressure e métricas.
- **Exemplo concreto:** 20 chamadas de Catalog em voo não bloqueiam todas as consultas de Orders.
- **O que evitar:** Fila ilimitada ou limite global que mistura workloads críticos e não críticos.

```ts bulkhead.ts
export interface Semaphore { tryAcquire(): (() => void) | null }

export async function withBulkhead<T>(
    semaphore: Semaphore, work: () => Promise<T>) {
  const release = semaphore.tryAcquire();
  if (!release) throw new Error('Capacidade esgotada');
  try { return await work(); }
  finally { release(); }
}
// O semáforo deve possuir aquisição atômica; adaptar status para 503/429.
```

#### packages/resilience/package.json

Define APIs e versões das políticas.

- **Responsabilidade e limites:** Exportar funções e classes sem config global obrigatória.
- **Exemplo concreto:** Serviço escolhe timeout/circuito por integração.
- **O que evitar:** Forçar configuração de uma dependência em todas as aplicações.

## Infraestrutura AWS — rede, runtime e serviços gerenciados

O exemplo usa uma VPC com subnets públicas para ALB e privadas para tasks e banco. ECS Fargate executa workloads independentemente, Cloud Map fornece descoberta privada, RDS PostgreSQL mantém bancos lógicos segregados e SNS/SQS transportam mensagens. Os módulos são abstrações Terraform propostas, não código pronto para apply.

#### infrastructure/

Recursos externos da arquitetura, separados dos adapters existentes em `src/infrastructure`.

- **Responsabilidade e limites:** Provisionar rede, workloads, banco, filas, identidade e monitoramento. Não incluir regra de negócio.
- **Exemplo concreto:** Infraestrutura AWS reproduzida por ambiente.
- **O que evitar:** Criar recursos de produção manualmente a partir de startup da aplicação.

#### infrastructure/terraform/

IaC versionada e revisável.

- **Responsabilidade e limites:** Providers, backend remoto, state segregado, módulos e ambientes; plan revisado antes do apply.
- **Exemplo concreto:** Alteração de security group revisada em PR.
- **O que evitar:** Versionar tfstate/segredos ou aplicar mudanças destrutivas sem análise.

#### infrastructure/terraform/modules/

Componentes reutilizáveis de infraestrutura.

- **Responsabilidade e limites:** Definir inputs, outputs e recursos coesos, como módulos ecs-service e database.
- **Exemplo concreto:** Dev e produção usam mesmo módulo com tamanhos e réplicas diferentes.
- **O que evitar:** Duplicar toda infraestrutura por serviço ou criar módulo que controla a conta inteira.

#### infrastructure/terraform/modules/network/

Provisiona VPC, subnets, route tables, ingressos e controles de rede.

- **Responsabilidade e limites:** Distribuir em AZs, ALB público, tasks sem IP público e banco em subnets privadas de dados; egress por NAT ou endpoints conforme dependências. Aplicar SG específicos.
- **Exemplo concreto:** Gateway SG pode alcançar Orders gRPC; Orders SG pode alcançar Catalog gRPC; DB Orders permite apenas workloads autorizados.
- **O que evitar:** Expor banco à internet, abrir gRPC interno para `0.0.0.0/0` ou confiar somente em rede para autenticação.

```hcl orders-ingress.tf
# Fragmento ilustrativo de regra entre workloads:
resource "aws_vpc_security_group_ingress_rule" "orders_from_gateway" {
  security_group_id            = var.orders_sg_id
  referenced_security_group_id = var.gateway_sg_id
  ip_protocol                  = "tcp"
  from_port                    = 50052
  to_port                      = 50052
}
# IAM e autenticação serviço-a-serviço continuam necessários.
```

#### infrastructure/terraform/modules/ecs-service/

Provisiona ECS task definition, service e escalabilidade por workload.

- **Responsabilidade e limites:** Imagem por digest/tag imutável, CPU/memória, task/execution roles distintos, subnets privadas, logs, health e deployment policy.
- **Exemplo concreto:** Orders gRPC e Orders worker usam mesma imagem mas comandos distintos; Gateway, Catalog, Orders e Payments possuem serviços independentes.
- **O que evitar:** Escalar worker apenas por CPU quando backlog é o gargalo, ou rodar API e worker no mesmo container sem lifecycle separado.

```hcl orders-worker.tf
# Entradas propostas do módulo:
module "orders_worker" {
  source        = "../../modules/ecs-service"
  name          = "orders-worker"
  image         = var.orders_image_digest
  command       = ["node", "dist/worker.js"]
  cpu           = 512
  memory        = 1024
  desired_count = 2
  # demais inputs: VPC, subnets, cluster, IAM, secrets, logs
}
# Valores de CPU/memória/réplicas são didáticos; medir carga.
```

#### infrastructure/terraform/modules/database/

Provisiona PostgreSQL gerenciado e acesso segregado por serviço.

- **Responsabilidade e limites:** RDS, backups, TLS, parâmetros, SG, roles e bancos lógicos; cada serviço recebe credencial própria. Separar administração/migrations do runtime.
- **Exemplo concreto:** `catalog_db`, `orders_db` e `payments_db` podem coexistir numa instância/cluster com roles próprias, ou usar clusters separados.
- **O que evitar:** Role runtime com acesso a todos os bancos ou superuser; assumir isolamento físico ao compartilhar instância.

```sql create-orders-db.sql
-- Exemplo conceitual executado por administrador em ambiente apropriado.
CREATE ROLE orders_runtime LOGIN;
CREATE DATABASE orders_db;
REVOKE CONNECT ON DATABASE orders_db FROM PUBLIC;
GRANT CONNECT ON DATABASE orders_db TO orders_runtime;
-- Dentro de orders_db, conceder USAGE e DML necessários.
-- Role de migration é distinta; credencial via gestão segura de segredos.
-- Repetir isolamento para catalog_db e payments_db.
```

#### infrastructure/terraform/modules/messaging/

Provisiona tópicos SNS, filas SQS por consumidor, DLQs e subscriptions filtradas.

- **Responsabilidade e limites:** Raw message delivery, queue policy restrita ao tópico, visibility timeout, retenção, redrive, criptografia e DLQ de entrega SNS quando necessária.
- **Exemplo concreto:** `orders.placed.v1` vai para payments queue; `payments.captured.v1` vai para orders queue.
- **O que evitar:** Uma fila única para fan-out, ausência de DLQ ou permissão ampla de `SendMessage`.

```hcl orders-queue.tf
resource "aws_sqs_queue" "orders_dlq" {
  name                      = "orders-dlq"
  message_retention_seconds = 1209600
}
resource "aws_sqs_queue" "orders" {
  name                       = "orders"
  visibility_timeout_seconds = 60
  receive_wait_time_seconds  = 20
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.orders_dlq.arn
    maxReceiveCount     = 5
  })
}
resource "aws_sns_topic_subscription" "orders" {
  topic_arn            = var.events_topic_arn
  protocol             = "sqs"
  endpoint             = aws_sqs_queue.orders.arn
  raw_message_delivery = true
  filter_policy        = jsonencode({ eventType = ["payments.captured.v1"] })
  # Dependência da queue policy SNS -> SQS restrita ao tópico.
}
# Completar tópico, policy, criptografia, DLQ de assinatura SNS,
# redrive allow policy e fila Payments.
```

#### infrastructure/terraform/modules/discovery/

Descoberta de serviços privados via DNS/Cloud Map. Alternativas incluem ECS Service Connect ou balanceador interno conforme topologia.

- **Responsabilidade e limites:** Registrar endpoints privados, health e estratégia de atualização dos clientes; gRPC canais persistentes precisam de resolução/balanceamento compatíveis.
- **Exemplo concreto:** Orders usa `catalog.commerce.internal:50051` conforme namespace e registros configurados.
- **O que evitar:** Fixar IP de task ou presumir que DNS round-robin sozinho balanceia canais HTTP/2 persistentes.

```hcl namespace.tf
resource "aws_service_discovery_private_dns_namespace" "internal" {
  name = "commerce.internal"
  vpc  = var.vpc_id
}
# Registrar serviços ECS e registros DNS; configurar client resolver
# e balanceamento gRPC de acordo com a implementação.
```

#### infrastructure/terraform/modules/iam/

Define identidades e permissões mínimas da workload.

- **Responsabilidade e limites:** Task role para ações de aplicação, execution role para pull de imagem/logs/secret injection; CI usa OIDC; redrive e migration possuem permissões próprias.
- **Exemplo concreto:** Orders worker publica no tópico e consome fila Orders, não fila Payments.
- **O que evitar:** Access key estática no .env ou permissões `sns:*` / `sqs:*` sobre todos os recursos.

```hcl orders-worker.tf
data "aws_iam_policy_document" "orders_worker" {
  statement {
    actions   = ["sns:Publish"]
    resources = [var.events_topic_arn]
  }
  statement {
    actions = ["sqs:ReceiveMessage", "sqs:DeleteMessage",
    "sqs:ChangeMessageVisibility", "sqs:GetQueueAttributes"]
    resources = [var.orders_queue_arn]
  }
}
# Vincular à task role; incluir KMS somente quando necessário.
```

#### infrastructure/terraform/modules/observability/

Provisiona destinos de logs, métricas, alarmes e integração com tracing.

- **Responsabilidade e limites:** CloudWatch logs/retention, dashboards, alarmes por SLO, DLQ, backlog e idade do outbox; acesso e proteção de dados.
- **Exemplo concreto:** Alarme detecta fila sem consumo mesmo com gateway saudável.
- **O que evitar:** Monitorar somente CPU e ausência de HTTP 500.

```hcl orders-dlq-alarm.tf
resource "aws_cloudwatch_metric_alarm" "orders_dlq" {
  alarm_name          = "orders-dlq-not-empty"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  dimensions          = { QueueName = var.orders_dlq_name }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  # alarm_actions = [var.alert_topic_arn]
}
```

#### infrastructure/terraform/environments/

Roots Terraform separados por ambiente, instanciando módulos reutilizáveis.

- **Responsabilidade e limites:** State, variáveis, credenciais e ciclo de aprovação independentes; preferir contas AWS separadas para fronteiras fortes.
- **Exemplo concreto:** Dev tem capacidade reduzida; produção aplica requisitos de disponibilidade e segurança.
- **O que evitar:** Usar mesmo state para todos os ambientes ou permitir credencial dev alterar produção.

#### infrastructure/terraform/environments/dev/

Ambiente de desenvolvimento integrado.

- **Responsabilidade e limites:** Capacidade reduzida, dados sintéticos, acesso restrito e possibilidade de destruição planejada.
- **Exemplo concreto:** Validar assinatura SNS/SQS e deploy de branch.
- **O que evitar:** Utilizar dados ou segredos reais de produção.

#### infrastructure/terraform/environments/staging/

Ambiente de validação pré-produção.

- **Responsabilidade e limites:** Topologia suficientemente representativa, testes de contrato e rollout; dados sintéticos/anonimizados conforme política.
- **Exemplo concreto:** Testar rolling deploy de Orders v2 com Gateway v1.
- **O que evitar:** Tratar staging como prova absoluta de capacidade de produção.

#### infrastructure/terraform/environments/production/

Ambiente que atende usuários reais.

- **Responsabilidade e limites:** SLO, HA, backups, aprovação, least privilege, alertas, capacidade e rollback.
- **Exemplo concreto:** RDS Multi-AZ conforme requisitos, tasks distribuídas e workers com limites.
- **O que evitar:** Aplicar automaticamente plan destrutivo ou usar sizing didático sem medir.

#### infrastructure/local/

Ambiente de desenvolvimento reproduzível sem depender da AWS real.

- **Responsabilidade e limites:** Docker Compose para bancos e emulador de mensageria, seed e configuração local.
- **Exemplo concreto:** Engenheiro sobe DB e testa contratos de integração.
- **O que evitar:** Expor portas de DB publicamente ou tratar emulador como equivalência total à AWS.

#### infrastructure/local/compose.yaml

Define containers locais e dependências. Exemplo usa uma instância PostgreSQL local com script de bootstrap para três bancos/roles, e LocalStack como emulador SNS/SQS.

- **Responsabilidade e limites:** Mapear portas somente localhost, health checks, volumes locais e configuração de testes; bootstrap separado cria DBs, tópico e filas.
- **Exemplo concreto:** Executar `docker compose up` para infraestrutura local; apps podem rodar via pnpm.
- **O que evitar:** Usar senha de exemplo fora de desenvolvimento ou supor que Compose fornece isolamento de produção.

```yaml compose.yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: local-only
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
  localstack:
    image: localstack/localstack:4.12 # sem versão, exige token desde 2026
    environment:
      SERVICES: sns,sqs
    ports:
      - "127.0.0.1:4566:4566"
volumes:
  pgdata:
# Fixar versões/digests em implementação real.
# Criar bootstrap de bancos/roles e topologia de mensagens como extensão.
```

## CI/CD — builds e deploys independentes

Uma arquitetura de microsserviços só obtém independência se seus pipelines também forem capazes de construir, testar e implantar workloads individualmente. Mudanças em contratos e packages devem disparar verificações dos consumidores impactados, mas não obrigatoriamente redeploy global.

#### .github/

Configuração de automação do repositório.

- **Responsabilidade e limites:** Workflows, regras de proteção e convenções de revisão.
- **Exemplo concreto:** PR dispara CI por caminhos/dependências afetadas.
- **O que evitar:** Guardar segredo em workflow ou desativar revisão para produção.

#### .github/workflows/

Pipelines declarativos GitHub Actions.

- **Responsabilidade e limites:** CI, deploy e infraestrutura com permissões mínimas e ambientes protegidos.
- **Exemplo concreto:** CI executa lint/test/build; deploy usa artefato testado; Terraform plan separado.
- **O que evitar:** Fazer deploy antes de testes ou compartilhar credencial administrativa.

#### .github/workflows/ci.yml

Valida mudanças e dependências afetadas.

- **Responsabilidade e limites:** Instalação lockfile congelado, geração protobuf, lint, testes, build, verificação de contratos e segurança de dependências.
- **Exemplo concreto:** Mudança em packages/contracts dispara testes de compatibilidade de Gateway, Orders e Catalog conforme impacto.
- **O que evitar:** Filtrar só por diretório do serviço e ignorar alterações de packages compartilhados.

```yaml ci.yml
name: CI
on: [pull_request]
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm -r build # packages compilados antes de quem os usa
      - run: pnpm -r lint
      - run: pnpm -r test
# Versões ilustrativas; fixar ações por SHA e ajustar scripts/toolchain.
```

#### .github/workflows/deploy-service.yml

Pipeline parametrizado por serviço/workload; produz imagem imutável e atualiza ECS após validação.

- **Responsabilidade e limites:** OIDC para AWS, ECR, migration job quando necessário, task definition por digest, rollout/health e rollback. Gateway, Catalog, Orders API/worker e Payments HTTP/worker podem ter pipelines próprios.
- **Exemplo concreto:** Corrigir Orders worker sem reiniciar Catalog; API e worker com mesma imagem podem evoluir em momentos distintos se contratos e schema forem compatíveis.
- **O que evitar:** Deploy de todos os serviços a cada commit ou migration destrutiva antes de substituir versão antiga.

```yaml deploy-service.yml
name: Deploy workload
on:
  workflow_dispatch:
    inputs:
      workload:
        type: choice
        options: [api-gateway, catalog-service, orders-api,
          orders-worker, payments-http, payments-worker]
        required: true
permissions:
  contents: read
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      # OIDC: assumir role restrita ao ambiente/workload.
      # Build ou promover digest aprovado, publicar ECR,
      # executar migration compatível e atualizar ECS.
      - run: echo "Deploy exige steps concretos e parâmetros do ambiente"
# Esqueleto didático, não pipeline funcional de deployment.
```

#### .github/workflows/terraform.yml

Pipeline de infraestrutura, separado do deploy de software.

- **Responsabilidade e limites:** fmt/validate, plan, revisão/aprovação e apply do plano correspondente; state remoto protegido e controle de concorrência.
- **Exemplo concreto:** PR mostra criação de fila e alteração IAM; produção exige aprovação.
- **O que evitar:** Aplicar plano diferente do revisado, expor secrets em logs ou executar apply concorrente sobre mesmo state.

```bash terraform.sh
# Etapas de referência:
terraform fmt -check -recursive
terraform init
terraform validate
terraform plan -out=tfplan
# Apply somente após aprovação, usando artefato de plano protegido.
terraform apply tfplan
```

## Testes distribuídos e documentação

Testes por serviço ficam em `apps/*/test`. Na raiz estão suites que atravessam contratos e processos, além dos documentos que sustentam decisões e operação.

#### tests/

Testes de sistema e integração entre serviços.

- **Responsabilidade e limites:** Verificar compatibilidade, topologia e comportamento em falhas reais.
- **Exemplo concreto:** Testar fluxo Gateway → Orders → Catalog → evento → Payments.
- **O que evitar:** Depender exclusivamente de E2E lentos para validar regras puras.

#### tests/contracts/

Testes de compatibilidade de protocolo e eventos.

- **Responsabilidade e limites:** Protobuf lint/breaking checks, schemas runtime e fixtures de produtor/consumidor; consumer-driven contracts quando apropriado.
- **Exemplo concreto:** Orders v2 ainda responde a cliente v1; `PaymentCaptured` de produtor é aceito por Orders.
- **O que evitar:** Tratar compartilhamento de tipos TypeScript como garantia de compatibilidade runtime.

```ts payment-captured.spec.ts
it('PaymentCaptured do produtor atende contrato do consumidor', () => {
  const envelope = makePaymentCapturedFixture();
  const result = paymentCapturedEnvelopeSchema.safeParse(envelope);
  expect(result.success).toBe(true);
});
// Incluir versões antigas, campos opcionais e casos inválidos.
```

#### tests/integration/

Verifica serviços e infraestrutura real/descartável.

- **Responsabilidade e limites:** Testar gRPC cliente-servidor, bancos segregados, outbox/inbox, SNS/SQS e roles.
- **Exemplo concreto:** Orders role não consegue consultar Payments DB.
- **O que evitar:** Usar usuário admin para testar isolamento ou confundir mocks com integração.

#### tests/resilience/

Injeta falhas de rede, processos, banco e broker.

- **Responsabilidade e limites:** Timeout após commit, duplicação, reordenação, indisponibilidade Catalog, PSP ambíguo, restart de worker, lease vencido.
- **Exemplo concreto:** Gateway recebe timeout após criação; retry com mesma chave retorna pedido existente.
- **O que evitar:** Testar somente caminho feliz ou executar caos em produção sem salvaguardas.

```ts lost-response.spec.ts
it('retry após timeout não duplica pedido', async () => {
  const key = randomUUID();
  await simulateResponseLostAfterCommit(key);
  const result = await placeOrder({ idempotencyKey: key });
  expect(await countOrdersForKey(key)).toBe(1);
  expect(result.status).toBe('PENDING_PAYMENT');
});
// Fixtures e falha controlada são ilustrativas.
```

#### tests/e2e/

Jornada completa de negócio através das fronteiras públicas.

- **Responsabilidade e limites:** Subir serviços isolados, enviar checkout, observar publicação e confirmação, verificar estado final com deadline.
- **Exemplo concreto:** `POST /orders` retorna 201; após webhook válido, GET converge para `PAID`.
- **O que evitar:** Esperar consistência eventual com sleep fixo ou usar PSP real com cobrança.

#### docs/

Conhecimento arquitetural e operacional versionado.

- **Responsabilidade e limites:** Diagramas, contratos, ADRs e procedimentos.
- **Exemplo concreto:** Novo operador entende dependências e recuperação.
- **O que evitar:** Documentação sem owner, atualização ou relação com implementação.

#### docs/architecture/

Diagramas e referências de sistema.

- **Responsabilidade e limites:** C4 (contexto/container/componente), mapa de dependências, dados e comunicação.
- **Exemplo concreto:** Diagrama identifica serviço proprietário de cada banco e fluxo de eventos.
- **O que evitar:** Confundir desenho de infraestrutura com desenho de domínio.

#### docs/adr/

Architecture Decision Records documentam contexto, alternativas, decisão e consequências.

- **Responsabilidade e limites:** Registrar decisões de monorepo, gRPC, SNS/SQS, DB ownership, ECS e isolamento.
- **Exemplo concreto:** ADR explica por que SQS Standard foi escolhido e quando FIFO seria necessário.
- **O que evitar:** Registrar decisão como verdade universal ou apagar trade-offs.

#### docs/runbooks/

Procedimentos de diagnóstico e recuperação.

- **Responsabilidade e limites:** Sinais, consultas seguras, comandos autorizados, mitigação, rollback e critérios de escalonamento.
- **Exemplo concreto:** Runbook: fila Orders cresce → verificar age, consumer, permissões, DB, DLQ e traces.
- **O que evitar:** Redrive automático sem corrigir causa ou executar comando destrutivo sem aprovação.

## Fluxos completos, consistência e recuperação

### Checkout síncrono + confirmação assíncrona

1. Cliente chama `POST /api/orders` com token e `idempotency-key`.
2. Gateway verifica credencial, valida entrada e chama Orders via gRPC com deadline.
3. Orders autentica contexto interno, verifica autorização e recupera resultado anterior pela chave idempotente quando existente.
4. Se necessário, Orders solicita cotação ao Catalog; preço e versão vêm da fonte de verdade.
5. Orders cria aggregate `PENDING_PAYMENT`.
6. Transação do Orders DB grava pedido, idempotência e Outbox.
7. Resposta gRPC e HTTP retornam após commit local. Pagamento ainda não confirmado.
8. Orders worker reivindica Outbox e publica `orders.placed.v1` no SNS.
9. SNS entrega à SQS Payments; worker valida contrato e grava Inbox + tentativa.
10. Payments chama PSP com chave estável fora da transação, registra resultado recuperável e reconcilia timeout.
11. Webhook verificado confirma captura; Payments grava estado + Outbox local.
12. SNS entrega `payments.captured.v1` à SQS Orders.
13. Orders worker aplica Inbox + confirmação de pagamento + Outbox em transação local.
14. Worker remove mensagem após commit. Cliente consulta GET e observa `PAID`.

### Saga e compensações

A referência utiliza coreografia, como na [EDA](/conceitos/arquitetura-orientada-a-eventos): cada serviço reage a fatos publicados. Se o fluxo incluir reserva de estoque, captura, expiração e entrega, pode ser necessário um process manager persistido para coordenar etapas, deadlines e compensações. Exemplo: estoque reservado, pagamento falha definitivamente → solicitar liberação da reserva e cancelar pedido conforme regras. Compensação é uma nova operação de negócio; não desfaz o passado como `ROLLBACK` SQL. Estornos e cancelamentos financeiros exigem políticas específicas.

### Matriz de falhas

| Cenário | Efeito possível | Estratégia |
| --- | --- | --- |
| Catalog indisponível | Checkout novo sem cotação | Falhar fechado, deadline/circuit breaker; recuperar pedido já criado pela chave |
| Gateway perde resposta de Orders | Pedido pode existir | Reenviar chave idempotente e fingerprint |
| DB Orders falha antes do commit | Pedido e outbox não persistem | Retry elegível |
| SNS indisponível | Evento pendente no outbox | Retry com lease/backoff e alarme de idade |
| Publish aceito, marcação falha | Evento duplicado | Inbox e idempotência |
| Falha de entrega SNS → SQS | Fato pode não chegar à fila | Subscription DLQ e alarmes |
| SQS reentrega após commit | Mesma mensagem retorna | Deduplicar consumer + `eventId` |
| Mensagem fora de ordem | Transição inesperada | Versão/estado, retry controlado e reconciliação |
| PSP timeout | Resultado financeiro desconhecido | Lookup por referência, não repetir cegamente |
| Payments fora do ar | Pedidos permanecem pendentes | Recuperação assíncrona, alertas e política de expiração |
| DB compartilhado fisicamente falha | Vários serviços afetados | HA, backup/restore, avaliar separação física |

### Ordenação e replay

SQS Standard não garante ordem e pode duplicar entregas. A ordenação por aggregate pode exigir versão sequencial, política de transição e tratamento de lacunas; FIFO por `groupId` é alternativa quando a exigência é forte. FIFO não elimina a necessidade de idempotência do efeito local ou externo. SQS não é um histórico permanente de eventos: definir retenção de outbox/inbox, auditoria, replay autorizado e política de schema/versionamento.

## Segurança, performance e operação de microsserviços

### Zero Trust e autorização

Rede privada reduz exposição, mas não prova identidade. Aplicar autenticação serviço-a-serviço (mTLS, tokens de workload ou mecanismo compatível com a topologia), TLS em trânsito, autorização de ações e recursos no serviço dono, políticas de egress e IAM least privilege. Propagar identidade de usuário por token/asserção verificável e audience apropriada, não por header `x-user-id` sem proteção. Webhooks seguem assinatura, replay protection e idempotência do provedor.

Em SaaS multi-tenant, cada chamada e evento tenant-scoped carrega contexto autenticado; cada serviço verifica autorização e impõe isolamento local no banco, cache e storage. Não basta validar tenant no Gateway. A implementação de referência de comércio não inclui tenancy; o guia [Multi-Tenant](/conceitos/introducao-a-arquitetura-multi-tenant) complementa essa evolução.

### Latência e amplificação

Uma cadeia síncrona adiciona latência e reduz tolerância a falhas. Se Gateway → Orders → Catalog consumir 30 ms + 60 ms + 120 ms de processamento/round-trips sequenciais, o mínimo aproximado é 210 ms, antes de filas internas, retries e overhead de rede. Não somar percentis p99 como se fossem médias ou assumir independência. Medir traces reais e estabelecer orçamento por operação.

Exemplo: 3 tentativas em cada uma de três camadas podem resultar em 27 chamadas ao destino. Definir uma camada responsável pelo retry, deadline compartilhado, jitter e circuit breaker. Usar API composition em paralelo apenas quando dependências independentes e limites de concorrência permitirem.

### Escalabilidade e backpressure

API escala com request rate, latência e saturação; worker escala com throughput, idade de mensagem e backlog, respeitando capacidade DB/PSP. Exemplo teórico: 20 operações em voo com latência média de 200 ms sustentam até aproximadamente 100 operações/s sob condições ideais; gargalos e variância reduzem esse teto. Ajustar pool, semáforo, limites por integração e graceful shutdown.

Pools somam por réplicas: 5 tasks Orders API × pool 20 + 3 workers × pool 10 = até 130 conexões Orders, além de outros serviços, migrations e monitoramento. Dimensionar o banco para o agregado, não por aplicação isoladamente.

### Readiness, liveness e deploy

Liveness verifica se o processo está operacional e deve evitar dependências remotas transitórias que geram restart storm. Readiness indica se pode aceitar trabalho e considera dependências realmente necessárias. Para gRPC, implementar health protocol ou mecanismo compatível com plataforma; para workers, heartbeat, estado de polling, idade de backlog e sinais de encerramento. Em ECS, health checks e deployment strategy devem ser configurados por workload. Parar novas entradas, drenar chamadas/consumo, liberar recursos dentro do prazo de shutdown e permitir reentrega quando necessário.

Deploy independente depende de contratos compatíveis e migrations expand/contract: adicionar coluna/capacidade, publicar versões compatíveis, migrar dados, trocar consumidores e só então remover versão antiga. Rollback de imagem não reverte schema destrutivo. Testar convivência de versões durante rolling deploy.

### Resiliência de dados

Definir RPO (perda de dados tolerável) e RTO (tempo de recuperação tolerável) por serviço. Backups e restauração precisam de testes reais. Banco de Orders restaurado para ponto anterior ao de Payments pode conter divergências; reconciliar IDs e estados por fatos duráveis e registros do PSP. Backups não substituem alta disponibilidade, e DLQ não substitui registro/auditoria financeira.

### Estratégias de decomposição de monólito

- Mapear bounded contexts e dependências reais, incluindo tabelas e invariantes.
- Medir gargalos e custo de coordenação; escolher primeira extração por valor, não por moda.
- Criar contrato público dentro do monólito antes de separar processo.
- Extrair dados e ownership com migração controlada; usar Strangler Fig para transferir tráfego gradualmente.
- Usar Anti-Corruption Layer quando modelos antigos e novos diferem.
- Evitar dual write descontrolado; CDC/outbox e reconciliação podem apoiar migração.
- Desativar caminho antigo apenas após validar comportamento, observabilidade e rollback.

## Decisões arquiteturais

| Decisão | Referência | Alternativas e critério |
| --- | --- | --- |
| Repositório | Monorepo pnpm | Polyrepo se autonomia de equipes/ACL/build justificar |
| Serviços | Catalog, Orders, Payments | Monólito modular se custo distribuído não se justificar |
| Entrada | Gateway NestJS + ALB/WAF | API Gateway gerenciado, BFF, ingress |
| RPC | gRPC privado | REST interno quando simplicidade/interoperabilidade for prioritária |
| Eventos | SNS/SQS Standard | FIFO para ordem por grupo, RabbitMQ/Kafka conforme semântica |
| Estado | PostgreSQL lógico por serviço | Instância dedicada ou outro armazenamento conforme requisitos |
| Runtime | ECS Fargate | EKS se requisitos operacionais justificarem; VMs/serverless conforme carga |
| Coordenação | Coreografia | Saga orquestrada para workflow complexo |
| Deploy | Workloads independentes | Extrair pipelines adicionais conforme maturidade |

## Antipatterns

- **Nano-services:** serviço por tabela ou função sem limite de negócio, multiplicando rede e operação.
- **Distributed monolith:** deploy conjunto obrigatório, banco compartilhado sem ownership e chamadas circulares.
- **Chatty services:** várias chamadas remotas para montar operação simples.
- **Shared business models:** biblioteca comum contendo entidades e regras de todos os contextos.
- **God gateway:** toda regra de negócio concentrada na borda.
- **Retry storm:** retentativas aninhadas, ilimitadas e sem jitter.
- **Dual write:** gravar estado e publicar evento sem mecanismo durável.
- **Fake autonomy:** código separado mas dependência de migration e release global.
- **Observability blind spot:** logs sem correlação, sem métricas de filas e ausência de runbooks.

## Checklist de revisão

- [ ] Cada serviço representa capacidade coesa e tem ownership definido?
- [ ] Build, imagem, configuração e deploy podem ocorrer independentemente?
- [ ] Bancos/roles/migrations são segregados e sem acesso direto cross-service?
- [ ] Contratos gRPC e eventos são versionados e testados para compatibilidade?
- [ ] Autenticação interna e autorização de recurso não dependem apenas da rede ou gateway?
- [ ] RPCs têm deadline, cancelamento, política de retry e limites de concorrência?
- [ ] Estado + Outbox e Inbox + efeito são atômicos localmente?
- [ ] Identidade de evento e chave idempotente sobrevivem a retries?
- [ ] Falhas ambíguas de PSP têm reconciliação e estado recuperável?
- [ ] Workers possuem leases, visibility timeout, shutdown e DLQ/redrive controlado?
- [ ] Migrations seguem compatibilidade entre versões e rollback foi planejado?
- [ ] Métricas, traces e logs identificam falhas síncronas e assíncronas?
- [ ] Testes incluem duplicatas, timeouts pós-commit, falha de rede e indisponibilidade?
- [ ] Capacidade, custo, RPO/RTO e SLO justificam o desenho?

> [!sim] Princípio central
>
> Microsserviços não são uma estrutura de pastas nem uma coleção de APIs pequenas. São limites de responsabilidade, dados, deploy e operação. Se não há autonomia real ou benefício demonstrável, um monólito modular pode ser uma arquitetura superior para aquele momento.

---

> [!atencao] Escopo e lacunas
>
> Todos os caminhos da árvore de referência foram abordados, incluindo os arquivos repetidos de empacotamento/testes. Os trechos são fragmentos didáticos, com imports, helpers e providers auxiliares omitidos, e não foram implantados ou auditados.
>
> Para implementação real, completar tsconfigs/lockfile, configuração e DI de cada serviço, módulos de saúde, autenticação interna, DTOs e mappers auxiliares, contratos de idempotência, leases e reconciliação financeira, migrations completas, geração de stubs, Terraform providers/state/inputs/outputs, bootstrap local e pipelines funcionais. A organização e stack são escolhas propostas para o estudo, não requisitos universais da arquitetura.
