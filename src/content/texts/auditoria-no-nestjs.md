> [!definicao]
>
> **Trilha de auditoria** é o registro permanente de **quem** fez **o quê**, **quando**, em qual recurso e com qual resultado.

> [!analogia] O livro da portaria
>
> Nome, hora e apartamento visitado, à caneta. Ninguém arranca a página.

## Auditoria não é log

| | Log | Auditoria |
| --- | --- | --- |
| **Pergunta** | Por que quebrou? | Quem fez isso? |
| **Quem lê** | Time técnico | Segurança, suporte, jurídico |
| **Pode perder uma linha?** | Às vezes | Não |
| **Dura** | Dias ou semanas | Meses ou anos |
| **Onde fica** | Ferramenta de logs | Banco, sem edição |

## O que registrar

| Campo | Pergunta | Exemplo |
| --- | --- | --- |
| **who** | Quem? | `user:42` |
| **what** | Fez o quê? | `order.refund` |
| **resource** | Em quê? | `order:981` |
| **outcome** | Deu certo? | `success`, `denied` |
| **timestamp** | Quando? | `2026-12-23T14:05:11Z` |
| **request id** | Em qual requisição? | `7f3c…` |

> [!sim] Registre
>
> - Login, troca de senha e de permissão.
> - Dinheiro: reembolso, desconto, estorno.
> - Exportação e exclusão de dados.
> - Acessos **negados**.

> [!nao] Nunca registre
>
> - Senha, token ou chave.
> - Número de cartão.
> - O corpo inteiro da requisição.

## A trilha entra na mesma transação

Se o reembolso grava e a auditoria falha, você tem uma ação sem autor.

```animacao
auditoria-na-transacao
```

## No Nest

```ts audit-event.entity.ts
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('audit_events')
@Index(['resourceType', 'resourceId', 'createdAt'])
export class AuditEvent {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date; // a hora é do banco, não de quem chamou

  @Column({ name: 'actor_id', type: 'varchar', nullable: true })
  actorId: string | null; // nulo: visitante

  @Column({ name: 'tenant_id', type: 'varchar', nullable: true })
  tenantId: string | null;

  @Column()
  action: string;

  @Column({ name: 'resource_type' })
  resourceType: string;

  @Column({ name: 'resource_id', type: 'varchar', nullable: true })
  resourceId: string | null;

  @Column()
  outcome: 'success' | 'denied' | 'failure';

  @Column({ name: 'request_id', type: 'varchar', nullable: true })
  requestId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  changes: object | null;
}
```

```ts audit.service.ts
import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { AuditEvent } from './audit-event.entity';

export type AuditEntry = Pick<AuditEvent, 'actorId' | 'action' | 'resourceType' | 'outcome'> &
  Partial<Pick<AuditEvent, 'tenantId' | 'resourceId' | 'requestId' | 'changes'>>;

@Injectable()
export class AuditService {
  constructor(private readonly dataSource: DataSource) {}

  // Com o manager da transação, a trilha e a ação valem juntas ou nenhuma vale
  async record(entry: AuditEntry, manager: EntityManager = this.dataSource.manager) {
    await manager.insert(AuditEvent, entry);
  }
}
```

```ts orders.service.ts
import { ConflictException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditService } from './audit.service';
import { Order } from './order.entity';

export interface Actor {
  userId: string;
  tenantId: string;
  requestId: string;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  async refund(actor: Actor, orderId: string) {
    await this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.update(
        Order,
        { id: orderId, tenantId: actor.tenantId, status: 'paid' },
        { status: 'refunded' },
      );
      if (!affected) throw new ConflictException('Este pedido não pode ser reembolsado');

      await this.audit.record(
        {
          actorId: actor.userId,
          tenantId: actor.tenantId,
          requestId: actor.requestId,
          action: 'order.refund',
          resourceType: 'order',
          resourceId: orderId,
          outcome: 'success',
          changes: { status: { from: 'paid', to: 'refunded' } },
        },
        manager,
      );
    });
  }
}
```

O `changes` guarda só os campos que mudaram, com o antes e o depois.

### Os acessos negados

Eles não chegam ao service. Quando a [policy](/conceitos/autorizacao-no-nestjs) recusa alguém, o Nest publica um evento. É só escutar:

```ts denied-access.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { AuthorizationEvents } from '@nestjs/authorization';
import { AuditService } from './audit.service';

@Injectable()
export class DeniedAccessListener {
  private readonly logger = new Logger(DeniedAccessListener.name);

  constructor(events: AuthorizationEvents, audit: AuditService) {
    events.events$.subscribe(({ user, policy, ability, handler }) => {
      const actor = user as { id: string; tenantId: string } | null;
      audit
        .record({
          actorId: actor?.id ?? null,
          tenantId: actor?.tenantId ?? null,
          action: ability ?? 'unknown',
          resourceType: policy ?? handler ?? 'unknown',
          outcome: 'denied',
        })
        .catch((error: Error) => this.logger.error('Falha ao auditar', error.stack));
    });
  }
}
```

O `authorize()` gera o evento mesmo que você troque a resposta por um 404. O `can()` não gera: ele só pergunta.

## Ninguém edita a trilha

Tire da aplicação a permissão de alterar. Nem um bug, nem um invasor com a senha dela apaga os rastros:

```sql
-- “app” é o usuário da aplicação, e não o dono da tabela
REVOKE ALL ON audit_events FROM app;
GRANT INSERT, SELECT ON audit_events TO app;
```

Para exigências mais rígidas, envie uma cópia para fora do banco, como um bucket com bloqueio de exclusão.

## Erros comuns

### 1. Auditar pelo interceptor

Ele vê a rota, mas não o que mudou no banco. E não roda quando o guard nega. Serve para log de acesso.

### 2. “O sistema fez”

Rotinas automáticas também têm nome: `job:fechamento-mensal`. Se um atendente agiu pelo cliente, registre os dois.

### 3. Guardar dados pessoais à toa

Use o id, não o nome e o CPF. A trilha dura anos, e a LGPD vale para ela também.

### 4. Nunca consultar

Uma trilha que ninguém lê só serve depois do estrago. Crie alertas, como mostra a [observabilidade de segurança](/conceitos/observabilidade-de-seguranca).
