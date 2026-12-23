Esta é a árvore de uma aplicação hexagonal: o núcleo fica em `domain/` e `application/`, e o resto o conecta ao mundo. Clique em uma pasta ou em um arquivo para ver o que ele faz e o código dele.

## Árvore de pastas

```arvore conceitos-da-hexagonal
src/
├── main.ts  # chave de ignição do processo
│
├── domain/  # regras do negócio, sem tecnologia
│   ├── entities/  # objetos com identidade
│   │   └── user.entity.ts
│   ├── value-objects/  # valores que se validam
│   │   └── email.value-object.ts
│   ├── services/  # regras que não cabem em uma entidade
│   │   └── user-domain.service.ts
│   ├── events/  # fatos que já aconteceram
│   │   └── user-created.event.ts
│   ├── errors/  # falhas em linguagem de negócio
│   │   └── invalid-user.error.ts
│   └── repositories/  # contratos de armazenamento
│       └── user.repository.interface.ts
│
├── application/  # coordena cada operação
│   ├── ports/  # contratos com o exterior
│   │   ├── in/  # o que a aplicação oferece
│   │   │   ├── create-user.port.ts
│   │   │   └── get-user.port.ts
│   │   └── out/  # o que a aplicação precisa de fora
│   │       ├── user-persistence.port.ts
│   │       ├── password-hasher.port.ts
│   │       └── event-publisher.port.ts
│   │
│   ├── use-cases/  # uma operação por arquivo
│   │   ├── create-user.use-case.ts
│   │   ├── get-user.use-case.ts
│   │   └── delete-user.use-case.ts
│   │
│   ├── dto/  # o que entra e o que sai
│   │   ├── create-user.command.ts
│   │   └── user.response.ts
│   │
│   └── services/  # fachada opcional
│       └── user-application.service.ts
│
├── adapters/  # traduzem tecnologias para as portas
│   ├── in/  # quem aciona a aplicação
│   │   ├── http/
│   │   │   ├── controllers/
│   │   │   │   └── user.controller.ts
│   │   │   ├── routes/
│   │   │   │   └── user.routes.ts
│   │   │   ├── requests/  # formato aceito na entrada
│   │   │   │   └── create-user.request.ts
│   │   │   ├── responses/  # formato do JSON de saída
│   │   │   │   └── user.response.ts
│   │   │   └── mappers/  # HTTP ⇄ aplicação
│   │   │       └── user-http.mapper.ts
│   │   │
│   │   ├── messaging/  # recebe mensagens
│   │   │   └── user-created.consumer.ts
│   │   │
│   │   └── cli/  # recebe comandos do terminal
│   │       └── create-user.command.ts
│   │
│   └── out/  # quem atende aos pedidos do núcleo
│       ├── persistence/  # grava e lê os dados
│       │   └── mongoose/
│       │       ├── schemas/
│       │       │   └── user.schema.ts
│       │       ├── repositories/
│       │       │   └── mongoose-user.repository.ts
│       │       └── mappers/  # documento ⇄ entidade
│       │           └── user-persistence.mapper.ts
│       │
│       ├── messaging/  # publica eventos
│       │   └── rabbitmq-event.publisher.ts
│       │
│       ├── cryptography/  # gera e confere o hash da senha
│       │   └── bcrypt-password-hasher.ts
│       │
│       └── external-services/  # chama serviços remotos
│           └── notification/
│               └── notification-http.adapter.ts
│
├── infrastructure/  # conexões, configuração e logs
│   ├── config/
│   │   └── env.config.ts
│   ├── database/
│   │   └── mongo.connection.ts
│   ├── messaging/
│   │   └── rabbitmq.connection.ts
│   └── observability/
│       └── logger.ts
│
└── bootstrap/  # junta todas as peças
    ├── container.ts  # liga cada porta à sua implementação
    ├── http-server.ts  # monta o Express e traduz erros
    └── application.bootstrap.ts  # abre e encerra os recursos

test/  # testes automatizados
├── unit/  # o núcleo, sem banco nem broker
│   ├── domain/
│   └── application/
├── integration/  # adaptadores com serviços de verdade
│   ├── adapters/
│   └── infrastructure/
└── e2e/  # da requisição à resposta
    └── user.e2e.spec.ts
```

> [!sim] Por onde começar a leitura?
>
> - Pelo `domain/`, que mostra as regras sem nenhuma tecnologia.
> - Depois, por `application/`: as portas dizem o que entra e o que é preciso de fora, e os use cases ligam as duas pontas.
> - Em seguida, por `adapters/`, para ver quem se encaixa em cada porta.
> - Por último, `infrastructure/` e `bootstrap/`, que abrem as conexões e montam tudo.
