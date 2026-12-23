> [!definicao]
>
> **Multi-tenancy** é atender vários clientes (tenants) com a mesma aplicação, sem que um veja os dados do outro.

> [!analogia] O prédio
>
> Todos usam o mesmo elevador e a mesma portaria. Mas a chave do 101 não abre o 102.

A teoria está em [Arquitetura Multi-Tenant](/conceitos/introducao-a-arquitetura-multi-tenant). Aqui, você vê como fazer no Nest, em três passos:

```fluxo
Descobrir o tenant
Guardar no contexto
Usar em toda consulta
```

## 1. Descobrir o tenant

| Forma | Exemplo | Bom para |
| --- | --- | --- |
| **Subdomínio** | `acme.app.com` | Produto web: cada cliente tem o seu endereço |
| **Header** | `X-Tenant-Id: acme` | API entre sistemas e apps |
| **Token** | Campo dentro do JWT | Usuário que pertence a um tenant só |

> [!atencao] Header e subdomínio não provam nada
>
> Qualquer pessoa pode mandar `X-Tenant-Id: concorrente`. Eles dizem qual tenant foi **pedido**. Depois do login, confira se o usuário **pertence** a ele.

## 2. Guardar no contexto

O `AsyncLocalStorage` guarda um valor que vale só para aquela requisição. Assim, você não passa o `tenantId` por todos os métodos.

```ts tenant.context.ts
import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TenantContext {
  private readonly storage = new AsyncLocalStorage<string>();

  run(tenantId: string, next: () => void) {
    this.storage.run(tenantId, next);
  }

  get tenantId(): string {
    const tenantId = this.storage.getStore();
    // Sem tenant, falhe. Nunca siga sem filtro.
    if (!tenantId) throw new Error('Nenhum tenant no contexto');
    return tenantId;
  }
}
```

```ts tenant.middleware.ts
import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { TenantContext } from './tenant.context';

const BASE_DOMAIN = '.app.com';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly context: TenantContext) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const tenantId = this.fromSubdomain(req.hostname) ?? req.get('x-tenant-id');

    if (!tenantId || !/^[a-z0-9-]{1,40}$/.test(tenantId)) {
      throw new BadRequestException('Tenant não informado ou inválido');
    }

    this.context.run(tenantId, next);
  }

  private fromSubdomain(host: string) {
    return host.endsWith(BASE_DOMAIN) ? host.slice(0, -BASE_DOMAIN.length) : undefined;
  }
}
```

```ts tenant.guard.ts
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { TenantContext } from './tenant.context';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly context: TenantContext) {}

  canActivate(execution: ExecutionContext) {
    // request.user vem do guard de autenticação, que roda antes
    const { user } = execution.switchToHttp().getRequest<{ user?: { tenants: string[] } }>();

    if (!user?.tenants.includes(this.context.tenantId)) {
      throw new ForbiddenException('Você não pertence a este tenant');
    }

    return true;
  }
}
```

- **Middleware:** descobre o tenant pedido e abre o contexto.
- **Guard:** confere se o usuário logado pertence a ele.

## 3. Onde ficam os dados

| Modelo | Isolamento | Custo | Bom para |
| --- | --- | --- | --- |
| **Mesma tabela, com `tenant_id`** | Depende do código | Baixo | Muitos clientes pequenos |
| **Um schema por tenant** | Médio | Médio | Dezenas de clientes |
| **Um banco por tenant** | Forte | Alto | Clientes grandes ou exigência legal |

### Mesma tabela — filtre em um lugar só

```ts projects.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { TenantContext } from './tenant.context';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    private readonly context: TenantContext,
  ) {}

  findAll() {
    return this.projects.findBy({ tenantId: this.context.tenantId });
  }

  // Também por id: sem o tenant, um id adivinhado abre o dado do vizinho
  findOne(id: string) {
    return this.projects.findOneBy({ id, tenantId: this.context.tenantId });
  }
}
```

Alguém um dia vai esquecer o filtro. No PostgreSQL, o **Row-Level Security** é a segunda tranca: o próprio banco esconde as linhas dos outros.

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects FORCE ROW LEVEL SECURITY; -- vale também para o dono da tabela

CREATE POLICY tenant_isolation ON projects
  USING (tenant_id = current_setting('app.tenant_id'));

-- No início de cada transação; vale só até o fim dela
SELECT set_config('app.tenant_id', 'acme', true);
```

> [!atencao] Superusuário ignora o RLS
>
> A aplicação precisa se conectar com um usuário comum do banco.

### Um banco por tenant — uma conexão para cada

Abra a conexão no primeiro uso e reaproveite nas próximas:

```ts tenant-connections.ts
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Project } from './project.entity';
import { TenantContext } from './tenant.context';
import { TenantRegistry } from './tenant.registry';

@Injectable()
export class TenantConnections implements OnModuleDestroy {
  private readonly connections = new Map<string, Promise<DataSource>>();

  constructor(
    private readonly context: TenantContext,
    private readonly registry: TenantRegistry,
  ) {}

  get current(): Promise<DataSource> {
    const { tenantId } = this.context;
    let connection = this.connections.get(tenantId);

    if (!connection) {
      // Guarda a Promise: duas requisições juntas abrem uma conexão só
      connection = this.open(tenantId);
      this.connections.set(tenantId, connection);
      // Se falhar, permite tentar de novo
      connection.catch(() => this.connections.delete(tenantId));
    }

    return connection;
  }

  private async open(tenantId: string) {
    // Só tenants cadastrados. Nunca monte a URL com o que veio do cliente.
    const url = await this.registry.databaseUrl(tenantId);

    return new DataSource({
      type: 'postgres',
      url,
      entities: [Project],
      extra: { max: 5 }, // pool pequeno: ele se multiplica pelos tenants
    }).initialize();
  }

  async onModuleDestroy() {
    const opened = await Promise.allSettled(this.connections.values());
    await Promise.all(opened.map((c) => c.status === 'fulfilled' && c.value.destroy()));
  }
}
```

No service, basta `const db = await this.connections.current` e `db.getRepository(Project)`.

> [!atencao] Faça a conta das conexões
>
> 200 tenants × 5 conexões × 3 instâncias da API = 3.000 conexões. Feche as que ficam ociosas ou use um pooler, como o PgBouncer.

## Erros comuns

### 1. Cache sem o tenant na chave

`projects:list` mostra os dados de um cliente para outro. Use `acme:projects:list`.

### 2. Fila sem o tenant na mensagem

O contexto não atravessa a fila. Mande o `tenantId` junto e abra o contexto no consumidor.

### 3. `UNIQUE` sem o tenant

Dois clientes podem ter o mesmo SKU. A regra é `UNIQUE (tenant_id, sku)`.

### 4. Provider com escopo de requisição

Funciona, mas recria toda a cadeia de services a cada chamada. O `AsyncLocalStorage` evita isso.

## Qual escolher?

Comece com a **mesma tabela** e RLS. Separe o banco só para quem exige, por contrato, por lei ou por volume. E tenha um teste que loga como um tenant e tenta ler o dado de outro.
