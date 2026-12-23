## Visão geral da arquitetura

MVC significa Model–View–Controller. O Model representa dados, estado e comportamento da aplicação; a View apresenta informações; o Controller interpreta entradas e coordena a resposta. Na estrutura adotada, esses conceitos são combinados com organização por funcionalidade (módulos) e separação em camadas (Controller, Service, Repository, Model).

Em uma API REST sem interface HTML, o JSON é a representação entregue ao cliente: não existe uma pasta `views/` porque a apresentação visual pode estar em um frontend independente. O mapper prepara os dados e o controller entrega a representação HTTP. Um model do Mongoose é especificamente um modelo de persistência, e não todo o Model do MVC clássico.

### MVC, modularização e camadas são conceitos diferentes

| Conceito | Pergunta que resolve | Aplicação nesta estrutura |
| --- | --- | --- |
| MVC | Como separar entrada, estado e apresentação? | Controller, comportamento do Model distribuído nas camadas e representação JSON |
| Modularização | Onde agrupar funcionalidades relacionadas? | `modules/user`, `modules/product` |
| [Layered Architecture](/conceitos/arquitetura-em-camadas) | Como dividir responsabilidades técnicas? | Controller → Service → Repository → Model |
| [Dependency Injection](/conceitos/dependency-injection) | Como fornecer dependências? | `app.ts` instancia e injeta repository no service |
| Repository Pattern | Como abstrair a persistência? | `IUserRepository` + `UserRepository` |

Não existe uma árvore de diretórios universal para MVC. Services, repositories, mappers e validators são decisões complementares, não componentes obrigatórios do padrão original.

### Analogia: atendimento em um estabelecimento

| Componente | Analogia |
| --- | --- |
| Router | Recepção que direciona o atendimento |
| Validator | Conferência de preenchimento do formulário |
| Controller | Atendente que recebe e entrega a solicitação |
| Service | Responsável por aplicar as regras do estabelecimento |
| Repository | Funcionário que localiza o registro no arquivo |
| Model | Definição do formato da ficha arquivada |
| Banco de dados | Arquivo onde os registros ficam guardados |
| Mapper | Preparação da cópia que pode ser entregue ao cliente |
| Middleware | Procedimento geral aplicado aos atendimentos |

A analogia descreve responsabilidades, não threads ou processos independentes: todos os componentes podem executar no mesmo processo Node.js.

### Fluxo de execução

**Ida:** do cliente ao banco. O `user.validator.ts` é chamado pelo controller.

```fluxo
Cliente HTTP
app.ts
request-id middleware
user.routes.ts
user.controller.ts
user.validator.ts
user.service.ts
user.repository.ts
user.model.ts
MongoDB
```

**Volta:** do banco ao cliente.

```fluxo
MongoDB
Repository
Service
Mapper
Controller
JSON
```

**Falhas:** qualquer etapa pode desviar para cá.

```fluxo
async-handler
error-handler
resposta HTTP
```

| Componente | Responsabilidade | Exemplo |
| --- | --- | --- |
| Controller | Entrada e saída HTTP | Recebe `GET /users/:id` |
| Service | Regras de negócio | Usuário deve existir |
| Repository | Acesso a dados | Busca por ID |
| Model | Schema e modelo de persistência | Coleção `users` |
| Mapper | Conversão de representações | Remove campos internos |
| Validator | Validação de entrada em runtime | Verifica formato do ID |
| Routes | Associação método/path a handlers | `GET /:id` |
| Middleware | Comportamento transversal | Request ID e tratamento de erros |

## application/ — a raiz do projeto

#### application/

É o limite do projeto executável. Imagine o repositório como uma oficina: `application/` é a área de trabalho que contém as ferramentas, o produto e os mecanismos para inspecioná-lo.

- **Responsabilidade e limites:** Configuração de build, dependências, scripts de execução e testes.
- **Exemplo concreto:** Separar código-fonte e testes evita publicar testes e fixtures por engano; a configuração do build decide o que efetivamente entra no artefato.
- **O que evitar:** Colocar código de negócio diretamente na raiz ou commitar `.env` com credenciais.

**Referência técnica**

É a raiz da aplicação: agrupa código-fonte, testes e, normalmente, arquivos de build e dependências. Não deve concentrar regras de negócio em arquivos soltos. Exemplo: executar `npm run build` ou `npm test` a partir dessa raiz, caso os scripts tenham sido configurados no `package.json`. Arquivos como `package.json` e `tsconfig.json` são normalmente necessários, mas não aparecem na árvore.

#### src/

É a árvore de implementação que o TypeScript compila. Cada pasta dentro dela responde a uma pergunta diferente: como iniciar, como configurar, o que é transversal e o que pertence ao negócio.

- **Responsabilidade e limites:** Código TypeScript que será carregado em runtime; configurações e módulos usados pelo servidor.
- **Exemplo concreto:** Ao criar uma funcionalidade de pedidos, criar `modules/order/` e reutilizar apenas componentes transversais realmente necessários.
- **O que evitar:** Misturar scripts de teste, artefatos `dist/` ou credenciais com código executável.

**Referência técnica**

Contém o código executável da aplicação. Separa o bootstrap, configurações, componentes transversais, módulos de negócio e infraestrutura compartilhada. Exemplo: `src/modules/user/services/user.service.ts` contém comportamento de usuários, enquanto `src/config/database/mongo.connection.ts` inicializa a conexão.

#### src/index.ts

Pense nele como a chave de ignição: monta o ciclo de vida do processo, mas não define o funcionamento interno da aplicação.

- **Responsabilidade e limites:** Configuração validada e recursos externos; saída: servidor HTTP ouvindo em uma porta.
- **Exemplo concreto:** `await connectMongo()` impede que o servidor aceite tráfego antes de a dependência estar pronta. Se a conexão falhar, o processo falha explicitamente e o orquestrador pode reiniciá-lo.
- **O que evitar:** Executar `listen` dentro de `app.ts`, abrir conexões por request ou capturar uma falha fatal e continuar servindo tráfego.

**Referência técnica**

Ponto de entrada (entrypoint) e responsável pelo ciclo de vida do processo. Inicializa configuração, conecta dependências externas e abre o servidor somente após o banco estar disponível. Não registra rotas individualmente nem implementa regras de negócio.

