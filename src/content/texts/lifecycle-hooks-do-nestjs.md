> [!definicao]
>
> Os **Lifecycle Hooks** são eventos que o NestJS dispara automaticamente em momentos específicos da vida do seu servidor: desde o momento em que ele “acorda” e carrega os módulos até o momento em que é desligado.

> [!analogia] A analogia do piloto
>
> Pense neles como o checklist de um piloto de avião antes da decolagem e depois do pouso.

## A sequência de inicialização (startup)

Quando você roda `npm run start`, o NestJS segue uma ordem rigorosa. Os dois hooks mais importantes aqui são:

### `onModuleInit()`

É disparado assim que as dependências do módulo atual estão resolvidas.

- **Quando usar:** para inicializar algo de que o próprio módulo precisa (conectar a um cliente de cache, validar configurações).
- **Cuidado:** o servidor ainda não aceita conexões externas aqui.

### `onApplicationBootstrap()`

É disparado depois que **todos** os módulos foram inicializados, mas **antes** de o servidor começar a “ouvir” requisições.

- **Quando usar:** para tarefas que dependem de outros módulos prontos (rodar uma migração de banco de dados, preencher um cache inicial, conectar a um broker como o RabbitMQ).

## Implementação na prática

Para usar um hook, você implementa a interface correspondente no seu Service, Controller ou módulo.

```ts database.service.ts
import { Injectable, OnApplicationBootstrap, OnModuleInit } from '@nestjs/common';

@Injectable()
export class DatabaseService implements OnModuleInit, OnApplicationBootstrap {
  // 1. Executa quando este módulo está pronto
  onModuleInit() {
    console.log('✅ DatabaseService: módulo inicializado e dependências injetadas.');
  }

  // 2. Executa quando TODOS os módulos estão prontos
  async onApplicationBootstrap() {
    console.log('🚀 Módulos prontos! Verificando a conexão com o banco de dados...');
    await this.checkDatabaseConnection();
  }

  private async checkDatabaseConnection() {
    // Lógica de ping no banco
  }
}
```

> [!atencao] Não funciona com request scope
>
> O Nest não chama os hooks em providers `REQUEST`, porque eles nascem e morrem a cada requisição.

## A sequência de encerramento (shutdown)

Uma aplicação profissional não morre simplesmente quando você dá um `Ctrl+C`. Ela faz um **graceful shutdown** (encerramento gracioso), fechando as conexões abertas para não corromper dados.

| Hook | Quando é chamado |
| --- | --- |
| **`onModuleDestroy()`** | Assim que o processo de desligamento começa. |
| **`beforeApplicationShutdown()`** | Depois do `onModuleDestroy()` e **antes** de o servidor fechar as conexões. |
| **`onApplicationShutdown()`** | Depois que as conexões foram fechadas. É o último suspiro (ideal para logs finais). |

> [!atencao] Nota de ouro
>
> Para que esses hooks respondam aos sinais do sistema, como `SIGTERM` e `Ctrl+C`, você precisa ativá-los no `main.ts`:
>
> ```ts
> // Sem isso, o sinal encerra o processo sem chamar os hooks!
> app.enableShutdownHooks();
> ```
>
> Se você mesmo chamar `app.close()`, eles rodam sem essa linha.

## Resumo do ciclo de vida do servidor

### Subindo

1. **Início do processo**
2. **`onModuleInit()`:** os módulos são inicializados um a um.
3. **`onApplicationBootstrap()`:** todos os módulos estão de pé.
4. **O servidor abre a porta** e começa a aceitar requisições. Aqui entram middlewares, guards etc.

### Descendo

1. **Sinal de parada** (`SIGTERM` ou `SIGINT`)
2. **`onModuleDestroy()`**
3. **`beforeApplicationShutdown()`**
4. **As conexões são fechadas**
5. **`onApplicationShutdown()`**
6. **Fim do processo**

---

Quem dispara os hooks de inicialização é o próprio `app.listen()`, antes de abrir a porta.

## Dica avançada — hooks assíncronos

Todos os hooks podem ser `async`. O NestJS é inteligente o suficiente para **esperar** a sua `Promise` ser resolvida antes de seguir para o próximo passo do ciclo de vida.

Se o seu `onModuleInit` demorar 10 segundos, o servidor vai demorar 10 segundos a mais para subir. Use com responsabilidade!
