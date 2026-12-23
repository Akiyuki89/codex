Esta é a árvore de um único contexto, o de usuários, dividido em quatro camadas. Clique em uma pasta ou em um arquivo para ver o que ele faz e o código dele.

## Árvore de pastas

```arvore conceitos-do-ddd
src/
└── users/  # um bounded context inteiro
    ├── application/  # a sequência de cada operação
    │   ├── commands/  # o que muda o sistema
    │   │   ├── create-user/
    │   │   │   ├── create-user.command.ts
    │   │   │   └── create-user.handler.ts
    │   │   └── update-user/
    │   │       ├── update-user.command.ts
    │   │       └── update-user.handler.ts
    │   │
    │   ├── queries/  # o que só lê
    │   │   └── get-user/
    │   │       ├── get-user.query.ts
    │   │       └── get-user.handler.ts
    │   │
    │   ├── use-cases/  # operações fora do par comando e handler
    │   ├── mappers/  # agregado → dados de saída
    │   ├── ports/  # o que a aplicação precisa de fora
    │   │   ├── hasher.port.ts
    │   │   ├── event-bus.port.ts
    │   │   └── mailer.port.ts
    │   │
    │   ├── tokens/  # nomes para a injeção de dependência
    │   │   ├── user-repository.token.ts
    │   │   ├── hasher.token.ts
    │   │   └── event-bus.token.ts
    │   │
    │   ├── errors/  # falhas da operação
    │   └── dtos/  # dados que a aplicação devolve
    │
    ├── domain/  # as regras do negócio
    │   ├── aggregates/  # grupos sempre corretos em conjunto
    │   │   └── user.aggregate.ts
    │   │
    │   ├── entities/  # objetos com identidade
    │   │   └── user-session.entity.ts
    │   │
    │   ├── value-objects/  # valores que se validam
    │   │   ├── user-id.vo.ts
    │   │   ├── email.vo.ts
    │   │   └── password.vo.ts
    │   │
    │   ├── events/  # fatos que já aconteceram
    │   │   ├── user-created.event.ts
    │   │   ├── user-activated.event.ts
    │   │   └── user-email-changed.event.ts
    │   │
    │   ├── repositories/  # contratos para guardar agregados
    │   │   └── user.repository.ts
    │   │
    │   ├── services/  # regras entre vários agregados
    │   │   └── user-domain.service.ts
    │   │
    │   ├── factories/  # criam agregados válidos
    │   │   └── user.factory.ts
    │   │
    │   └── errors/  # regras quebradas
    │       ├── invalid-email.error.ts
    │       └── user-already-blocked.error.ts
    │
    ├── infrastructure/  # a tecnologia que atende aos contratos
    │   ├── persistence/  # grava e lê os agregados
    │   │   ├── entities/  # o desenho das tabelas
    │   │   │   └── user.orm-entity.ts
    │   │   │
    │   │   ├── mappers/  # agregado ⇄ linha da tabela
    │   │   │   └── user-persistence.mapper.ts
    │   │   │
    │   │   └── repositories/  # contratos cumpridos com PostgreSQL
    │   │       └── postgres-user.repository.ts
    │   │
    │   ├── messaging/  # entrega e recebe mensagens
    │   │   ├── publishers/
    │   │   ├── consumers/
    │   │   └── mappers/  # evento → mensagem pública
    │   │
    │   ├── security/  # hash de senhas
    │   │   └── bcrypt-hasher.adapter.ts
    │   │
    │   ├── database/
    │   │   ├── migrations/  # mudanças na estrutura do banco
    │   │   └── configs/  # opções de conexão
    │   │
    │   └── errors/  # nomes para as falhas do banco
    │
    ├── presentation/  # entrada e saída
    │   ├── http/  # a API
    │   │   ├── controllers/
    │   │   │   └── user.controller.ts
    │   │   │
    │   │   ├── dtos/  # o JSON que entra e o que sai
    │   │   │   ├── create-user.request.ts
    │   │   │   └── user.response.ts
    │   │   │
    │   │   ├── filters/  # erros → respostas HTTP
    │   │   ├── guards/  # quem pode entrar
    │   │   └── pipes/  # formato dos parâmetros
    │   │
    │   └── consumers/  # entrada por mensagens
    │
    └── user.module.ts  # junta todas as peças
```

> [!sim] Por onde começar a leitura?
>
> - Pelo `user.aggregate.ts`, que reúne as regras mais importantes.
> - Depois, pelo resto de `domain/`: os value objects, os eventos e o contrato do repositório.
> - Em seguida, por `create-user.handler.ts`, que mostra a sequência de uma operação completa.
> - Por último, `infrastructure/`, `presentation/` e o `user.module.ts`, que ligam tudo à tecnologia.