```ts index.ts
import { createApp } from './app';
import { env } from './config/env/env.config';
import { connectMongo } from './config/database/mongo.connection';
import { logger } from './shared/infrastructure/logger/logger.service';

async function bootstrap() {
  await connectMongo();
  const server = createApp().listen(env.PORT);
  server.on('listening', () => logger.info({ port: env.PORT }, 'HTTP pronto'));
  server.on('error', (err) => {
    logger.fatal({ err }, 'Falha no servidor HTTP');
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Falha no bootstrap');
  process.exit(1);
});
```

Em produção, complementar com graceful shutdown: parar de aceitar requisições, aguardar as existentes, fechar conexão com MongoDB e aplicar um timeout de encerramento.

#### src/app.ts

É o ponto de montagem das peças. Diferentemente do `index.ts`, define como uma requisição será processada, sem iniciar o processo HTTP.

- **Responsabilidade e limites:** Instâncias de repositories, services, controllers e middlewares; saída: uma instância Express.
- **Exemplo concreto:** `new UserService(repository)` injeta a dependência em vez de escondê-la dentro do service. `createApp()` permite montar o mesmo pipeline em testes.
- **O que evitar:** Instanciar dependências dentro de cada controller, registrar o error handler antes das rotas ou chamar `listen` aqui.

**Referência técnica**

Composition root da aplicação HTTP: instancia Express, configura middlewares, monta as dependências e registra as rotas. Separar de `index.ts` permite que testes usem `createApp()` sem abrir uma porta manualmente.

```ts app.ts
import express from 'express';
import { requestId } from './core/middlewares/request-id.middleware';
import { errorHandler } from './core/middlewares/error-handler.middleware';
import { HttpError } from './core/errors/http.error';
import { userRoutes } from './modules/user/routes/user.routes';
import { UserRepository } from './modules/user/repositories/user.repository';
import { UserService } from './modules/user/services/user.service';
import { UserController } from './modules/user/controllers/user.controller';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestId);
  app.use(express.json({ limit: '100kb' }));

  const repository = new UserRepository();
  const service = new UserService(repository);
  const controller = new UserController(service);
  app.use('/users', userRoutes(controller));

  app.use((_req, _res, next) => next(new HttpError(404, 'Rota não encontrada')));
  app.use(errorHandler);
  return app;
}
```

## src/config/ — configuração e conexões

#### src/config/

É a central de parâmetros técnicos: o que depende do ambiente muda, e o código de negócio permanece o mesmo.

- **Responsabilidade e limites:** Configurações tipadas, factories e inicialização de recursos.
- **Exemplo concreto:** Desenvolvimento pode usar Mongo local e produção um cluster remoto, sem mudar `user.service.ts`.
- **O que evitar:** Colocar regras como limite de compras ou cálculo de desconto em configuração técnica sem modelar seu significado de negócio.

**Referência técnica**

Agrupa configuração técnica e inicialização de dependências. Exemplo: uma URL MongoDB diferente por ambiente sem alterar o código do módulo de usuários. Não contém regra de negócio.

#### src/config/env/

A fronteira entre o processo e o ambiente externo. Variáveis de ambiente são strings ou ausentes, portanto precisam ser convertidas e verificadas.

- **Responsabilidade e limites:** Entrada `process.env`; saída objeto de configuração tipado.
- **Exemplo concreto:** `PORT='3000'` precisa virar número 3000; `PORT='abc'` deve impedir a inicialização.
- **O que evitar:** Ler `process.env` em todos os módulos ou assumir que uma asserção TypeScript valida o ambiente.

**Referência técnica**

Centraliza leitura, conversão e validação de variáveis de ambiente. Exemplo: converter `PORT` de string para number e rejeitar valores inválidos antes da inicialização.

#### src/config/env/env.config.ts

Consolida o contrato de configuração do projeto em um schema executável.

- **Responsabilidade e limites:** Zod valida as variáveis; consumidores importam `env` em vez de interpretar strings repetidamente.
- **Exemplo concreto:** Se `MONGO_URI` não existir, a inicialização falha antes de aceitar requisições. Não registrar o objeto `env` inteiro.
- **O que evitar:** Defaults permissivos para credenciais, segredos no Git ou mensagens de erro contendo a URI completa.

**Referência técnica**

```ts env.config.ts
import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGO_URI: z.string().min(1).regex(/^mongodb(\+srv)?:\/\//),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

export const env = schema.parse(process.env);
```

Evita `process.env` espalhado pelo projeto, valores indefinidos e configuração inconsistente. Segredos devem ser injetados pelo ambiente ou secret manager, nunca commitados nem registrados em logs.

#### src/config/database/

É a fronteira técnica que administra o acesso ao servidor de banco de dados, não aos dados específicos de um usuário.

- **Responsabilidade e limites:** Conexão, encerramento, opções de pool e timeouts.
- **Exemplo concreto:** Um processo com vários módulos compartilha a conexão Mongoose; múltiplos processos possuem pools próprios.
- **O que evitar:** Criar uma nova conexão em cada repository ou colocar consultas de usuários na configuração.

**Referência técnica**

Configura conexões com bancos e opções técnicas como pool e timeout. Exemplo: estabelecer uma conexão Mongoose reutilizada por todos os repositories; não abrir conexão a cada requisição.

#### src/config/database/mongo.connection.ts

Inicializa e encerra a conexão. O pool permite reutilizar conexões físicas e limita concorrência por pool.

- **Responsabilidade e limites:** URI validada e opções de conexão; saída: conexão disponível para os models.
- **Exemplo concreto:** Se houver 5 processos e pool de 20, são até 100 conexões de operações para um mesmo servidor, além de conexões de monitoramento; a topologia pode alterar o total.
- **O que evitar:** Confundir pool com quantidade de requisições simultâneas ou escolher um pool enorme sem medir saturação.

**Referência técnica**

```ts mongo.connection.ts
import mongoose from 'mongoose';
import { env } from '../env/env.config';

export async function connectMongo() {
  await mongoose.connect(env.MONGO_URI, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectMongo() {
  await mongoose.disconnect();
}
```

Os valores de pool e timeout são ilustrativos e devem ser dimensionados por carga, quantidade de réplicas e limites do banco.

## src/core/ — mecanismos comuns a todos os módulos

#### src/core/

É o conjunto de mecanismos fundamentais que não pertencem exclusivamente a um módulo de negócio. Não é o domínio de negócio.

- **Responsabilidade e limites:** Tratamento de erros, utilitários e contratos transversais.
- **Exemplo concreto:** Um erro de user e outro de product podem usar a mesma infraestrutura de tratamento sem duplicar `try/catch`.
- **O que evitar:** Transformar core em depósito de código genérico ou criar dependência core → módulos concretos.

**Referência técnica**

