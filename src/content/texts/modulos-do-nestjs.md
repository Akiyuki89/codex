## Visão mental rápida

```fluxo
Request (HTTP)
Controller
Service
Resposta
```

A request entra, o **Controller** orquestra a entrada e a saída e chama o **Provider/Service**, que cuida da regra e da integração. Depois, a resposta volta.

Tudo isso vive dentro de um **Module**, que declara quem existe e quem pode ser usado fora.

## Modules — o “contêiner” de contexto

> [!definicao]
>
> Um **Module** é a unidade de organização e encapsulamento.

Ele define:

- **`controllers`:** quem recebe a request (API).
- **`providers`:** quem executa a lógica (services, repositories, clients).
- **`imports`:** de quais outros módulos ele depende.
- **`exports`:** o que ele deixa público para outros módulos.

> [!sim] Por que importa
>
> - **Ajuda a separar Bounded Contexts:** cada módulo cuida de um pedaço do domínio ou de uma feature.
> - **Menos acoplamento:** outros módulos só enxergam o que você exporta.
> - **Testabilidade:** você testa módulo por módulo.
> - **Manutenção:** dá para evoluir features sem quebrar o resto.

Tipos comuns de módulo:

| Tipo | Exemplos |
| --- | --- |
| **Feature Module** | `UsersModule`, `OrdersModule`, `MinigamesModule` |
| **Shared/Common Module** | validação, logger, pipes, decorators |
| **Infrastructure Module** | `DatabaseModule`, `HttpClientsModule`, `CacheModule` |
| **Core/App Module** | `AppModule`, que só compõe tudo |

> [!atencao] Regra de ouro
>
> **Módulo exporta contrato, não detalhes.**

## Providers — onde a lógica mora (e a DI faz mágica)

> [!definicao]
>
> **Provider** é qualquer coisa registrada no contêiner de DI do Nest.

Normalmente:

- **`Service`:** regras e orquestração.
- **`Repository`:** persistência.
- **`Client`:** integrações externas (HTTP, gRPC, filas).
- **`Factory`:** cria objetos complexos.
- **`Strategy`:** políticas (auth, pricing etc.).

Você declara as dependências no construtor, e o Nest resolve: em vez de fazer `new Repo()`, você injeta `Repo`, e o Nest entrega a instância correta. Isso habilita:

- troca fácil de implementação (mock ou real);
- composição limpa;
- menor acoplamento.

> [!sim] Padrões que valem ouro
>
> - **Service não deveria conhecer HTTP.** Isso é do Controller.
> - **Repository não deveria ter regra de negócio.** Isso é do Service ou do Use Case.
> - Providers “fazem o trabalho”; Controllers “coordenam a entrada e a saída”.

## Controllers — o “adaptador” da borda

O Controller é a borda de entrada. Ele deve ser “magro”: fácil de ler, fácil de manter.

> [!sim] O que ele faz
>
> - Recebe a request.
> - Declara como a entrada é validada e transformada (com DTO + pipes).
> - Chama o service (provider).
> - Retorna a saída (DTO de resposta).

> [!nao] O que ele NÃO deveria fazer
>
> - Regra de negócio.
> - Lógica de persistência.
> - Integração externa direta (tipo axios no controller).

## Como isso se conecta na prática — o fluxo de dependências

```fluxo
Controller
Service
Repository e Clients
Infra (banco, HTTP)
```

Uma forma saudável de pensar em dependências:

- **`Controller`:** depende de `Service`.
- **`Service`:** depende de `Repository` e `Clients`.
- **`Repository` e `Clients`:** dependem da infra (banco, módulo HTTP etc.).
- **`Module`:** costura tudo isso e controla `exports` e `imports`.

> [!atencao] Nada deveria depender do Controller
>
> O Controller é ponta.

## Regras de modularização que evitam o caos

### Imports e exports

Se um módulo precisa usar um provider de outro módulo:

1. O provider tem que estar em `exports` do módulo de origem.
2. O módulo de origem tem que estar em `imports` do módulo consumidor.

### Evite o “SharedModule God”

Um shared module gigante vira gambiarra institucional: “resolve tudo” no curto prazo e destrói o encapsulamento no longo.

Melhor: `DatabaseModule`, `CacheModule` e `ObservabilityModule` separados, exportando o mínimo necessário.

---

Outro ponto é a **dependência circular**: se `A` importa `B` e `B` importa `A`, você está criando uma.

> [!nao] Sinais
>
> - `forwardRef()` começa a aparecer demais.
> - O seu domínio está acoplado errado.

> [!sim] Correção típica
>
> - Extrair um módulo de contrato (interfaces e tokens).
> - Quebrar a feature em “core” + “adapters”.
> - Mover a lógica comum para um terceiro módulo, neutro.

## Organização de pastas — padrão bom e simples

Cada feature tem a sua pasta, e o que é cross-cutting fica à parte:

```arvore
src/
├── users/ # uma pasta por feature
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── dto/
│   ├── repositories/ # ou infra/
│   ├── entities/ # se tiver
│   └── mappers/ # se precisar
├── common/ # guards, interceptors, pipes e filters
└── infra/ # banco, cache e HTTP
```
