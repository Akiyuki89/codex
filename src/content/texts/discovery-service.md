> [!definicao]
>
> O **DiscoveryService** lista tudo o que existe no container: providers e controllers. Com o **MetadataScanner**, você percorre os métodos de cada um e encontra os que têm uma etiqueta.

> [!analogia] A chamada na sala
>
> Em vez de cada aluno ir até a secretaria se inscrever, a professora passa na sala e pergunta: “quem é do coral?”.

## Você já usa

`@Cron()`, `@OnEvent()`, `@Processor()`: você põe o decorator, e funciona. Alguém, ao iniciar, saiu procurando essas etiquetas. É assim que se faz.

```animacao
registro-automatico
```

## Na prática

Um registro de tarefas administrativas. Qualquer service pode oferecer uma, só com o decorator:

```ts admin-task.decorator.ts
import { DiscoveryService } from '@nestjs/core';

export interface AdminTaskOptions {
  name: string;
  description: string;
}

export const AdminTask = DiscoveryService.createDecorator<AdminTaskOptions>();
```

```ts admin-tasks.registry.ts
import {
  Injectable,
  Logger,
  NotFoundException,
  type OnModuleInit,
} from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { AdminTask, type AdminTaskOptions } from './admin-task.decorator';

interface Entry extends AdminTaskOptions {
  owner: string;
  run: () => Promise<unknown>;
}

@Injectable()
export class AdminTasksRegistry implements OnModuleInit {
  private readonly logger = new Logger(AdminTasksRegistry.name);
  private readonly tasks = new Map<string, Entry>();

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly scanner: MetadataScanner,
  ) {}

  onModuleInit() {
    for (const provider of this.discovery.getProviders()) {
      const { instance } = provider;
      // Só classes já criadas: um provider por requisição ainda não existe
      if (!instance?.constructor || !provider.isDependencyTreeStatic()) continue;

      const prototype = Object.getPrototypeOf(instance);
      for (const method of this.scanner.getAllMethodNames(prototype)) {
        const task = this.discovery.getMetadataByDecorator(AdminTask, provider, method);
        if (task) this.add(task, instance, method);
      }
    }
    // O antídoto da mágica: conte o que encontrou
    this.logger.log(`Tarefas: ${[...this.tasks.keys()].join(', ') || 'nenhuma'}`);
  }

  private add(task: AdminTaskOptions, instance: any, method: string) {
    const owner = `${instance.constructor.name}.${method}`;
    const existing = this.tasks.get(task.name);
    // Falha ao iniciar, e não às duas da manhã
    if (existing) throw new Error(`${task.name} repetida: ${existing.owner} e ${owner}`);

    this.tasks.set(task.name, { ...task, owner, run: async () => instance[method]() });
  }

  list() {
    return [...this.tasks.values()].map(({ name, description, owner }) => ({
      name,
      description,
      owner,
    }));
  }

  run(name: string) {
    const task = this.tasks.get(name);
    if (!task) throw new NotFoundException(`Tarefa ${name} não existe`);
    return task.run();
  }
}
```

```ts admin-tasks.module.ts
import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { AdminTasksRegistry } from './admin-tasks.registry';

@Module({
  imports: [DiscoveryModule],
  providers: [AdminTasksRegistry],
  exports: [AdminTasksRegistry],
})
export class AdminTasksModule {}
```

```ts reports.service.ts
import { Injectable } from '@nestjs/common';
import { AdminTask } from './admin-task.decorator';

@Injectable()
export class ReportsService {
  @AdminTask({ name: 'rebuild-reports', description: 'Refaz os relatórios do mês' })
  async rebuild() {
    return { rebuilt: 12 };
  }
}
```

O `ReportsService` não importa o registro, e o registro não conhece o `ReportsService`. Uma tarefa nova é **só** um método com etiqueta.

## O preço

Ninguém chama `rebuild()` no código. Quem procurar as referências não acha nenhuma, conclui que está morto e **apaga**.

| Ajuda | Atrapalha |
| --- | --- |
| Biblioteca que muitos projetos usam | Três itens que nunca mudam |
| Plugins, que chegam de fora | Quando a ordem de registro importa |
| Dezenas de handlers do mesmo tipo | Um time que ainda não conhece o Nest |

Com três itens, uma lista explícita é melhor:

```ts
const tasks = [rebuildReports, clearSessions, syncCatalog];
```

## Se fizer, faça visível

- **Registre no log** o que foi encontrado, ao iniciar.
- **Falhe na hora** se houver nome repetido.
- **Guarde o dono:** classe e método, para o erro dizer de onde veio.
- **Documente** o decorator, com um exemplo.

## Erros comuns

### 1. Procurar cedo demais

No construtor, as outras instâncias ainda não existem. Use `onModuleInit`, ou `onApplicationBootstrap`.

### 2. Tirar o método do objeto

`const run = instance[method]` perde o `this`. Chame sempre por `instance[method]()`.

### 3. Procurar a cada requisição

O container não muda depois de iniciar. Procure **uma vez** e guarde.