Infraestrutura lógica transversal da aplicação: erros, middlewares, contratos genéricos e utilitários. Exemplo: o mesmo middleware trata erros de user, product e order. Core não é sinônimo de domínio DDD; aqui não deve importar módulos de negócio.

#### src/core/errors/

Define a linguagem de falhas reutilizável. Um erro semântico representa o que aconteceu; um erro HTTP representa como comunicar uma falha de transporte.

- **Responsabilidade e limites:** Classes-base que carregam código, mensagem e, quando apropriado, status.
- **Exemplo concreto:** `USER_NOT_FOUND` é um código semântico; 404 é uma representação no protocolo HTTP.
- **O que evitar:** Lançar strings soltas ou depender da mensagem textual para decidir o comportamento.

**Referência técnica**

Define erros reutilizáveis e distingue falhas esperadas de defeitos inesperados.

#### src/core/errors/application.error.ts

Representa falhas esperadas na execução da aplicação, sem acoplá-las ao Express.

- **Responsabilidade e limites:** Código estável para máquinas, mensagem para humanos e stack para diagnóstico interno.
- **Exemplo concreto:** O mesmo erro de usuário inexistente pode ser interpretado por uma API, uma CLI ou um consumidor de mensagens.
- **O que evitar:** Adicionar `res.status()` à classe de erro ou usar uma exceção genérica para toda falha de negócio.

**Referência técnica**

Erro de aplicação independente de HTTP, com código estável para identificação. Exemplo: `USER_NOT_FOUND` pode ser convertido em HTTP 404, mas também usado em um processo assíncrono.

```ts application.error.ts
export class ApplicationError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = new.target.name;
  }
}
```

#### src/core/errors/http.error.ts

Encapsula uma falha de transporte HTTP que pode ser convertida diretamente em resposta.

- **Responsabilidade e limites:** Status HTTP válido e mensagem segura.
- **Exemplo concreto:** JSON malformado e ID sintaticamente inválido são falhas da entrada HTTP; usuário inexistente é uma falha semântica.
- **O que evitar:** Usar HTTP 200 para todos os erros ou lançar `HttpError` de dentro da regra de negócio.

**Referência técnica**

Representa erros específicos do protocolo HTTP. Exemplo: uma rota não registrada retorna 404 ou um parâmetro inválido retorna 400. Não deve ser a escolha padrão para regras de negócio no service.

```ts http.error.ts
export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'HttpError';
  }
}
```

#### src/core/middlewares/

São etapas da cadeia de processamento do Express. Podem continuar a execução com `next()`, interrompê-la com uma resposta ou encaminhar uma falha.

- **Responsabilidade e limites:** Request, response e `next`; no middleware de erro, também `err`.
- **Exemplo concreto:** `requestId` → parser JSON → rotas → fallback 404 → `errorHandler`.
- **O que evitar:** Esquecer `next()`, responder duas vezes ou executar lógica de negócio indiscriminadamente em cada requisição.

**Referência técnica**

Funções executadas na pipeline HTTP antes ou depois dos handlers. Exemplo: identificar cada requisição e converter exceções em JSON padronizado. A ordem de registro importa.

#### src/core/middlewares/request-id.middleware.ts

É o identificador de correlação de uma operação HTTP, semelhante ao número de protocolo de um atendimento.

- **Responsabilidade e limites:** UUID e header `x-request-id`; `res.locals` mantém o identificador durante a requisição.
- **Exemplo concreto:** Se a API responder 500 com `requestId`, a equipe pode localizar o log associado. Request ID não substitui `traceId` em rastreamento distribuído.
- **O que evitar:** Confiar em IDs arbitrários enviados pelo cliente ou usar uma variável global que mistura requisições concorrentes.

**Referência técnica**

Gera identificador por requisição para correlacionar logs e respostas. Em integração com um gateway confiável, o ID recebido pode ser propagado após validação; neste exemplo é sempre gerado internamente.

```ts request-id.middleware.ts
import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

export const requestId: RequestHandler = (_req, res, next) => {
  const id = randomUUID();
  res.locals.requestId = id;
  res.setHeader('x-request-id', id);
  next();
};
```

#### src/core/middlewares/error-handler.middleware.ts

É a fronteira que transforma exceções em um contrato de erro HTTP consistente.

- **Responsabilidade e limites:** Erro recebido via `next(err)`; resultado com status, código quando aplicável, mensagem e `requestId`.
- **Exemplo concreto:** ID inválido → 400; usuário não encontrado → 404; defeito não previsto → 500 com mensagem genérica.
- **O que evitar:** Expor stack trace, responder depois que headers foram enviados ou tentar tratar todos os erros na mesma classe de negócio.

**Referência técnica**

Último middleware da aplicação, com quatro argumentos. Traduz falhas conhecidas em status HTTP e impede exposição de stack traces ou dados internos ao cliente.

```ts error-handler.middleware.ts
import type { ErrorRequestHandler } from 'express';
import { ApplicationError } from '../errors/application.error';
import { HttpError } from '../errors/http.error';
import { logger } from '../../shared/infrastructure/logger/logger.service';

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  const id = res.locals.requestId;
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, requestId: id });
    return;
  }
  if (err instanceof ApplicationError && err.code === 'USER_NOT_FOUND') {
    res.status(404).json({ code: err.code, message: err.message, requestId: id });
    return;
  }
  // Erros conhecidos do parser JSON do Express.
  if (err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large') {
    const status = err.type === 'entity.parse.failed' ? 400 : 413;
    res.status(status).json({ message: 'Corpo inválido ou excede o limite', requestId: id });
    return;
  }
  logger.error({ requestId: id, errorType: err?.name }, 'Falha inesperada');
  res.status(500).json({ message: 'Erro interno', requestId: id });
};
```

Em aplicações maiores, usar um registro de mapeamentos de códigos para status em vez de acumular condicionais. Não importar erros específicos de módulos no core. Registrar detalhes diagnósticos de forma sanitizada.

#### src/core/interfaces/

É uma coleção de contratos compartilhados que descrevem formas de dados e expectativas entre componentes.

- **Responsabilidade e limites:** Interfaces e tipos genéricos, sem comportamento de runtime.
- **Exemplo concreto:** Listagens de pedidos e usuários podem devolver `PaginatedResult<T>` com o mesmo envelope.
- **O que evitar:** Colocar tipos específicos de usuários aqui só porque dois arquivos do mesmo módulo os usam.

**Referência técnica**

Contratos TypeScript genéricos utilizados por múltiplos módulos. Exemplo: uma listagem de usuários e outra de produtos podem compartilhar o mesmo formato de paginação.

