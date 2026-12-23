## O caminho da requisição

Escolha o que acontece com a requisição e avance etapa por etapa.

```demonstracao
ciclo-da-requisicao
```

## Entrada

### 1. Client

Envia uma **requisição HTTP** (GET, POST, PUT etc.). Pode ser:

- front-end (React, Vue, mobile);
- Postman ou Insomnia;
- outro back-end.

### 2. Servidor HTTP

O Nest roda **em cima** do Express (padrão) ou do Fastify (opcional). Aqui acontecem:

- a primeira entrada na aplicação;
- a leitura da URL e dos headers;
- o parse do body.

---

### 3. Middlewares

Executam **antes de guards, interceptors e pipes**. Usados para:

- logs;
- CORS;
- autenticação básica;
- manipular a request e a response.

Se um middleware bloquear, a request **morre aqui**.

### 4. Guards

Rodam **antes do controller**. Responsáveis por:

- autenticação;
- autorização (roles, permissions);
- verificações de multi-tenant.

Se o guard retornar `false`, a resposta é **403**, game over. Para responder **401**, lance uma `UnauthorizedException`.

## Antes do controller

### 5. Interceptors (pré-controller)

Rodam antes do método do controller e “embrulham” a execução. Servem para:

- transformar a request;
- medir o tempo;
- cache;
- logs avançados.

### 6. Pipes

Aqui acontecem:

- **validação** (`class-validator`);
- **transformação** (`string` para `number`, DTOs);
- sanitização.

Se falhar, **400 Bad Request** instantâneo.

## Execução

### 7. Controller

Finalmente, o método da rota (`@Get()`, `@Post()` etc.) é executado. O Controller **não pensa**. Ele só:

- recebe os dados;
- chama o service;
- retorna a resposta.

### 8. Service (providers)

Onde a lógica vive, tudo via **Dependency Injection**:

- regras de negócio;
- integrações;
- banco de dados;
- APIs externas.

## Saída

### 9. Interceptors (pós-controller)

Depois que o controller responde:

- transformar a response;
- padronizar a saída;
- cache;
- logs finais.

### 10. Exception Filters

Só entram em cena se algo der ruim em qualquer etapa:

- capturam exceptions, como `HttpException` e erros de validação;
- convertem para uma resposta HTTP;
- padronizam o erro.

---

Por fim, a **11ª etapa**: o Nest devolve ao Client o status code, o body e os headers. O Client recebe, e vida que segue.

## Resumo mental rápido

```fluxo
Client
Servidor HTTP
Middleware
Guard
Interceptor
Pipe
Controller
Service
Interceptor
Response
```

> [!analogia] Um tour guiado
>
> A request faz um **tour guiado** pelo Nest. Se passar por todo mundo, chega viva à response. Se vacilar… cai no filtro.
