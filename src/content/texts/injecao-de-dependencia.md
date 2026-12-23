## O que é Dependency Injection no Nest?

> [!definicao]
>
> No NestJS, a **Dependency Injection (DI)** é o mecanismo que **entrega automaticamente as dependências** de uma classe, sem você precisar instanciá-las na mão.

Você **declara o que precisa**, e o Nest **resolve e injeta**. Simples assim.

```ts
import { Controller, Injectable } from '@nestjs/common';

@Injectable()
export class UserService {}

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}
}
```

Você pede no construtor, e o Nest entrega a instância certa. Isso vale para services, repositories, clients, strategies etc. Zero stress, só arquitetura bonita.

> [!sim] Benefícios reais
>
> - **Troca fácil de implementação:** mock ou real.
> - **Menos acoplamento:** o controller não sabe como o service é criado.
> - **Testes muito mais simples:** você injeta um stub ou um mock.
> - **Código mais limpo e modular:** manutenção sem dor de cabeça.

A ideia geral, fora do Nest, está em [Dependency Injection](/conceitos/dependency-injection), em Design Patterns.

## Provider — o que é e como o Nest cria

> [!definicao]
>
> Um **provider** é qualquer classe, valor ou factory registrado no contêiner de DI.

Formas de provider:

| Forma | Como se declara | Para que serve |
| --- | --- | --- |
| **Class provider** | `@Injectable()` e a classe em `providers` | A mais comum. |
| **Value provider** | `useValue` | Injeta um objeto fixo: config, constantes, clients já prontos. |
| **Factory provider** | `useFactory` | Cria a instância dinamicamente. Bom para clients com config. |
| **Existing provider** | `useExisting` | É um alias: “use este provider como aquele token”. |

### Tokens (importante de verdade)

O Nest resolve dependências por **token**. Normalmente, o token é a própria **classe**, mas pode ser uma `string` ou um `symbol`, o que é ótimo para interfaces e ports.

### E as interfaces?

Se você usa uma interface TypeScript pura (`IUserRepo`), lembre: **interface não existe em runtime**. Então, você injeta via **token** (`symbol` ou `string`) e faz o binding no módulo.

## Lifetime e scopes

O **scope** define quanto tempo a instância vive e quantas instâncias existem.

| Scope | Instâncias | Quando usar |
| --- | --- | --- |
| **`DEFAULT`** (singleton) | Uma para toda a aplicação | Quase sempre |
| **`REQUEST`** | Uma por request | Contexto de cada request |
| **`TRANSIENT`** | Uma para cada classe que injeta | Raramente, em um back-end típico |

### DEFAULT: o padrão

Compartilhado por todas as requests, com a melhor performance. É o que você quer para repositories, services stateless, clients e config.

**Regra de ouro:** provider singleton tem que ser **stateless**, sem guardar coisa de request dentro dele.

### REQUEST: uma por request

Útil quando você precisa de contexto por request: tenant atual, usuário atual, `correlationId`, `traceId` ou “transaction context” (com cuidado).

**Custo:** mais instâncias, mais overhead, e o cache interno do provider se perde, porque cada request começa do zero.

**Use quando** você realmente precisa de estado por request e não quer passá-lo em parâmetros.

### TRANSIENT: uma por injeção

Cada classe que injeta recebe uma instância nova, só dela. Bom para objetos “descartáveis”: builders, formatters e adapters com estado curto.

## Efeito cascata do scope

Se um provider **REQUEST** é dependência de outro provider, o scope “contamina” para cima.

```fluxo
TenantContext (REQUEST)
UserService vira REQUEST
UserController vira REQUEST
```

Exemplo mental: o `UserService` (`DEFAULT`) injeta o `TenantContext` (`REQUEST`). Resultado: o `UserService` passa a ser **request-scoped** na prática, e quem o injeta também.

> [!nao] Isso pode
>
> - aumentar o custo sem você perceber;
> - mudar o comportamento (instâncias diferentes);
> - complicar os testes e a análise de performance.

> [!sim] Então
>
> Isole o request scope nas camadas de “borda” (controllers, interceptors) quando der.

O `TRANSIENT` não contamina: um singleton que injeta um provider transient continua singleton.

## Onde DI + scopes costumam ser usados em projetos sérios

### Multi-tenant

- `TenantContextService` como `REQUEST`.
- O tenant é resolvido por subdomínio ou header.
- Os repositórios pegam a conexão do tenant.

**Atenção:** não guarde o `tenantId` em um singleton como estado.

### Correlation ID e observabilidade

- Um interceptor pega o `x-correlation-id`.
- O valor fica no contexto da request (request scope) ou em `AsyncLocalStorage`.
- O logger usa esse contexto.

---

E as **transações**? O request scope pode carregar um “Unit of Work” por request, mas muita gente prefere tratar a transação por método ou use case e passá-la explicitamente.

## Erros clássicos e como evitar

> [!nao] Erro 1: provider singleton com estado mutável de request
>
> “Vou salvar o `userId` no service e usar depois.”
>
> **Resultado:** race condition e dados vazando entre usuários.
>
> **Cura:** request scope ou passar o contexto como parâmetro.

> [!nao] Erro 2: request scope para tudo, “porque sim”
>
> **Resultado:** piora a performance e torna o comportamento confuso.
>
> **Cura:** default scope por padrão; request e transient só quando necessário.

> [!nao] Erro 3: tentar injetar uma interface TypeScript direto
>
> **Resultado:** não funciona em runtime.
>
> **Cura:** use um token (`symbol`) com `useClass` ou `useExisting`.