#### src/core/interfaces/pagination.interface.ts

Padroniza a entrada e saída de listagens, independentemente da entidade consultada.

- **Responsabilidade e limites:** `page`, `limit`, `items`, `total` e `totalPages`.
- **Exemplo concreto:** Para 101 registros, `limit=20` e `page=3`: `offset=40`, `totalPages=6`; a consulta retorna até 20 itens a partir do 41º. Use ordenação estável com desempate por ID.
- **O que evitar:** Aceitar `limit` ilimitado, ordenar sem critério estável ou usar `skip` alto em coleções grandes sem avaliar o custo.

**Referência técnica**

```ts pagination.interface.ts
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Exemplo: totalPages = Math.ceil(total / limit);
// Offset = (page - 1) * limit;
```

Interfaces desaparecem em runtime: validar `page >= 1` e `limit` dentro de um intervalo permitido no validator. Para grandes volumes, considerar paginação por cursor e índices adequados.

#### src/core/utils/

Contém funções auxiliares com escopo pequeno e propósito claro, não serviços de negócio disfarçados.

- **Responsabilidade e limites:** Funções genéricas reutilizáveis.
- **Exemplo concreto:** Um adaptador de promise pode servir todas as rotas; cálculo de desconto deve permanecer no módulo responsável.
- **O que evitar:** Criar `utils.ts` gigantesco ou depender de estado global mutável.

**Referência técnica**

Funções utilitárias genéricas, pequenas e independentes de regras específicas de negócio. Exemplo: adaptar handlers assíncronos do Express.

#### src/core/utils/async-handler.util.ts

Faz a ponte entre promises e o tratamento de erro do Express, especialmente em Express 4.

- **Responsabilidade e limites:** Handler assíncrono; saída: RequestHandler que encaminha rejeições para `next`.
- **Exemplo concreto:** Se `repository.findById` rejeitar, o erro percorre service e controller e termina no error handler.
- **O que evitar:** Esquecer de retornar ou aguardar promises dentro do handler; capturar erro e nunca chamar `next`.

**Referência técnica**

Encaminha rejeições de promises e exceções ao middleware de erros. Especialmente útil no Express 4; Express 5 já encaminha automaticamente promises rejeitadas retornadas por handlers.

```ts async-handler.util.ts
import type { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve().then(() => handler(req, res, next)).catch(next);
  };
}
```

## src/modules/ — uma pasta por funcionalidade

#### src/modules/

Organização por capacidade funcional, também chamada feature-first. Cada módulo concentra o código que muda pelo mesmo motivo de negócio.

- **Responsabilidade e limites:** Módulos com limites e dependências explícitas.
- **Exemplo concreto:** Adicionar pedidos em `modules/order/` sem espalhar arquivos pelas pastas globais controllers e services.
- **O que evitar:** Importar o model de outro módulo indiscriminadamente ou confundir modularização com deploy independente.

**Referência técnica**

Organização por funcionalidade (feature-first). Cada módulo concentra os componentes relativos ao próprio contexto funcional. Exemplo: `user/`, `product/` e `order/` podem coexistir com seus controllers, services e repositories. Evitar imports circulares e acesso direto aos detalhes internos de outro módulo.

#### src/modules/user/

É o limite de responsabilidade da funcionalidade de usuários. Não exige que cada módulo tenha todas as nove pastas: a estrutura pode evoluir conforme necessidade.

- **Responsabilidade e limites:** Contratos, entrada HTTP, regras, persistência e conversão da feature.
- **Exemplo concreto:** `GET /users/:id` atravessa routes, controller, validator, service, repository, model e mapper.
- **O que evitar:** Centralizar toda regra em `UserService` gigantesco ou criar abstrações vazias por obrigação.

**Referência técnica**

Módulo de usuários. Reúne a entrada HTTP, regras de negócio, persistência, conversão de dados, contratos, validações, erros e rotas. O exemplo a seguir implementa a consulta de um usuário pelo ID com responsabilidade separada em cada camada.

### Mapa de responsabilidades do módulo

| Papel | Pastas |
| --- | --- |
| Entrada HTTP | `routes/`, `controllers/`, `validators/` |
| Saída HTTP | `mappers/` |
| Aplicação | `services/`, `errors/` |
| Persistência | `repositories/`, `models/` |
| Contratos | `interfaces/` |

**Ordem de leitura sugerida:**

```fluxo
routes
controllers
validators
services
repositories
models
mappers
interfaces
errors
```

As fichas abaixo seguem a ordem das dependências, para facilitar a implementação.

#### src/modules/user/interfaces/

Descreve os dados e comportamentos que os componentes do módulo esperam uns dos outros.

- **Responsabilidade e limites:** Tipos internos, contratos de saída e portas de persistência locais.
- **Exemplo concreto:** `UserService` pode depender de `IUserRepository` e ser testado com uma implementação em memória.
- **O que evitar:** Expor tipos de Mongoose no contrato do service ou acreditar que interface valida entrada HTTP.

**Referência técnica**

Define os contratos específicos do módulo. Exemplo: o service depende de um contrato de leitura, não da implementação Mongoose, permitindo substituí-la por um fake em testes.

#### src/modules/user/interfaces/user.interface.ts

Separa o formato interno do registro do formato público da API e descreve o comportamento necessário do repository.

- **Responsabilidade e limites:** `UserRecord`, `UserResponse` e `IUserRepository`.
- **Exemplo concreto:** `UserRecord` contém `email`; `UserResponse` não. Um fake de repository precisa apenas implementar `findById()`.
- **O que evitar:** Usar um único tipo para banco, domínio, request e response sem avaliar vazamento de campos.

**Referência técnica**

```ts user.interface.ts
export interface UserRecord {
  id: string;
  name: string;
  email: string;
}

export interface UserResponse {
  id: string;
  name: string;
}

export interface IUserRepository {
  findById(id: string): Promise<UserRecord | null>;
}
```

`UserRecord` é uma representação interna, `UserResponse` é o contrato público e `IUserRepository` é a abstração da persistência. Interfaces não validam entradas em runtime.

#### src/modules/user/models/

Representa como os dados são armazenados, com restrições e convenções próprias da persistência.

- **Responsabilidade e limites:** Schemas, models, índices e opções do ODM.
- **Exemplo concreto:** Mongoose gera `_id` e `timestamps`, normaliza alguns campos e pode validar documentos escritos.
- **O que evitar:** Colocar resposta HTTP, permissões e toda regra de negócio dentro de hooks do ODM.

**Referência técnica**

