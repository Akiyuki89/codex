Esta é a árvore de uma API em MVC, organizada por módulos e dividida em camadas. Clique em uma pasta ou em um arquivo para ver o que ele faz e o código dele.

## Árvore de pastas

```arvore conceitos-do-mvc
application/
├── src/
│   ├── index.ts  # chave de ignição: conecta o banco e abre a porta
│   ├── app.ts  # monta middlewares, dependências e rotas
│   │
│   ├── config/  # parâmetros que mudam com o ambiente
│   │   ├── env/
│   │   │   └── env.config.ts  # valida as variáveis de ambiente
│   │   └── database/
│   │       └── mongo.connection.ts  # abre e encerra a conexão
│   │
│   ├── core/  # mecanismos comuns a todos os módulos
│   │   ├── errors/
│   │   │   ├── application.error.ts  # falha esperada, sem HTTP
│   │   │   └── http.error.ts  # falha do protocolo HTTP
│   │   ├── middlewares/
│   │   │   ├── error-handler.middleware.ts  # transforma falhas em respostas
│   │   │   └── request-id.middleware.ts  # identifica cada requisição
│   │   ├── interfaces/
│   │   │   └── pagination.interface.ts  # formato das listagens
│   │   └── utils/
│   │       └── async-handler.util.ts  # leva erros assíncronos ao tratamento
│   │
│   ├── modules/  # uma pasta por funcionalidade
│   │   └── user/  # tudo o que é de usuários
│   │       ├── controllers/  # entrada e saída HTTP
│   │       │   └── user.controller.ts
│   │       ├── services/  # regras de negócio
│   │       │   └── user.service.ts
│   │       ├── repositories/  # acesso a dados
│   │       │   └── user.repository.ts
│   │       ├── models/  # formato gravado no banco
│   │       │   └── user.model.ts
│   │       ├── mappers/  # o que sai para o cliente
│   │       │   └── user.mapper.ts
│   │       ├── interfaces/
│   │       │   └── user.interface.ts
│   │       ├── validators/  # conferência da entrada
│   │       │   └── user.validator.ts
│   │       ├── errors/
│   │       │   └── user-not-found.error.ts
│   │       └── routes/  # método e caminho de cada endpoint
│   │           └── user.routes.ts
│   │
│   └── shared/  # infraestrutura reutilizada
│       └── infrastructure/
│           └── logger/  # logs estruturados
│               └── logger.service.ts
│
└── test/  # testes automatizados
    ├── unit/  # uma peça isolada
    ├── integration/  # repository com banco de verdade
    └── e2e/  # da requisição à resposta
```

> [!sim] Por onde começar a leitura?
>
> - Pelo `index.ts` e pelo `app.ts`, que mostram como tudo se junta.
> - Depois, por `modules/user/`, seguindo uma requisição: rota, controller, service, repository e model.
> - Por último, `config/`, `core/` e `shared/`, que dão apoio a todos os módulos.