Contém os schemas e modelos de persistência. Exemplo: definir a coleção `users`, campos, tipos, restrições e `timestamps` do MongoDB.

#### src/modules/user/models/user.model.ts

É a definição concreta do schema e do model usados para acessar a coleção.

- **Responsabilidade e limites:** Campos, tipos, opções de schema e índice único de email.
- **Exemplo concreto:** `required` exige campos conforme a operação e validação do Mongoose; `unique` depende do índice do banco e protege contra inserções concorrentes duplicadas.
- **O que evitar:** Confundir schema Mongoose com DTO, ou confiar em uma consulta prévia de unicidade como única proteção contra concorrência.

**Referência técnica**

```ts user.model.ts
import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String, required: true, trim: true,
    lowercase: true, unique: true,
  },
}, { timestamps: true });

export const UserModel = model('User', userSchema);
```

O schema representa a estrutura persistida, não o payload público. `unique` cria uma definição de índice, não um validator; assegurar a criação do índice em produção e tratar erros de duplicidade (`E11000`) ao implementar escrita.

#### src/modules/user/repositories/

É o limite entre regras da aplicação e mecanismos de armazenamento. O service pede uma operação com significado, não uma query arbitrária.

- **Responsabilidade e limites:** Métodos de consulta, criação e atualização, com filtros e projeções.
- **Exemplo concreto:** `findById` retorna registro ou `null`; uma futura implementação SQL pode manter o contrato se preservar a semântica.
- **O que evitar:** Retornar `res.json()`, expor query builders ao service ou decidir se usuário pode realizar uma compra.

**Referência técnica**

Abstrai operações de acesso a dados. Exemplo: localizar um documento por ID e convertê-lo para um contrato interno, sem expor objetos Mongoose ao service.

#### src/modules/user/repositories/user.repository.ts

Implementa `IUserRepository` por meio de Mongoose, convertendo o documento de persistência em dado interno.

- **Responsabilidade e limites:** ID validado → `UserModel` → `UserRecord` ou `null`.
- **Exemplo concreto:** `findById` usa o índice `_id`; `select` evita carregar campos desnecessários; `lean` devolve objeto sem hidratação. Erro de conexão não é `null`: deve continuar como falha.
- **O que evitar:** Buscar todos os documentos e filtrar em memória; transformar indisponibilidade do banco em usuário não encontrado.

**Referência técnica**

```ts user.repository.ts
import { UserModel } from '../models/user.model';
import type { IUserRepository, UserRecord } from '../interfaces/user.interface';

export class UserRepository implements IUserRepository {
  async findById(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findById(id)
      .select('_id name email').lean().exec();

    if (!doc) return null;

    return { id: doc._id.toString(), name: doc.name, email: doc.email };
  }
}
```

`lean()` evita hidratação de documentos para consultas somente leitura. O repository não retorna status HTTP nem decide se ausência de registro representa erro de negócio. Consultas, índices, filtros e transações de persistência pertencem aqui.

#### src/modules/user/errors/

Expressa falhas específicas do contexto de usuários, em vez de espalhar mensagens e condicionais genéricos.

- **Responsabilidade e limites:** Erros semânticos com códigos estáveis.
- **Exemplo concreto:** `UserNotFoundError` diferencia ausência de registro de falha técnica na consulta.
- **O que evitar:** Criar uma classe de erro para cada frase ou expor informações privadas no texto.

**Referência técnica**

Erros semânticos específicos do módulo, reutilizáveis em diferentes operações.

#### src/modules/user/errors/user-not-found.error.ts

Especializa `ApplicationError` com o significado de usuário inexistente.

- **Responsabilidade e limites:** Código `USER_NOT_FOUND` e mensagem segura.
- **Exemplo concreto:** O repository devolve `null`; o service decide lançar `UserNotFoundError`; o adaptador HTTP decide 404.
- **O que evitar:** Lançar esse erro por qualquer exceção MongoDB ou incorporar status HTTP na classe de negócio.

**Referência técnica**

```ts user-not-found.error.ts
import { ApplicationError } from '../../../core/errors/application.error';

export class UserNotFoundError extends ApplicationError {
  constructor() {
    super('USER_NOT_FOUND', 'Usuário não encontrado');
  }
}
```

O service lança esse erro quando a busca não encontra um usuário; o middleware traduz o código para HTTP 404.

#### src/modules/user/services/

Camada que coordena operações e concentra decisões de aplicação. Responde à pergunta: o que deve acontecer com esse usuário?

- **Responsabilidade e limites:** Operações de negócio, dependências injetadas, regras e coordenação transacional.
- **Exemplo concreto:** Consultar, cadastrar ou bloquear um usuário pode exigir decisões diferentes mesmo usando o mesmo repository.
- **O que evitar:** Misturar regras, `req/res`, SQL/Mongoose e formato de response em um único método.

**Referência técnica**

Camada de aplicação e regras de negócio. Exemplo: consultar usuário, verificar existência e decidir o resultado da operação. Em operações de escrita, poderia coordenar regras de unicidade, permissões de domínio e transações.

#### src/modules/user/services/user.service.ts

Implementa o caso de uso de consulta de usuário. O contrato recebido permite substituir a persistência por um fake sem mudar a regra.

- **Responsabilidade e limites:** ID → chamada ao repository → registro ou erro semântico.
- **Exemplo concreto:** A ausência é uma falha de negócio neste caso de uso; em uma verificação de disponibilidade, ausência poderia ser um resultado normal.
- **O que evitar:** Instanciar `UserRepository` dentro do service, capturar tudo como 404 ou retornar um objeto Response.

**Referência técnica**

```ts user.service.ts
import type { IUserRepository, UserRecord } from '../interfaces/user.interface';
import { UserNotFoundError } from '../errors/user-not-found.error';

export class UserService {
  constructor(private readonly repository: IUserRepository) {}

  async getById(id: string): Promise<UserRecord> {
    const user = await this.repository.findById(id);
    if (!user) throw new UserNotFoundError();
    return user;
  }
}
```

O service não deve conhecer `req`, `res`, códigos HTTP nem executar queries Mongoose diretamente. Recebe dependências pelo construtor para facilitar testes e desacoplamento.

#### src/modules/user/mappers/

É um tradutor entre formatos. A representação interna pode mudar sem alterar automaticamente a resposta pública.

- **Responsabilidade e limites:** Funções de conversão determinísticas e sem efeitos colaterais.
- **Exemplo concreto:** Converter `id` para string, datas para ISO quando necessário e selecionar campos explicitamente.
- **O que evitar:** Usar mapper para consultar banco, decidir permissão ou incluir campos com spread indiscriminado.

**Referência técnica**

Converte dados entre representações internas e externas. Exemplo: transformar o registro de persistência em resposta pública sem expor email. O mapper seleciona campos explicitamente, em vez de retornar o objeto inteiro.

#### src/modules/user/mappers/user.mapper.ts

Define a projeção explícita de `UserRecord` para `UserResponse`.

- **Responsabilidade e limites:** Objeto interno → objeto público.
- **Exemplo concreto:** Se o registro ganhar `email`, `passwordHash` ou flags internas, o mapper continua retornando apenas `id` e `name`.
- **O que evitar:** Retornar `{...user}` e presumir que a interface TypeScript removerá campos em runtime.

**Referência técnica**

```ts user.mapper.ts
import type { UserRecord, UserResponse } from '../interfaces/user.interface';

export function toUserResponse(user: UserRecord): UserResponse {
  return { id: user.id, name: user.name };
}
```

Mapper não consulta banco nem decide regras de negócio. Também não substitui autorização. A seleção de campos públicos evita vazamento acidental de dados sensíveis.

#### src/modules/user/validators/

É o filtro de entrada da API. Separa validade estrutural de validade de negócio.

- **Responsabilidade e limites:** Schemas e funções de parsing para params, query e body.
- **Exemplo concreto:** Um ID pode ter formato correto e não existir; a primeira verificação é estrutural, a segunda é semântica.
- **O que evitar:** Confiar em asserções de tipo, validar existência consultando o banco no schema ou confundir validação com autorização.

**Referência técnica**

Valida entradas em runtime antes que cheguem ao service. Exemplo: verificar se um parâmetro possui o formato hexadecimal de 24 caracteres de um ObjectId.

#### src/modules/user/validators/user.validator.ts

Transforma um parâmetro desconhecido em string validada ou lança uma falha de entrada.

- **Responsabilidade e limites:** `unknown` → string de 24 caracteres hexadecimais ou `HttpError` 400.
- **Exemplo concreto:** `'abc'` falha sem acessar MongoDB; `'507f1f77bcf86cd799439011'` passa no formato, mas ainda precisa ser buscado.
- **O que evitar:** Aceitar qualquer string, interpretar coerções silenciosas ou repassar mensagens internas de parsing sem política.

**Referência técnica**

```ts user.validator.ts
import { z } from 'zod';
import { HttpError } from '../../../core/errors/http.error';

const idSchema = z.string().regex(/^[a-fA-F0-9]{24}$/);

export function validateUserId(value: unknown): string {
  const result = idSchema.safeParse(value);
  if (!result.success) throw new HttpError(400, 'ID inválido');
  return result.data;
}
```

Validação sintática pertence ao validator; verificar se o usuário existe é responsabilidade do service. Validar body, query e params conforme o endpoint. A validação não substitui autenticação ou autorização.

#### src/modules/user/controllers/

É o adaptador que traduz uma solicitação do protocolo para uma operação da aplicação e traduz o resultado de volta.

- **Responsabilidade e limites:** `req/res`, validação de entrada, chamada do service e serialização.
- **Exemplo concreto:** A mesma regra pode ser chamada por HTTP ou por um job sem levar objetos Express para o service.
- **O que evitar:** Fat controllers: concentrar queries, regras, formatação e `try/catch` repetidos em cada endpoint.

**Referência técnica**

Adaptadores HTTP: recebem requisições, validam entradas, acionam serviços, convertem resultados e enviam respostas. Exemplo: `GET /users/:id` retorna 200 com o DTO público.

#### src/modules/user/controllers/user.controller.ts

Orquestra o fluxo HTTP de `GET /users/:id` sem implementar a consulta.

- **Responsabilidade e limites:** `req.params.id` → validator → service → mapper → HTTP 200.
- **Exemplo concreto:** Arrow function preserva `this`; `asyncHandler` captura a rejeição retornada por `getById`.
- **O que evitar:** Esquecer `await`, responder antes da operação terminar ou devolver o documento Mongoose diretamente.

**Referência técnica**

```ts user.controller.ts
import type { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { toUserResponse } from '../mappers/user.mapper';
import { validateUserId } from '../validators/user.validator';

export class UserController {
  constructor(private readonly service: UserService) {}

  getById = async (req: Request, res: Response) => {
    const id = validateUserId(req.params.id);
    const user = await this.service.getById(id);
    res.status(200).json(toUserResponse(user));
  };
}
```

A arrow function mantém o contexto de `this` quando o método é registrado na rota. Controller não deve acumular queries, regras de negócio ou tratamento repetitivo de exceções.

#### src/modules/user/routes/

É o mapa de entrada HTTP do módulo. Método e caminho determinam qual handler será executado.

- **Responsabilidade e limites:** Router Express, caminhos, handlers e middlewares específicos.
- **Exemplo concreto:** `app.use('/users', router) + router.get('/:id', handler)` resulta em `GET /users/:id`.
- **O que evitar:** Executar lógica de negócio no arquivo de rotas ou colocar rotas dinâmicas antes de rotas estáticas conflitantes.

**Referência técnica**

Declara endpoints, métodos HTTP, middlewares específicos e handlers. Exemplo: `GET /:id` será montado em `/users` por `app.ts`.

#### src/modules/user/routes/user.routes.ts

Associa o endpoint ao método do controller e adapta o handler assíncrono.

- **Responsabilidade e limites:** Controller montado pelo app → Router reutilizável.
- **Exemplo concreto:** Uma rota privada pode registrar autenticação e autorização antes do controller, sem alterar a regra de consulta.
- **O que evitar:** Misturar GET com operações de escrita ou expor dados de usuários sem avaliar controle de acesso.

**Referência técnica**

```ts user.routes.ts
import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { asyncHandler } from '../../../core/utils/async-handler.util';

export function userRoutes(controller: UserController) {
  const router = Router();
  router.get('/:id', asyncHandler(controller.getById));
  return router;
}
```

Autenticação, autorização e rate limiting podem ser registrados aqui conforme requisitos. O exemplo não inclui controle de acesso e não deve ser usado para expor dados reais sem essa avaliação.

## src/shared/ — infraestrutura reutilizada

#### src/shared/

Agrupa componentes técnicos reutilizados por várias funcionalidades. A fronteira com core depende da convenção do projeto: aqui core define mecanismos comuns e shared fornece infraestrutura concreta.

- **Responsabilidade e limites:** Clientes técnicos e serviços reutilizáveis.
- **Exemplo concreto:** Logger utilizado tanto no bootstrap quanto em tratamento de erros.
- **O que evitar:** Mover tudo que tem dois consumidores para shared sem avaliar coesão e dependências.

**Referência técnica**

Componentes compartilhados entre módulos, principalmente adaptações técnicas reutilizáveis. Exemplo: logging utilizado por `index.ts` e pelo middleware de erros. Não deve virar uma pasta genérica onde qualquer código sem localização clara é armazenado.

#### src/shared/infrastructure/

Implementa integrações técnicas e adapta serviços externos para uso interno.

- **Responsabilidade e limites:** Logging, clientes HTTP e outros adaptadores, caso existam.
- **Exemplo concreto:** Um cliente de cache pode ser compartilhado por módulos, mas as decisões de política de cache permanecem junto ao caso de uso.
- **O que evitar:** Adicionar dependências externas ao domínio sem necessidade ou misturar integrações com regras específicas.

**Referência técnica**

Implementações e integrações técnicas compartilhadas. Exemplo: logger, clientes HTTP, mensageria e cache quando necessários. A árvore atual contém apenas `logger/`.

#### src/shared/infrastructure/logger/

Centraliza a política de logs: formato, nível, correlação e proteção de dados.

- **Responsabilidade e limites:** Instância de logger e configuração de serialização.
- **Exemplo concreto:** Produzir registros JSON que uma plataforma de observabilidade consegue pesquisar por `requestId`.
- **O que evitar:** Usar `console.log` sem contexto ou registrar todo o request incluindo credenciais.

**Referência técnica**

Centraliza configuração e interface de logging estruturado, permitindo padronizar nível, serialização, correlação e destino dos logs.

#### src/shared/infrastructure/logger/logger.service.ts

Configura Pino como logger estruturado e oferece uma instância comum.

- **Responsabilidade e limites:** Nível de log e campos permitidos; saída de eventos estruturados.
- **Exemplo concreto:** `logger.info({requestId, operation}, mensagem)` permite filtrar por operação. Redaction depende dos caminhos reais dos dados.
- **O que evitar:** Registrar senha, token ou URI de banco; usar log como substituto de métricas e traces.

**Referência técnica**

```ts logger.service.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: ['password', 'token', 'authorization', 'req.headers.authorization'],
});
```

Uso, em qualquer arquivo que importe o logger:

```ts
logger.info({ requestId: 'exemplo', operation: 'user.getById' }, 'Consulta iniciada');
```

Em produção, validar `LOG_LEVEL` na configuração, restringir campos registrados e aplicar redaction aos formatos efetivamente utilizados. Evitar registrar bodies, tokens, cookies, credenciais e dados pessoais. Correlacionar logs com `requestId` e, quando existente, `traceId`.

## test/ — testes automatizados

#### test/

É a área de validação automatizada. A diferença entre os níveis está nos limites atravessados, não na ferramenta utilizada.

- **Responsabilidade e limites:** Suites e fixtures isoladas, organizadas por tipo de teste.
- **Exemplo concreto:** Uma pipeline pode rodar unitários rapidamente e depois testes com banco descartável.
- **O que evitar:** Usar o banco de produção, fixtures compartilhadas sem isolamento ou esperar que cobertura alta prove ausência de defeitos.

**Referência técnica**

Agrupa testes fora de `src/`. Idealmente espelha a estrutura funcional do código. O objetivo é distinguir o escopo de cada verificação, permitindo execução independente em CI. Os exemplos utilizam Vitest e Supertest; pressupõem dependências instaladas e configuração adequada do runner.

#### test/unit/

Valida uma unidade pequena e determinística, substituindo dependências externas quando necessário.

- **Responsabilidade e limites:** Entrada controlada e fake/mock; saída ou exceção esperada.
- **Exemplo concreto:** `UserService` com fake repository não precisa iniciar MongoDB nem servidor.
- **O que evitar:** Testar detalhes privados ou mockar o próprio comportamento que deveria ser verificado.

**Referência técnica**

Testes unitários: verificam uma unidade isolada, sem servidor HTTP ou banco real. Exemplo: validar que `UserService` lança `UserNotFoundError` quando o repository retorna `null`.

```ts user.service.spec.ts
import { describe, it, expect, vi } from 'vitest';
import { UserService } from '../../src/modules/user/services/user.service';
import { UserNotFoundError } from '../../src/modules/user/errors/user-not-found.error';

describe('UserService', () => {
  it('rejeita usuário inexistente', async () => {
    const repository = { findById: vi.fn().mockResolvedValue(null) };
    const service = new UserService(repository);
    await expect(service.getById('id')).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
```

Também testar caminho de sucesso, validators e mappers.

#### test/integration/

Valida se componentes concretos colaboram corretamente, inclusive o contrato com dependências externas.

- **Responsabilidade e limites:** MongoDB descartável, model e repository reais.
- **Exemplo concreto:** Inserir documento, consultar pelo repository e verificar os campos retornados.
- **O que evitar:** Mockar o banco e chamar o teste de integração; não limpar dados ou depender da ordem dos testes.

**Referência técnica**

Testes de integração: verificam interação entre componentes reais. Exemplo: repository, model e MongoDB de teste. Usar instância descartável (por exemplo, container de teste) e dados isolados; jamais usar banco de produção.

```ts user.repository.spec.ts
import { it, expect } from 'vitest';
import { UserModel } from '../../src/modules/user/models/user.model';
import { UserRepository } from '../../src/modules/user/repositories/user.repository';

// Pressupõe conexão e limpeza do banco de teste em hooks do runner.
it('busca um usuário persistido', async () => {
  const user = await UserModel.create({
    name: 'Ana', email: 'ana@example.com',
  });
  const result = await new UserRepository().findById(user.id);
  expect(result?.name).toBe('Ana');
});
```

#### test/e2e/

Valida comportamento observável da aplicação por uma fronteira externa. Neste exemplo a fronteira é a API Express.

- **Responsabilidade e limites:** Request HTTP, pipeline real e banco de teste; resposta e efeitos persistidos.
- **Exemplo concreto:** GET de usuário existente deve retornar status 200, body público e request ID.
- **O que evitar:** Verificar apenas status sem validar contrato, ignorar cenários de falha ou chamar diretamente o service em um teste dito E2E.

**Referência técnica**

Testes end-to-end: verificam o fluxo da API a partir de uma requisição HTTP até o banco e a resposta. Exemplo: Supertest exercita a aplicação Express com componentes reais e MongoDB isolado. Não cobre gateway ou deployment externos neste exemplo.

```ts user.e2e.spec.ts
import { it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { UserModel } from '../../src/modules/user/models/user.model';

// Pressupõe env de teste, conexão e limpeza em hooks do runner.
it('retorna a representação pública do usuário', async () => {
  const user = await UserModel.create({
    name: 'Ana', email: 'ana@example.com',
  });
  const res = await request(createApp()).get('/users/' + user.id);
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ id: user.id, name: 'Ana' });
  expect(res.headers['x-request-id']).toBeDefined();
});
```

Testar também ID inválido (400), usuário inexistente (404), falha inesperada (500), e 401/403 quando autenticação/autorização forem adicionadas.

## Execução de ponta a ponta

```text
GET /users/507f1f77bcf86cd799439011
```

1. Express recebe a requisição; `requestId` gera o identificador.
2. Router encontra `GET /users/:id` e executa o controller.
3. Validator verifica o ID.
4. Service solicita o usuário ao repository.
5. Repository consulta o model Mongoose, que acessa MongoDB.
6. Service confirma que o usuário existe.
7. Mapper produz a representação pública.
8. Controller responde HTTP 200.

```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "Ana"
}
```

Se não encontrar, o service lança `UserNotFoundError` e o middleware responde 404; se o formato for inválido, responde 400 sem consultar o banco.

## Guia de decisão — onde colocar cada responsabilidade?

| Situação prática | Local adequado | Motivo |
| --- | --- | --- |
| Criar `GET /users` | `user.routes.ts` | Define método e caminho |
| Extrair `page` e `limit` do request | `user.controller.ts` | Adapta transporte |
| Rejeitar `limit` negativo | `user.validator.ts` | Validação estrutural |
| Impedir uma operação para usuário bloqueado | `user.service.ts` | Regra de negócio |
| Buscar pelo email | `user.repository.ts` | Consulta de persistência |
| Garantir índice único de email | `user.model.ts` e gestão de índices | Integridade no banco |
| Omitir email na resposta pública | `user.mapper.ts` | Contrato de saída |
| Padronizar paginação | `pagination.interface.ts` | Contrato transversal |
| Representar usuário inexistente | `user-not-found.error.ts` | Falha semântica específica |
| Converter falha em 404 | `error-handler.middleware.ts` | Tradução para HTTP |
| Registrar evento de falha | `logger.service.ts` + consumidor | Observabilidade |
| Alterar a URI MongoDB | `env.config.ts` / ambiente | Configuração externa |

### Três tipos de validação

| Tipo | Exemplo | Responsável |
| --- | --- | --- |
| Estrutural | Email possui formato aceito? | Validator |
| Semântica | Usuário pode alterar este cadastro? | Service ou política de domínio |
| Integridade de armazenamento | Email é único sob concorrência? | Banco, índice e tratamento pelo repository/service |

Uma verificação prévia de duplicidade não substitui a restrição no banco: duas requisições podem passar na verificação antes de qualquer uma gravar.

### Acoplamento e inversão de dependência

| No código | Depende de |
| --- | --- |
| Controller | `UserService` |
| `UserService` | `IUserRepository` (contrato) |
| `UserRepository` | `IUserRepository` (implementa) e `UserModel` |
| `app.ts` | componentes concretos (montagem) |

Injeção de dependência é a forma de fornecer um objeto; inversão de dependência é a escolha de depender de uma abstração adequada em vez do detalhe concreto. São conceitos relacionados, mas não equivalentes. O repository depende do Mongoose por design, enquanto o service depende do contrato.

### Cenários de evolução

- **Adicionar Redis:** Manter política de cache explícita; se for um cache de consultas, uma implementação [decoradora](/conceitos/decorator) do repository pode preservar o contrato.
- **Trocar MongoDB por PostgreSQL:** Reimplementar persistência e models; revisar semântica de IDs, consistência, consultas e transações. Não é uma simples troca de driver.
- **Adicionar um consumidor de fila:** Criar outra fronteira de entrada que chama o service sem reaproveitar `req/res` ou o controller HTTP.
- **Adicionar CRUD:** Novos contratos de entrada e saída, regras de autorização, validação e tratamento de conflitos; preservar os limites de cada camada.
- **Crescimento do módulo:** Separar operações em casos de uso ou serviços menores quando responsabilidades divergirem, sem criar microsserviços prematuramente.

## Regras arquiteturais e evolução

- Dependências principais: routes → controller → service → contrato do repository; implementação do repository → model.
- `app.ts` monta as dependências concretas. O service não instancia diretamente seu repository.
- Separar validação de transporte de regras de negócio; TypeScript sozinho não valida JSON recebido.
- Evitar controllers e services gigantes, repositories com lógica de negócio e models expostos na API.
- Não transformar toda função em service, repository ou mapper sem necessidade: a separação tem custo de manutenção.
- A modularização não implica microsserviços. Os módulos podem coexistir no mesmo processo e ser extraídos apenas quando houver motivo.
- Esta estrutura não é automaticamente Clean Architecture, Hexagonal ou DDD. Possui camadas e alguns pontos de inversão de dependência, mas não impõe todas as regras dessas abordagens.
- Para produção, complementar conforme necessidade com autenticação, autorização, testes de segurança, shutdown gracioso, observabilidade, índices, limites de requisição e gestão de segredos.

> [!sim] Regra prática: onde mexer?
>
> - **No protocolo HTTP:** controller, routes ou middleware.
> - **No comportamento de negócio:** service.
> - **Na consulta:** repository.
> - **No schema:** model.
> - **No formato de saída:** mapper.
> - **Na entrada:** validator.

## Checklist de revisão arquitetural

- [ ] Cada arquivo tem responsabilidade identificável e nome compatível?
- [ ] Controller desconhece detalhes do banco?
- [ ] Service pode ser testado sem Express e sem MongoDB?
- [ ] Repository diferencia ausência de registro de falha técnica?
- [ ] Entrada é validada em runtime e autorização é aplicada onde necessário?
- [ ] Resposta pública usa uma projeção explícita de campos?
- [ ] Erros inesperados resultam em 500 sanitizado e log correlacionável?
- [ ] Configuração e segredos ficam fora das regras de negócio?
- [ ] Testes de integração e E2E usam banco isolado e cobrem falhas?
- [ ] A complexidade das abstrações corresponde à necessidade real do projeto?

> [!atencao] Escopo
>
> Este é um guia didático de MVC modular em camadas. Os códigos são exemplos coerentes de consulta; não constituem uma aplicação completa, auditada ou pronta para produção.
