## Fundamentos de Ports & Adapters

A arquitetura hexagonal, proposta por Alistair Cockburn, separa a aplicação das tecnologias que a cercam. A aplicação oferece operações por contratos de entrada e solicita capacidades externas por contratos de saída. HTTP, CLI, filas, banco de dados e serviços externos são mecanismos substituíveis, não o centro da aplicação.

O hexágono é uma metáfora visual: não existem necessariamente seis lados, seis portas, seis camadas ou seis serviços. O objetivo é estabelecer a fronteira entre o interior (regras e operações) e o exterior (tecnologias e integrações).

Nesta estrutura, Domain e Application compõem o núcleo. A divisão em entities, value objects e domain events utiliza conceitos de DDD; não são requisitos obrigatórios de toda arquitetura hexagonal.

### Analogia: tomadas e adaptadores

Uma tomada define um contrato de conexão; um adaptador permite conectar um equipamento concreto sem mudar a instalação elétrica. Da mesma forma, a aplicação declara que precisa salvar um usuário, mas não precisa saber se o armazenamento utiliza MongoDB, PostgreSQL ou memória. A implementação concreta atende ao contrato.

| Elemento | Pergunta | Exemplo |
| --- | --- | --- |
| Domain | O que é válido no negócio? | Email válido e nome obrigatório |
| Input Port | O que a aplicação oferece? | Criar usuário |
| Use Case | Como coordenar a operação? | Validar, gerar hash, persistir e publicar |
| Output Port | O que a aplicação precisa de fora? | Persistência, hashing e publicação |
| Driving Adapter (in) | Quem aciona a aplicação? | Controller HTTP ou CLI |
| Driven Adapter (out) | Quem implementa a capacidade externa? | Repository Mongoose ou bcrypt |
| Infrastructure | Como inicializar recursos técnicos? | Conexões, env e logs |
| Bootstrap | Como montar todas as dependências? | Injeção de implementações |

### Fluxo de execução e direção das dependências

**Execução:** de quem aciona até a tecnologia. No caminho, o use case também aciona o Domain.

```fluxo
Controller HTTP, CLI ou Consumer
Input Port
Use Case
Output Port
Mongoose, bcrypt ou RabbitMQ
```

- **Fluxo de execução:** pode ir do núcleo ao exterior.
- **Dependência de código:** os adaptadores dependem dos contratos do núcleo. O núcleo não importa adaptadores, Express, Mongoose ou RabbitMQ.

A chamada em runtime segue a implementação injetada, porém o código do use case importa apenas a interface. Isso é [Dependency Inversion](/conceitos/solid). [Injeção de dependência](/conceitos/dependency-injection) é o mecanismo que fornece a implementação ao construtor. São conceitos diferentes.

### Regras de dependência por diretório

| Origem | Pode depender de | Não deve depender de |
| --- | --- | --- |
| domain | Próprio domínio e tipos básicos | Application, adapters, infraestrutura |
| application | Domain e próprios contratos | Express, Mongoose, RabbitMQ e adapters |
| adapters/in | Input ports, DTOs e tecnologia de entrada | Implementações de persistência |
| adapters/out | Output ports, domain e SDKs externos | Controllers ou detalhes HTTP de entrada |
| infrastructure | Bibliotecas e configuração técnica | Regras de negócio |
| bootstrap | Componentes concretos e contratos | Não deve implementar regras de negócio |

O núcleo pode usar bibliotecas puras com critério; a regra não significa proibir toda dependência externa, mas evitar dependência de detalhes que governam I/O e frameworks.

---

> [!atencao] Decisões e lacunas da árvore
>
> - **Contrato de repository:** fica no domínio, e um output port o referencia por alias, sem duplicar assinaturas.
> - **Exclusão:** o `delete-user.use-case.ts` pode ser usado por um contrato estrutural definido no composition root. Em uma evolução, recomenda-se adicionar `delete-user.port.ts`.
> - **Notificação:** o `notification-http.adapter.ts` não possui porta correspondente. Uma `NotificationPort` seria necessária caso um use case dependa dessa capacidade.

Também é necessário diferenciar Domain Event de Integration Event: o primeiro comunica um fato do negócio; o segundo é um contrato de comunicação externa versionado. Publicar no RabbitMQ não torna a gravação MongoDB e o envio atômicos. Os exemplos mostram o fluxo básico e sinalizam onde aplicar Outbox para confiabilidade.

## src/ — raiz e ponto de entrada

O processo Node.js precisa de um ponto de entrada, porém o domínio não deve conhecer como o processo é iniciado.

#### src/

Contém o código-fonte executável dividido entre núcleo e exterior. A posição de um arquivo comunica sua responsabilidade arquitetural, mas não impede imports incorretos automaticamente.

- **Responsabilidade e limites:** Agrupar domain, application, adapters, infrastructure e bootstrap; aplicar regras de import com lint ou testes arquiteturais.
- **Exemplo concreto:** Ao trocar Express por outro servidor, a alteração fica no adapter HTTP e no bootstrap, não na entidade.
- **O que evitar:** Criar dependências circulares ou tratar a árvore de pastas como garantia de isolamento.

#### src/main.ts

É a chave de ignição. Delega a inicialização para o bootstrap e registra falhas fatais.

- **Responsabilidade e limites:** Iniciar a aplicação, lidar com falhas de startup e encerramento do processo; não montar regras de negócio.
- **Exemplo concreto:** Conectar MongoDB e RabbitMQ antes de aceitar tráfego. Se a inicialização falhar, encerrar o processo de forma controlada.
- **O que evitar:** Instanciar entidades, implementar endpoints ou fazer consultas diretamente aqui.

```ts main.ts
import { bootstrap } from './bootstrap/application.bootstrap';

bootstrap().catch((error) => {
  // Em produção, registrar diagnóstico sanitizado.
  console.error('Falha na inicialização', error.name);
  process.exitCode = 1;
});
```

## Domain — o núcleo do negócio

O domínio descreve o que é um usuário válido e quais fatos e invariantes existem, sem conhecer HTTP, ORM, broker ou banco. Pode ser testado exclusivamente em memória.

#### src/domain/

É o centro semântico. Representa a linguagem do problema, não a tecnologia usada para resolvê-lo.

- **Responsabilidade e limites:** Entidades, value objects, políticas, eventos, erros e contratos de persistência quando pertencem ao domínio.
- **Exemplo concreto:** Uma regra que proíbe nome vazio continua verdadeira se o usuário for criado por CLI em vez de HTTP.
- **O que evitar:** Colocar decorators do ORM, `req/res`, SDK de fila ou lógica de conexão no domínio.

#### src/domain/entities/

Entidades são objetos identificados por identidade estável ao longo do ciclo de vida. Atributos podem mudar sem que a identidade deixe de existir.

- **Responsabilidade e limites:** Proteger invariantes e concentrar comportamento da própria entidade.
- **Exemplo concreto:** Dois usuários com o mesmo nome continuam diferentes se os IDs forem diferentes.
- **O que evitar:** Confundir entidade com documento MongoDB ou permitir mutações arbitrárias que violem invariantes.

#### src/domain/entities/user.entity.ts

Representa o usuário como objeto de negócio, não como schema de banco. O construtor privado controla as formas de criação e reidratação.

- **Responsabilidade e limites:** Identidade, estado e invariantes; criação de eventos quando ocorre um fato de negócio. Recebe hash pronto, não usa bcrypt.
- **Exemplo concreto:** `User.create` gera um usuário novo; `User.restore` reidrata um registro existente sem emitir um novo evento.
- **O que evitar:** Gerar evento durante leitura, armazenar senha em texto puro ou expor setters sem validação.

```ts user.entity.ts
// Email, InvalidUserError e UserCreatedEvent vêm do domínio.
export class User {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly email: Email,
    private readonly hash: string,
  ) {
    if (!name.trim() || !id || !hash) {
      throw new InvalidUserError('Usuário inválido');
    }
  }

  static create(id: string, name: string, email: Email, hash: string) {
    const user = new User(id, name.trim(), email, hash);
    return { user, event: new UserCreatedEvent(id) };
  }

  static restore(id: string, name: string, email: Email, hash: string) {
    return new User(id, name, email, hash);
  }

  get passwordHash() { return this.hash; }
}
```

#### src/domain/value-objects/

Value Objects são definidos pelo valor, não por uma identidade própria. Normalmente são imutáveis e validam seu estado na construção.

- **Responsabilidade e limites:** Representar conceitos como Email, Money ou Address, centralizando invariantes e igualdade por valor.
- **Exemplo concreto:** Dois objetos Email com a mesma representação normalizada são equivalentes, segundo a política adotada.
- **O que evitar:** Criar value object que depende de banco, deixar seu valor mutável ou pressupor que toda string merece uma classe.

#### src/domain/value-objects/email.value-object.ts

Encapsula a política de representação de e-mail e evita repetir validação em todos os pontos de entrada.

- **Responsabilidade e limites:** Normalização, validade estrutural conforme política do negócio e comparação.
- **Exemplo concreto:** `Ana@EXAMPLE.COM` e `Ana@example.com` são equivalentes pela normalização de domínio deste exemplo.
- **O que evitar:** Confundir formato válido com existência ou posse da caixa de e-mail. A regex é ilustrativa, não valida todos os endereços RFC.

```ts email.value-object.ts
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string) {
    const trimmed = raw.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new InvalidUserError('Email inválido');
    }
    const at = trimmed.lastIndexOf('@');
    return new Email(trimmed.slice(0, at) + '@' +
      trimmed.slice(at + 1).toLowerCase());
  }

  equals(other: Email) { return this.value === other.value; }
}
```

#### src/domain/services/

Domain Service concentra uma regra de negócio que não pertence naturalmente a uma única entidade ou value object.

- **Responsabilidade e limites:** Políticas de negócio, sem orquestração de protocolos ou infraestrutura. Pode operar sobre entidades recebidas.
- **Exemplo concreto:** Uma regra de elegibilidade que compara dados de dois usuários pertence a uma política do domínio.
- **O que evitar:** Criar um Domain Service para cada método de entidade ou confundi-lo com Application Service.

#### src/domain/services/user-domain.service.ts

Neste exemplo, representa uma política de unicidade baseada em um fato fornecido pela aplicação. A decisão é pura e pode ser testada sem banco.

- **Responsabilidade e limites:** Interpretar fatos de domínio e aplicar a política de cadastro.
- **Exemplo concreto:** O use case consulta a existência do email; a política rejeita o cadastro se já estiver em uso. O índice único continua necessário sob concorrência.
- **O que evitar:** Executar query Mongoose ou colocar hashing e publicação de mensagens nessa classe. Se a política for trivial, a classe pode ser dispensada.

```ts user-domain.service.ts
export class UserDomainService {
  assertEmailAvailable(alreadyExists: boolean): void {
    if (alreadyExists) {
      throw new InvalidUserError('Email já cadastrado', 'EMAIL_TAKEN');
    }
  }
}
```

#### src/domain/events/

Domain Events descrevem fatos que já ocorreram no negócio. Devem carregar informações suficientes para identificar o fato, sem misturar transporte.

- **Responsabilidade e limites:** Nome semântico, identidade do evento, entidade afetada e instante.
- **Exemplo concreto:** `UserCreated` significa que o usuário foi criado no domínio; seu envio externo só deve ocorrer após persistência confirmada.
- **O que evitar:** Colocar canal RabbitMQ, exchange ou payload com senha no evento de domínio.

#### src/domain/events/user-created.event.ts

Representa o fato da criação de um usuário. O adapter de saída converte-o em envelope externo versionado.

- **Responsabilidade e limites:** Evento imutável e dados mínimos. O ID facilita correlação e deduplicação.
- **Exemplo concreto:** Um sistema de notificações pode reagir à criação sem acoplar a entidade ao serviço de e-mail.
- **O que evitar:** Publicar no construtor ou gerar eventos novos ao reidratar a entidade.

```ts user-created.event.ts
import { randomUUID } from 'node:crypto';

export class UserCreatedEvent {
  readonly type = 'UserCreated';
  readonly eventId = randomUUID();
  readonly occurredAt = new Date().toISOString();

  constructor(readonly userId: string) {}
}
// Alternativa: fornecer ID e relógio por parâmetros para domínio
// determinístico e independência total de APIs Node.js.
```

#### src/domain/errors/

Erros de domínio comunicam violação de invariantes ou políticas, em linguagem de negócio.

- **Responsabilidade e limites:** Classes semânticas, códigos estáveis e mensagens seguras.
- **Exemplo concreto:** Email inválido não é erro de driver ou indisponibilidade MongoDB.
- **O que evitar:** Usar `HttpException`, Response ou códigos HTTP dentro do domínio.

#### src/domain/errors/invalid-user.error.ts

Expressa falha de validade do usuário ou política de cadastro. O transporte decide como traduzir o código.

- **Responsabilidade e limites:** Código e mensagem independentes de HTTP.
- **Exemplo concreto:** `INVALID_USER` pode virar 422 e `EMAIL_TAKEN` pode virar 409 em um adapter HTTP.
- **O que evitar:** Tratar todos os erros técnicos como `InvalidUserError` ou depender de comparação de mensagens textuais.

```ts invalid-user.error.ts
export class InvalidUserError extends Error {
  constructor(message: string,
    readonly code: 'INVALID_USER' | 'EMAIL_TAKEN' = 'INVALID_USER') {
    super(message);
    this.name = 'InvalidUserError';
  }
}
```

#### src/domain/repositories/

Define contratos de coleção de entidades de domínio. A implementação vive fora do núcleo.

- **Responsabilidade e limites:** Descrever operações necessárias ao negócio sem expor queries, documentos ou cursores de um ORM.
- **Exemplo concreto:** Uma implementação em memória e outra Mongoose podem respeitar os mesmos métodos.
- **O que evitar:** Manter dois contratos equivalentes que evoluem separadamente sem necessidade.

#### src/domain/repositories/user.repository.interface.ts

É o contrato de armazenamento do usuário adotado na árvore. Neste guia, o output port de persistência reutiliza este contrato.

- **Responsabilidade e limites:** Salvar, buscar por identidade, consultar existência e excluir; ausência representada por `null` ou `boolean` conforme a operação.
- **Exemplo concreto:** O contrato descreve semântica, não a sintaxe de uma consulta MongoDB.
- **O que evitar:** Retornar Document, `ObjectId` ou Query do Mongoose; confundir save de novo registro com upsert silencioso.

```ts user.repository.interface.ts
export interface UserRepository {
  insert(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  existsByEmail(email: Email): Promise<boolean>;
  deleteById(id: string): Promise<boolean>;
}
```

## Application — portas, casos de uso e DTOs

A camada de aplicação coordena o negócio. Ela invoca entidades e políticas, utiliza contratos para I/O e devolve resultados independentes de transporte. Diferentemente do Domain, sabe qual operação executar, mas não como uma tecnologia externa funciona.

#### src/application/

É a camada que transforma a intenção de um ator em uma operação coordenada.

- **Responsabilidade e limites:** Use cases, contratos de entrada e saída, DTOs e serviços de aplicação.
- **Exemplo concreto:** Criar usuário envolve validar domínio, consultar persistência, gerar hash e salvar.
- **O que evitar:** Colocar Express, Mongoose, RabbitMQ ou bcrypt diretamente em use cases.

#### src/application/ports/

Portas são fronteiras contratuais, não portas TCP. Definem a conversa entre aplicação e exterior.

- **Responsabilidade e limites:** Contratos TypeScript e semântica de operações; direção in/out indica quem inicia a interação.
- **Exemplo concreto:** Uma API HTTP e uma CLI chamam `CreateUserPort`; o use case chama `PasswordHasherPort`.
- **O que evitar:** Definir portas copiando APIs de SDKs ou criar uma interface para cada função interna sem necessidade.

#### src/application/ports/in/

Input ports (driving ports) expõem capacidades da aplicação para atores externos.

- **Responsabilidade e limites:** Assinaturas de operações, entrada e retorno sem objetos de framework.
- **Exemplo concreto:** HTTP e CLI chamam `execute` com o mesmo `CreateUserCommand`.
- **O que evitar:** Aceitar Request, Response, headers ou tipos Express na porta.

#### src/application/ports/in/create-user.port.ts

Contrato público da operação de criação. O adapter conhece a capacidade, não a classe concreta.

- **Responsabilidade e limites:** Receber comando e devolver DTO de aplicação.
- **Exemplo concreto:** Controller pode receber `CreateUserPort` no construtor e operar com implementação real ou fake.
- **O que evitar:** Misturar status HTTP e lógica de parsing no retorno.

```ts create-user.port.ts
export interface CreateUserPort {
  execute(command: CreateUserCommand): Promise<UserResponse>;
}
```

#### src/application/ports/in/get-user.port.ts

Contrato para leitura de usuário por identidade.

- **Responsabilidade e limites:** ID da aplicação e resposta pública ou `null`.
- **Exemplo concreto:** HTTP converte `null` em 404; CLI pode imprimir mensagem e retornar código de saída.
- **O que evitar:** Retornar status 404 na porta ou documento do banco.

```ts get-user.port.ts
export interface GetUserPort {
  execute(id: string): Promise<UserResponse | null>;
}
```

#### src/application/ports/out/

Output ports (driven ports) definem capacidades que o núcleo necessita do exterior.

- **Responsabilidade e limites:** Persistência, criptografia, eventos e demais I/O por contratos.
- **Exemplo concreto:** O use case solicita hashing sem saber algoritmo, configuração ou biblioteca.
- **O que evitar:** Fazer o núcleo instanciar implementações ou expor objetos de conexão.

#### src/application/ports/out/user-persistence.port.ts

Porta de persistência usada pelos use cases. Como a árvore também contém um repository no domínio, este exemplo reutiliza o contrato existente em vez de duplicar métodos.

- **Responsabilidade e limites:** Abstrair armazenamento de usuários. Uma única implementação Mongoose atende ambos os nomes.
- **Exemplo concreto:** Trocar a implementação por fake em teste de aplicação.
- **O que evitar:** Manter contratos duplicados sem diferença semântica. Se não houver capacidades adicionais, é possível usar apenas um contrato em uma futura simplificação.

```ts user-persistence.port.ts
export type UserPersistencePort = UserRepository;
// Alternativamente, estender UserRepository apenas se a aplicação
// exigir capacidades adicionais próprias deste contrato.
```

#### src/application/ports/out/password-hasher.port.ts

Abstrai hashing de senha. Hash é unidirecional, diferente de criptografia reversível.

- **Responsabilidade e limites:** Gerar hash e verificar senha contra hash armazenado.
- **Exemplo concreto:** Use case chama hash; adapter bcrypt controla parâmetros do algoritmo.
- **O que evitar:** Definir a porta em termos de salts bcrypt ou guardar senha bruta.

```ts password-hasher.port.ts
export interface PasswordHasherPort {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
}
```

#### src/application/ports/out/event-publisher.port.ts

Expõe a capacidade de entregar um evento para integração. O núcleo não sabe qual broker está sendo usado.

- **Responsabilidade e limites:** Receber fato de domínio e devolver conclusão ou falha conforme contrato.
- **Exemplo concreto:** Adapter pode converter `UserCreatedEvent` em `user.created.v1` para RabbitMQ.
- **O que evitar:** Considerar uma promise resolvida como garantia de consumo downstream; é preciso definir semântica de confirmação.

```ts event-publisher.port.ts
export interface EventPublisherPort {
  publish(event: UserCreatedEvent): Promise<void>;
}
```

#### src/application/use-cases/

Use cases descrevem operações específicas que um ator pode solicitar. Cada caso de uso deve ter propósito e limites claros.

- **Responsabilidade e limites:** Orquestrar domínio e dependências por ports; determinar a sequência de operações e transações quando necessárias.
- **Exemplo concreto:** `CreateUserUseCase` e `GetUserUseCase` têm responsabilidades diferentes mesmo compartilhando persistência.
- **O que evitar:** Construir um `UserUseCase` gigante ou duplicar invariantes já protegidas pela entidade.

#### src/application/use-cases/create-user.use-case.ts

Orquestra criação de usuário, desde a entrada tipada até o retorno público.

- **Responsabilidade e limites:** Validar domínio, aplicar política de cadastro, gerar identidade, hash, persistir e publicar evento. O ID é gerado na aplicação neste exemplo.
- **Exemplo concreto:** Se o email já existe, não cria novo usuário; caso exista corrida entre requisições, índice único no banco impede duplicação.
- **O que evitar:** Persistir senha bruta, publicar antes de gravar, ou assumir atomicidade entre MongoDB e RabbitMQ.

```ts create-user.use-case.ts
import { randomUUID } from 'node:crypto';

export class CreateUserUseCase implements CreateUserPort {
  constructor(
    private readonly users: UserPersistencePort,
    private readonly hasher: PasswordHasherPort,
    private readonly events: EventPublisherPort,
    private readonly policy: UserDomainService,
  ) {}

  async execute(cmd: CreateUserCommand): Promise<UserResponse> {
    const email = Email.create(cmd.email);
    if (!cmd.name.trim() || cmd.password.length < 12) {
      throw new InvalidUserError('Nome ou senha inválidos');
    }
    this.policy.assertEmailAvailable(await this.users.existsByEmail(email));
    const hash = await this.hasher.hash(cmd.password);
    const { user, event } = User.create(randomUUID(), cmd.name, email, hash);

    await this.users.insert(user);
    await this.events.publish(event); // fluxo didático, não atômico

    return { id: user.id, name: user.name };
  }
}
```

#### src/application/use-cases/get-user.use-case.ts

Coordena a consulta de um usuário e prepara resultado independente de HTTP.

- **Responsabilidade e limites:** Consultar pelo contrato e projetar somente os campos públicos.
- **Exemplo concreto:** Se não existe, retorna `null`; controller escolhe como representar essa ausência.
- **O que evitar:** Devolver hash da senha, acoplar à resposta HTTP ou buscar via ORM diretamente.

```ts get-user.use-case.ts
export class GetUserUseCase implements GetUserPort {
  constructor(private readonly users: UserPersistencePort) {}

  async execute(id: string): Promise<UserResponse | null> {
    const user = await this.users.findById(id);
    return user ? { id: user.id, name: user.name } : null;
  }
}
```

#### src/application/use-cases/delete-user.use-case.ts

Coordena a exclusão. A árvore não declara um input port próprio para esta operação; aqui a assinatura `execute` serve de contrato estrutural até uma eventual evolução.

- **Responsabilidade e limites:** Executar exclusão conforme política de negócio e comunicar o resultado ao chamador.
- **Exemplo concreto:** `deleteById` retorna `true` se um registro foi excluído. Uma API poderia traduzir para 204 ou 404.
- **O que evitar:** Excluir sem autorização, ignorar obrigações de retenção ou usar exclusão física como regra universal.

```ts delete-user.use-case.ts
export class DeleteUserUseCase {
  constructor(private readonly users: UserPersistencePort) {}

  async execute(id: string): Promise<boolean> {
    return this.users.deleteById(id);
  }
}
// Exemplo mínimo; produção exige autorização e política de retenção.
```

#### src/application/dto/

Data Transfer Objects definem as representações que atravessam a fronteira da aplicação, sem detalhes de transporte.

- **Responsabilidade e limites:** Comandos de entrada e projeções de saída; não armazenar comportamento de domínio nos DTOs.
- **Exemplo concreto:** O mesmo comando pode ser construído a partir de JSON, argumentos CLI ou outro adapter.
- **O que evitar:** Reutilizar automaticamente schema Mongoose como contrato público.

#### src/application/dto/create-user.command.ts

Representa a intenção de criar usuário, após parsing do transporte.

- **Responsabilidade e limites:** Dados necessários ao caso de uso, sem `req/res`.
- **Exemplo concreto:** HTTP mapper e CLI constroem o mesmo formato.
- **O que evitar:** Confundir TypeScript com validação em runtime ou registrar o comando completo com senha.

```ts create-user.command.ts
export interface CreateUserCommand {
  name: string;
  email: string;
  password: string;
}
```

#### src/application/dto/user.response.ts

É a saída independente de HTTP do caso de uso. Define o que a aplicação devolve, não como o protocolo serializa.

- **Responsabilidade e limites:** Projeção pública segura e estável.
- **Exemplo concreto:** `GetUserUseCase` retorna `id` e `name`; `email` e hash não fazem parte da resposta.
- **O que evitar:** Usar objeto User inteiro como resposta ou incluir status HTTP.

```ts user.response.ts
export interface UserResponse {
  id: string;
  name: string;
}
```

#### src/application/services/

Serviços de aplicação podem agrupar operações, compartilhar orquestração ou expor uma fachada. Não são Domain Services.

- **Responsabilidade e limites:** Coordenação de casos de uso sem replicar regras de negócio.
- **Exemplo concreto:** Uma fachada oferece `create` e `get` a um adapter que precisa das duas capacidades.
- **O que evitar:** Adicionar uma classe intermediária que apenas delega sem benefício; neste guia é uma fachada opcional.

#### src/application/services/user-application.service.ts

Fachada que agrupa as duas portas de entrada utilizando use cases injetados, com métodos `create` e `get`; não implementa diretamente as interfaces `execute`. É útil quando há uma interface de aplicação coesa, mas pode ser omitida.

- **Responsabilidade e limites:** Compor operações e oferecer métodos explícitos; não substituir invariantes.
- **Exemplo concreto:** Controller pode receber os ports diretamente, enquanto a CLI usa uma fachada se necessário.
- **O que evitar:** Duplicar o fluxo de criação ou transformar a fachada em service monolítico.

```ts user-application.service.ts
export class UserApplicationService {
  constructor(
    private readonly creator: CreateUserPort,
    private readonly reader: GetUserPort,
  ) {}

  create(command: CreateUserCommand) {
    return this.creator.execute(command);
  }

  get(id: string) { return this.reader.execute(id); }
}
```

## Adapters — a fronteira externa

Adaptadores traduzem protocolos, formatos e tecnologias para os contratos do núcleo. A aplicação não precisa conhecer as classes concretas. A direção in/out representa quem inicia a interação, e não se os bytes estão entrando ou saindo do processo.

#### src/adapters/

Contém implementações que conectam o núcleo ao mundo externo. É a região onde dependências de frameworks e SDKs são esperadas.

- **Responsabilidade e limites:** Adaptar entradas e implementar capacidades externas respeitando ports.
- **Exemplo concreto:** Trocar RabbitMQ por SQS exige reimplementar publicação e consumo, além de revisar semântica de entrega, sem introduzir SDK na entidade.
- **O que evitar:** Importar adapters dentro de `domain/application`; não confundir adaptadores com classes que apenas repassam chamadas sem tradução.

## Adapters de entrada — quem aciona a aplicação

#### src/adapters/in/

Driving adapters iniciam uma operação da aplicação em resposta a um ator externo.

- **Responsabilidade e limites:** Receber, autenticar e validar entradas conforme transporte, transformar DTO e chamar input port.
- **Exemplo concreto:** HTTP, consumidor de mensagem e CLI acionam capacidades de aplicação sem depender uns dos outros.
- **O que evitar:** Chamar Mongoose diretamente ou reutilizar o controller HTTP dentro do consumidor.

#### src/adapters/in/http/

Adapta o protocolo HTTP. Aqui vivem detalhes como Express, método, URL, body, headers, status e JSON.

- **Responsabilidade e limites:** Parsing, autenticação e autorização de entrada, mapeamento HTTP e resposta; regras de autorização de negócio permanecem no núcleo.
- **Exemplo concreto:** `POST /users` recebe JSON, monta `CreateUserCommand`, chama a porta e devolve 201.
- **O que evitar:** Propagar `Request/Response` até application ou retornar entidade e hash em JSON.

#### src/adapters/in/http/controllers/

Controllers coordenam uma interação HTTP curta. Não decidem como uma regra de negócio é executada.

- **Responsabilidade e limites:** Extrair entradas, chamar validators/mappers e input ports, escrever status e resposta.
- **Exemplo concreto:** O mesmo caso de uso pode ser acessado por CLI sem depender desse controller.
- **O que evitar:** Instanciar use cases internamente, fazer queries ou capturar todo erro como 400.

#### src/adapters/in/http/controllers/user.controller.ts

Controlador dos endpoints de criação e leitura; recebe interfaces de entrada no construtor.

- **Responsabilidade e limites:** Converter body para comando, executar porta e montar resposta. Exceções são encaminhadas ao handler central por meio das rotas.
- **Exemplo concreto:** Usuário criado retorna 201; consulta inexistente retorna 404. Regras de acesso devem ser adicionadas conforme necessidade.
- **O que evitar:** Incluir senha em logs, expor entidade diretamente ou confiar que uma string de path representa um ID válido.

```ts user.controller.ts
import type { Request, Response } from 'express';

export class UserController {
  constructor(
    private readonly createUser: CreateUserPort,
    private readonly getUser: GetUserPort,
  ) {}

  create = async (req: Request, res: Response) => {
    const input = parseCreateUserRequest(req.body);
    const result = await this.createUser.execute(toCommand(input));
    res.status(201).json(toHttpResponse(result));
  };

  get = async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({ message: 'ID inválido' });
      return;
    }
    const user = await this.getUser.execute(id);
    if (!user) {
      res.status(404).json({ message: 'Usuário não encontrado' });
      return;
    }
    res.json(toHttpResponse(user));
  };
}
```

#### src/adapters/in/http/routes/

Registra a tabela de roteamento HTTP do módulo.

- **Responsabilidade e limites:** Associar métodos, caminhos, middlewares e controllers; organizar endpoints por feature.
- **Exemplo concreto:** `POST /users` cria; `GET /users/:id` consulta; um endpoint privado pode adicionar autenticação.
- **O que evitar:** Implementar negócio diretamente no callback de rota ou omitir tratamento de promises.

#### src/adapters/in/http/routes/user.routes.ts

Monta um Router Express recebendo o controller pronto. O prefixo `/users` é aplicado pelo servidor HTTP.

- **Responsabilidade e limites:** Registrar endpoints e encaminhar rejeições ao middleware de erros.
- **Exemplo concreto:** O wrapper abaixo é compatível com o padrão de erro do Express 4; no Express 5 handlers async que retornam promises já encaminham rejeições.
- **O que evitar:** Passar execução imediata em vez de função, ou registrar delete sem política de acesso.

```ts user.routes.ts
import { Router, RequestHandler } from 'express';

export function userRoutes(controller: UserController) {
  const router = Router();
  const create: RequestHandler = (req, res, next) => {
    controller.create(req, res).catch(next);
  };
  const get: RequestHandler = (req, res, next) => {
    controller.get(req, res).catch(next);
  };
  router.post('/', create);
  router.get('/:id', get);
  return router;
}
```

#### src/adapters/in/http/requests/

Define e valida os contratos específicos de transporte. A entrada HTTP é desconhecida até ser analisada em runtime.

- **Responsabilidade e limites:** Schemas de body, query e params; parsing e limites de tamanho.
- **Exemplo concreto:** JSON com `password` numérica é rejeitado antes de chamar a aplicação.
- **O que evitar:** Usar apenas interface TypeScript para validar `req.body` ou confundir validação de formato com unicidade.

#### src/adapters/in/http/requests/create-user.request.ts

Define o formato aceito pelo endpoint e transforma `unknown` em uma entrada tipada. O domínio ainda protege invariantes quando a operação vier de outro adapter.

- **Responsabilidade e limites:** Validação estrutural com Zod, limites e política de campos desconhecidos.
- **Exemplo concreto:** Rejeitar nome ausente e campos não previstos. A entidade valida o nome e o Email valida a política semântica.
- **O que evitar:** Registrar payload completo ou presumir que uma requisição válida está autorizada.

```ts create-user.request.ts
import { z } from 'zod';

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().min(1).max(254),
  password: z.string().min(12),
}).strict();

export type CreateUserRequest = z.infer<typeof schema>;

export function parseCreateUserRequest(input: unknown): CreateUserRequest {
  return schema.parse(input);
}
// O error handler HTTP converte ZodError em 400 sem ecoar valores.
```

#### src/adapters/in/http/responses/

Contém os contratos HTTP de saída, separados dos DTOs da aplicação.

- **Responsabilidade e limites:** Campos públicos, envelope de resposta e convenções de serialização do transporte.
- **Exemplo concreto:** A API pode mudar de `{id,name}` para `{data:{id,name}}` sem mudar a operação do núcleo.
- **O que evitar:** Expor campos internos ou criar tipos duplicados quando não há diferença de representação.

#### src/adapters/in/http/responses/user.response.ts

Representação JSON pública da API. Neste exemplo tem envelope `data` para evidenciar a diferença do DTO da aplicação.

- **Responsabilidade e limites:** Contrato de transporte com versionamento quando necessário.
- **Exemplo concreto:** O cliente recebe `data.id` e `data.name`, enquanto o use case continua retornando `id` e `name`.
- **O que evitar:** Confundir este arquivo com `application/dto/user.response.ts`; evite colisão de nomes usando `UserHttpResponse`.

```ts user.response.ts
export interface UserHttpResponse {
  data: { id: string; name: string };
}
```

#### src/adapters/in/http/mappers/

Traduz formatos HTTP para formatos da aplicação e vice-versa.

- **Responsabilidade e limites:** Funções puras e explícitas; conversão de nomes, envelopes e campos.
- **Exemplo concreto:** Pode mapear `full_name` no HTTP para `name` na aplicação sem alterar a entidade.
- **O que evitar:** Executar I/O, fazer autorização ou retornar objetos com campos não selecionados.

#### src/adapters/in/http/mappers/user-http.mapper.ts

É o tradutor entre `CreateUserRequest` e `CreateUserCommand`, e entre `UserResponse` e `UserHttpResponse`.

- **Responsabilidade e limites:** Preservar somente os campos contratados e evitar dependência do núcleo em HTTP.
- **Exemplo concreto:** A resposta pública recebe envelope `data`; `password` fica restrita ao comando de entrada.
- **O que evitar:** Espalhar objetos com spread indiscriminado ou transportar hash da senha.

```ts user-http.mapper.ts
export function toCommand(input: CreateUserRequest): CreateUserCommand {
  return { name: input.name, email: input.email, password: input.password };
}

export function toHttpResponse(user: UserResponse): UserHttpResponse {
  return { data: { id: user.id, name: user.name } };
}
```

#### src/adapters/in/messaging/

Recebe mensagens de um broker e inicia uma operação de aplicação. Diferentemente do publisher, é um driving adapter.

- **Responsabilidade e limites:** Decodificar envelope, validar versão, invocar porta e administrar ACK/NACK conforme resultado.
- **Exemplo concreto:** Um evento de outro contexto pode iniciar sincronização de cadastro ou outra operação definida pelo negócio.
- **O que evitar:** Executar a regra inteira no consumer, confirmar antes de concluir ou criar loops consumindo e republicando o mesmo evento.

#### src/adapters/in/messaging/user-created.consumer.ts

Consome eventos externos de criação. A árvore não contém uma porta dedicada a processar `UserCreated` de outro contexto. Aqui é exibido um contrato estrutural local ilustrativo para indicar essa lacuna; uma implementação real precisa de use case e input port próprios.

- **Responsabilidade e limites:** Validar envelope, delegar processamento idempotente e controlar confirmação. Política de retentativa e DLQ pertence à configuração do adapter/broker.
- **Exemplo concreto:** Um evento `user.created.v1` de outro serviço inicia uma atualização local de projeção. Não chamar `CreateUserUseCase` indiscriminadamente: ele publicaria outro `UserCreated` e poderia gerar ciclo.
- **O que evitar:** Usar `JSON.parse` sem validação, processar duplicatas como novas, requeue infinito ou enviar credenciais em mensagens.

```ts user-created.consumer.ts
import type { ConfirmChannel, ConsumeMessage } from 'amqplib';
import { z } from 'zod';

const envelope = z.object({
  type: z.literal('user.created.v1'),
  eventId: z.string().uuid(),
  occurredAt: z.string(),
  data: z.object({ userId: z.string() }),
});

// Contrato estrutural didático: formalizar no application/ports/in
// quando a operação de projeção for implementada.
type HandleCreated = (event: z.infer<typeof envelope>) => Promise<void>;

export function consumer(channel: ConfirmChannel, handle: HandleCreated) {
  return async (message: ConsumeMessage | null) => {
    if (!message) return;
    try {
      const event = envelope.parse(JSON.parse(message.content.toString()));
      await handle(event); // precisa ser idempotente
      channel.ack(message);
    } catch {
      // Sem requeue imediato: DLX/DLQ deve ser configurada no broker.
      channel.nack(message, false, false);
    }
  };
}
```

#### src/adapters/in/cli/

Adapta comandos de terminal para input ports. Permite executar operações administrativas sem iniciar um servidor HTTP.

- **Responsabilidade e limites:** Interpretar argumentos, obter entrada sensível de forma segura, invocar aplicação e retornar resultado/código de saída.
- **Exemplo concreto:** Criar usuário por ferramenta administrativa autorizada, usando a mesma porta que HTTP.
- **O que evitar:** Aceitar senhas em argumentos visíveis no histórico ou processo; ignorar autenticação/autorização administrativa.

#### src/adapters/in/cli/create-user.command.ts

Arquivo de entrada CLI, diferente do DTO `create-user.command.ts` da aplicação. O exemplo recebe uma função de leitura segura para não acoplar o núcleo ao terminal.

- **Responsabilidade e limites:** Transformar argumentos e entrada protegida em comando; delegar operação e apresentar apenas resultado público.
- **Exemplo concreto:** A senha vem de prompt sem eco, não de `argv`. Em produção aplicar política de acesso e auditoria.
- **O que evitar:** Duplicar regras de cadastro ou registrar senha e hash.

```ts create-user.command.ts
export async function runCreateUser(
  args: string[],
  readSecret: () => Promise<string>,
  port: CreateUserPort,
) {
  const [name, email] = args;
  if (!name || !email) throw new Error('Informe nome e email');
  const password = await readSecret();
  const user = await port.execute({ name, email, password });
  console.log(JSON.stringify(user));
}
```

## Adapters de saída — quem atende aos pedidos do núcleo

#### src/adapters/out/

Driven adapters implementam as capacidades externas solicitadas pelo núcleo. São chamados por meio de output ports.

- **Responsabilidade e limites:** Acesso a banco, broker, hashing e serviços remotos.
- **Exemplo concreto:** `UserPersistencePort` é implementada por `MongooseUserRepository`; `PasswordHasherPort` por `BcryptPasswordHasher`.
- **O que evitar:** Criar dependência do núcleo em classes concretas ou receber objetos de transporte de entrada.

#### src/adapters/out/persistence/

Agrupa implementações de persistência por tecnologia. O contrato continua no núcleo.

- **Responsabilidade e limites:** Consultas, escrita, mapeamento, transações e tradução de falhas de armazenamento.
- **Exemplo concreto:** Adicionar uma pasta `postgres/` em uma futura migração sem alterar a interface, se a semântica permanecer compatível.
- **O que evitar:** Espalhar detalhes do banco nos use cases ou tratar todo erro como ausência de registro.

#### src/adapters/out/persistence/mongoose/

Isola a implementação do ODM MongoDB. A entidade de domínio continua uma classe TypeScript sem decorators Mongoose.

- **Responsabilidade e limites:** Schemas, repositories concretos e mappers de persistência.
- **Exemplo concreto:** MongoDB pode armazenar UUID em `_id` e o mapper reidrata User com esse ID.
- **O que evitar:** Confundir schema com entidade ou usar tipos Mongoose nas portas.

#### src/adapters/out/persistence/mongoose/schemas/

Define a representação física dos documentos, índices e restrições.

- **Responsabilidade e limites:** Campos, tipos, timestamps e índices do banco.
- **Exemplo concreto:** Índice único em email protege contra concorrência; hash fica no documento e não na API.
- **O que evitar:** Assumir que `unique` é validador de negócio ou que schema protege todos os caminhos de escrita.

#### src/adapters/out/persistence/mongoose/schemas/user.schema.ts

Modelo de persistência Mongoose, distinto de User. Usa UUID string em `_id` para manter a mesma identidade gerada na aplicação.

- **Responsabilidade e limites:** Definir estrutura MongoDB, unicidade e projeções padrão.
- **Exemplo concreto:** Ao inserir usuário, `_id` recebe `user.id` e email recebe `user.email.value`.
- **O que evitar:** Deixar Mongoose gerar `ObjectId` incompatível com contrato UUID ou selecionar hash em consultas desnecessárias.

```ts user.schema.ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

export const UserModel = model('User', schema);
// Criar e verificar o índice único via gestão de índices no deploy.
```

#### src/adapters/out/persistence/mongoose/repositories/

Contém os adapters concretos do contrato de persistência. O repository conhece queries e documentos; o núcleo não.

- **Responsabilidade e limites:** Implementar métodos de armazenamento, mapear registros e traduzir falhas esperadas.
- **Exemplo concreto:** `existsByEmail` consulta o índice; `insert` persiste usuário; `deleteById` informa se houve exclusão.
- **O que evitar:** Expor Query/Document Mongoose, usar upsert não previsto ou esconder indisponibilidade de banco.

#### src/adapters/out/persistence/mongoose/repositories/mongoose-user.repository.ts

Implementa `UserPersistencePort` e utiliza o `user-persistence.mapper.ts` para separar representação física e domínio.

- **Responsabilidade e limites:** Inserção, leitura, verificação de existência e exclusão. Conflito de índice em email é traduzido para erro semântico, enquanto demais falhas propagam.
- **Exemplo concreto:** Duas requisições concorrentes podem passar na verificação; a segunda inserção é rejeitada pelo índice de unicidade.
- **O que evitar:** Capturar qualquer erro MongoDB como `EMAIL_TAKEN` ou retornar `null` em falha técnica.

```ts mongoose-user.repository.ts
export class MongooseUserRepository implements UserPersistencePort {
  async insert(user: User): Promise<void> {
    try {
      await UserModel.create(toDocument(user));
    } catch (err) {
      const e = err as { code?: number; keyPattern?: Record<string, number> };
      if (e.code === 11000 && e.keyPattern?.email) {
        throw new InvalidUserError('Email já cadastrado', 'EMAIL_TAKEN');
      }
      throw err;
    }
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id)
      .select('+passwordHash').lean().exec();
    return doc ? toDomain(doc) : null;
  }

  async existsByEmail(email: Email): Promise<boolean> {
    return Boolean(await UserModel.exists({ email: email.value }));
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await UserModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  }
}
```

#### src/adapters/out/persistence/mongoose/mappers/

Traduz entidade para documento e documento para entidade. Não é o mesmo mapper da camada HTTP.

- **Responsabilidade e limites:** Conversão de IDs, value objects, datas e campos persistidos.
- **Exemplo concreto:** MongoDB usa `_id`; domínio usa `id`; Email precisa ser reconstituído.
- **O que evitar:** Emitir eventos durante leitura ou retornar DTO HTTP a partir do banco.

#### src/adapters/out/persistence/mongoose/mappers/user-persistence.mapper.ts

Converte User em registro persistível e reidrata a entidade a partir de dados armazenados.

- **Responsabilidade e limites:** Preservar identidade e invariantes, reconstruir Email, evitar novos eventos.
- **Exemplo concreto:** `User.restore` recupera o registro sem simular uma criação; `User.create` é utilizado apenas para novo usuário.
- **O que evitar:** Serializar entidade diretamente, expor hash ao adapter de entrada ou usar `User.create` na leitura.

```ts user-persistence.mapper.ts
type UserDocument = {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
};

export function toDocument(user: User): UserDocument {
  return {
    _id: user.id,
    name: user.name,
    email: user.email.value,
    passwordHash: user.passwordHash,
  };
}

export function toDomain(doc: UserDocument): User {
  return User.restore(doc._id, doc.name,
    Email.create(doc.email), doc.passwordHash);
}
```

#### src/adapters/out/messaging/

Implementa a publicação de eventos por um mecanismo externo. É diferente do consumidor em `adapters/in/messaging`.

- **Responsabilidade e limites:** Traduzir evento para envelope versionado, routing key, serialização e publisher confirms.
- **Exemplo concreto:** RabbitMQ recebe `user.created.v1` e não precisa conhecer a classe TypeScript do domínio.
- **O que evitar:** Publicar senha, depender de entrega exatamente uma vez ou confundir publisher confirm com processamento pelo consumidor.

#### src/adapters/out/messaging/rabbitmq-event.publisher.ts

Implementa `EventPublisherPort` usando confirm channel. A resolução da promise indica confirmação pelo broker, não consumo downstream.

- **Responsabilidade e limites:** Serialização, publicação persistente e confirmação. Configuração real precisa tratar backpressure, mensagens não roteadas e reconexão.
- **Exemplo concreto:** Transforma `UserCreatedEvent` em envelope com `eventId`, `occurredAt` e `userId`.
- **O que evitar:** Considerar envio confirmado como transação conjunta com MongoDB ou ignorar retorno `false` de `publish` em alto volume.

```ts rabbitmq-event.publisher.ts
import type { ConfirmChannel } from 'amqplib';

export class RabbitMqEventPublisher implements EventPublisherPort {
  constructor(private readonly channel: ConfirmChannel) {}

  async publish(event: UserCreatedEvent): Promise<void> {
    const payload = {
      type: 'user.created.v1',
      eventId: event.eventId,
      occurredAt: event.occurredAt,
      data: { userId: event.userId },
    };
    await new Promise<void>((resolve, reject) => {
      this.channel.publish('users', 'user.created.v1',
        Buffer.from(JSON.stringify(payload)),
        { persistent: true, contentType: 'application/json',
          messageId: event.eventId },
        (err) => err ? reject(err) : resolve());
    });
  }
}
// Exemplo mínimo: configurar roteamento e tratamento de unroutable,
// backpressure, timeout e recuperação do canal para uso real.
```

#### src/adapters/out/cryptography/

Implementa operações criptográficas e hashing solicitadas por contratos internos. O nome da pasta é abrangente, embora hashing não seja criptografia reversível.

- **Responsabilidade e limites:** Hashing, verificação e gerenciamento de parâmetros técnicos conforme política de segurança.
- **Exemplo concreto:** Trocar bcrypt por Argon2id exige estratégia de migração dos hashes existentes e implementação compatível.
- **O que evitar:** Usar hash rápido sem salt para senhas ou implementar algoritmo próprio.

#### src/adapters/out/cryptography/bcrypt-password-hasher.ts

Adapter concreto do `PasswordHasherPort`. bcrypt gera salt incorporado ao hash; o custo afeta latência e uso de CPU.

- **Responsabilidade e limites:** Gerar e verificar hashes; tratar o limite de 72 bytes do bcrypt para impedir truncamento silencioso.
- **Exemplo concreto:** Hash de uma mesma senha varia por salt, mas `compare` verifica corretamente. O custo 12 é ilustrativo e deve ser medido.
- **O que evitar:** Confundir comprimento em caracteres com bytes UTF-8, registrar a senha ou definir custo sem benchmark.

```ts bcrypt-password-hasher.ts
import bcrypt from 'bcrypt';

export class BcryptPasswordHasher implements PasswordHasherPort {
  constructor(private readonly cost = 12) {}

  hash(plain: string): Promise<string> {
    if (Buffer.byteLength(plain, 'utf8') > 72) {
      throw new InvalidUserError('Senha excede limite de bytes');
    }
    return bcrypt.hash(plain, this.cost);
  }

  verify(plain: string, hash: string): Promise<boolean> {
    if (Buffer.byteLength(plain, 'utf8') > 72) return Promise.resolve(false);
    return bcrypt.compare(plain, hash);
  }
}
// Ideal: política de comprimento coerente também na aplicação;
// avaliar Argon2id em projetos novos e custo sob carga.
```

#### src/adapters/out/external-services/

Contém adapters de serviços remotos, como gateways de notificação, pagamento ou identidade.

- **Responsabilidade e limites:** Traduzir contratos internos para API externa; configurar autenticação, timeout e interpretação de falhas.
- **Exemplo concreto:** Uma integração de notificação recebe `userId` e comunica serviço remoto por HTTP.
- **O que evitar:** Espalhar `fetch` e URLs pelos use cases ou presumir que uma chamada remota é confiável.

#### src/adapters/out/external-services/notification/

Agrupa a integração específica de notificações. Não implementa a decisão de negócio sobre quando notificar.

- **Responsabilidade e limites:** Contrato técnico externo, payload, autenticação e resposta do fornecedor.
- **Exemplo concreto:** Um use case dedicado pode solicitar boas-vindas após criação confirmada.
- **O que evitar:** Enviar notificação dentro da entidade ou criar dependência direta de domínio no fornecedor.

#### src/adapters/out/external-services/notification/notification-http.adapter.ts

Implementa uma chamada externa HTTP. A árvore não contém `NotificationPort`: abaixo há uma assinatura ilustrativa. Quando utilizada por application, formalizar a porta de saída no núcleo, sem importar esta classe.

- **Responsabilidade e limites:** Fazer chamada HTTP com timeout, credencial injetada e tratamento de resposta não OK.
- **Exemplo concreto:** Enviar `userId` e idempotency key para serviço que resolve destinatário; uma resposta 503 pode exigir retentativa controlada.
- **O que evitar:** Repetir POST sem idempotência, hardcode de tokens ou considerar HTTP 200 prova de entrega ao destinatário.

```ts notification-http.adapter.ts
export class NotificationHttpAdapter {
  constructor(
    private readonly endpoint: string,
    private readonly token: string,
  ) {}

  async sendWelcome(userId: string, eventId: string): Promise<void> {
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer ' + this.token,
        'idempotency-key': eventId,
      },
      body: JSON.stringify({ userId, template: 'welcome' }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error('Falha na notificação: ' + res.status);
  }
}
// O serviço remoto precisa realmente suportar a chave de idempotência.
```

## Infrastructure — recursos técnicos

A infraestrutura disponibiliza recursos utilizados pelos adaptadores e pelo bootstrap. Nesta convenção, o adapter implementa a capacidade do núcleo; infrastructure configura o recurso técnico usado por ele.

#### src/infrastructure/

Contém inicialização de recursos, configuração e mecanismos técnicos compartilhados. Não define regras de cadastro.

- **Responsabilidade e limites:** Variáveis de ambiente, conexões e observabilidade.
- **Exemplo concreto:** RabbitMQ connection cria canal; `RabbitMqEventPublisher` utiliza o canal para publicar eventos.
- **O que evitar:** Colocar toda integração dentro de infrastructure e ignorar os contratos de saída.

#### src/infrastructure/config/

Centraliza configuração ambiental tipada.

- **Responsabilidade e limites:** Validação de URLs, portas, credenciais, níveis e parâmetros de runtime.
- **Exemplo concreto:** Ambiente local e produção podem apontar para brokers diferentes.
- **O que evitar:** Ler `process.env` diretamente em entidades e use cases.

#### src/infrastructure/config/env.config.ts

Valida configurações antes de iniciar recursos e evita parâmetros indefinidos.

- **Responsabilidade e limites:** Interpretar `process.env`, aplicar defaults não sensíveis e falhar cedo.
- **Exemplo concreto:** `PORT` vira inteiro; `MONGO_URI` e `RABBITMQ_URL` precisam existir; `LOG_LEVEL` é validado.
- **O que evitar:** Expor credenciais em mensagens ou definir defaults de senha de produção.

```ts env.config.ts
import 'dotenv/config';
import { z } from 'zod';

export const env = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGO_URI: z.string().min(1).regex(/^mongodb(\+srv)?:\/\//),
  RABBITMQ_URL: z.string().min(1).regex(/^amqps?:\/\//),
  LOG_LEVEL: z.enum(['debug','info','warn','error','fatal']).default('info'),
  BCRYPT_COST: z.coerce.number().int().min(10).max(16).default(12),
}).parse(process.env);
```

#### src/infrastructure/database/

Inicializa e encerra conexões de banco utilizadas pelos adapters.

- **Responsabilidade e limites:** Pool, timeout, lifecycle e health checks técnicos.
- **Exemplo concreto:** Uma conexão Mongoose é reutilizada pelos repositories do processo.
- **O que evitar:** Abrir conexão a cada request ou implementar consultas de usuário aqui.

#### src/infrastructure/database/mongo.connection.ts

Conecta Mongoose antes da inicialização HTTP e disponibiliza encerramento.

- **Responsabilidade e limites:** Conexão compartilhada, opções de pool e timeout.
- **Exemplo concreto:** Com pool 20 por processo, 5 processos podem demandar até 100 conexões de operação para um servidor, além de monitoramento.
- **O que evitar:** Assumir pool como número máximo de requests ou ocultar falhas de startup.

```ts mongo.connection.ts
import mongoose from 'mongoose';

export async function connectMongo(uri: string) {
  await mongoose.connect(uri, {
    maxPoolSize: 20, serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectMongo() {
  await mongoose.disconnect();
}
```

#### src/infrastructure/messaging/

Inicializa conexão com broker, canais e topologia necessária.

- **Responsabilidade e limites:** Conexão, exchange, queues, bindings e política de recuperação, conforme implantação.
- **Exemplo concreto:** Exchange `users` do tipo topic recebe routing key `user.created.v1`.
- **O que evitar:** Criar uma conexão por mensagem ou esconder problemas de topologia.

#### src/infrastructure/messaging/rabbitmq.connection.ts

Cria conexão e confirm channel, declara exchange durável; o bootstrap controla o ciclo de vida.

- **Responsabilidade e limites:** Configurar recursos RabbitMQ e devolver handles ao publisher e ao encerramento.
- **Exemplo concreto:** Publisher e consumidores podem usar canais separados, com prefetch ajustado para cada consumidor.
- **O que evitar:** Assumir que exchange garante roteamento: queues/bindings precisam existir; tratar fechamento e reconexão em produção.

```ts rabbitmq.connection.ts
import amqp from 'amqplib';

export async function connectRabbit(url: string) {
  const connection = await amqp.connect(url);
  try {
    const channel = await connection.createConfirmChannel();
    await channel.assertExchange('users', 'topic', { durable: true });
    return { connection, channel };
  } catch (err) {
    await connection.close().catch(() => {});
    throw err;
  }
}
```

#### src/infrastructure/observability/

Concentra mecanismos para observar comportamento técnico: logs e, quando necessário, métricas e traces.

- **Responsabilidade e limites:** Instrumentação, correlação e política de proteção de dados.
- **Exemplo concreto:** Relacionar `requestId`, `eventId` e `traceId` ao investigar uma falha distribuída.
- **O que evitar:** Inserir logs com dados sensíveis ou usar log como substituto de métricas.

#### src/infrastructure/observability/logger.ts

Configura logging estruturado por nível, permitindo pesquisa automatizada.

- **Responsabilidade e limites:** Formato de log, nível validado e redaction; apenas campos permitidos devem ser emitidos.
- **Exemplo concreto:** `logger.info` com `operation` e `requestId` facilita investigação sem armazenar body.
- **O que evitar:** Registrar senha, token, email sem necessidade ou objetos de configuração completos.

```ts logger.ts
import pino from 'pino';

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: ['password', 'passwordHash', 'token', 'req.headers.authorization'],
});

// Exemplo: logger.info({ operation: 'user.create', requestId }, 'Sucesso');
```

## Bootstrap — composição e ciclo de vida

Composition Root é o local onde interfaces recebem implementações concretas. É permitido conhecer as classes de todas as camadas neste limite; isso não autoriza regras de negócio no bootstrap.

#### src/bootstrap/

Monta o grafo de dependências e inicia os pontos de entrada.

- **Responsabilidade e limites:** Construção de adapters, use cases, servidor HTTP, consumers e encerramento.
- **Exemplo concreto:** A aplicação recebe o repository Mongoose por injeção; um teste pode montar o mesmo use case com fake.
- **O que evitar:** Criar service locator global acessado pelo domínio ou resolver dependências escondidas em métodos.

#### src/bootstrap/container.ts

Composition Root manual (não confundir com Docker container). Instancia implementações, injeta portas e devolve objetos prontos para execução.

- **Responsabilidade e limites:** Montar dependências concretas uma vez por lifecycle e definir escopos.
- **Exemplo concreto:** Repository e hasher são compartilhados; controller recebe portas, não SDKs.
- **O que evitar:** Instanciar dependências concretas dentro dos use cases ou usar singleton mutável para dados por requisição.

```ts container.ts
import type { ConfirmChannel } from 'amqplib';

export function createContainer(channel: ConfirmChannel) {
  const users = new MongooseUserRepository();
  const hasher = new BcryptPasswordHasher(env.BCRYPT_COST);
  const events = new RabbitMqEventPublisher(channel);
  const policy = new UserDomainService();

  const createUser = new CreateUserUseCase(users, hasher, events, policy);
  const getUser = new GetUserUseCase(users);
  const deleteUser = new DeleteUserUseCase(users);
  const service = new UserApplicationService(createUser, getUser);
  const controller = new UserController(createUser, getUser);

  return { controller, service, createUser, getUser, deleteUser };
}
```

#### src/bootstrap/http-server.ts

Configura Express, middleware, rotas e tradução de erros para HTTP. Separar montagem do `listen` permite testes sem abrir porta manualmente.

- **Responsabilidade e limites:** Pipeline HTTP, parsing, request ID, fallback 404 e error handler; iniciar servidor por função separada.
- **Exemplo concreto:** `InvalidUserError` vira 422 ou 409; `ZodError` vira 400; erro desconhecido vira 500 sem detalhes internos.
- **O que evitar:** Colocar regras de domínio no middleware ou retornar stack trace ao cliente.

```ts http-server.ts
import express, { ErrorRequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';

export function createHttpApp(controller: UserController) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.setHeader('x-request-id', res.locals.requestId);
    next();
  });
  app.use(express.json({ limit: '100kb' }));
  app.use('/users', userRoutes(controller));
  app.use((_req, res) => { res.status(404).json({ message: 'Rota inexistente' }); });

  const errors: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ZodError) {
      res.status(400).json({ message: 'Entrada inválida' });
    } else if (err instanceof InvalidUserError) {
      res.status(err.code === 'EMAIL_TAKEN' ? 409 : 422)
        .json({ code: err.code, message: err.message });
    } else if (err?.type === 'entity.parse.failed' ||
               err?.type === 'entity.too.large') {
      res.status(err.type === 'entity.parse.failed' ? 400 : 413)
        .json({ message: 'Corpo inválido ou excede limite' });
    } else {
      logger.error({ requestId: res.locals.requestId, errorType: err?.name });
      res.status(500).json({ message: 'Erro interno' });
    }
  };
  app.use(errors);
  return app;
}
```

#### src/bootstrap/application.bootstrap.ts

Orquestra startup e shutdown: valida configurações, conecta dependências, monta container e aceita tráfego. Deve garantir limpeza em falhas parciais.

- **Responsabilidade e limites:** Administrar recursos e lifecycle, sem executar regras de negócio.
- **Exemplo concreto:** Se RabbitMQ falhar depois de Mongo conectar, fechar Mongo antes de propagar erro. Em shutdown, parar HTTP e consumidores antes de fechar conexões.
- **O que evitar:** Iniciar tráfego antes das dependências, deixar recursos abertos ou não impor limite ao encerramento.

```ts application.bootstrap.ts
export async function bootstrap() {
  await connectMongo(env.MONGO_URI);
  let rabbit: Awaited<ReturnType<typeof connectRabbit>> | undefined;
  try {
    rabbit = await connectRabbit(env.RABBITMQ_URL);
    const container = createContainer(rabbit.channel);
    const app = createHttpApp(container.controller);
    const server = app.listen(env.PORT);
    await new Promise<void>((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    logger.info({ port: env.PORT }, 'HTTP pronto');

    const resources = rabbit;
    let stopping = false;
    async function shutdown() {
      if (stopping) return;
      stopping = true;
      const deadline = setTimeout(() => process.exit(1), 15000);
      deadline.unref();
      try {
        await new Promise<void>((resolve, reject) =>
          server.close(err => err ? reject(err) : resolve()));
        await resources.channel.close();
        await resources.connection.close();
        await disconnectMongo();
      } finally {
        clearTimeout(deadline);
      }
    }
    for (const signal of ['SIGTERM', 'SIGINT'] as const) {
      process.once(signal, () => {
        shutdown().catch(() => process.exit(1));
      });
    }
  } catch (err) {
    if (rabbit) await rabbit.connection.close().catch(() => {});
    await disconnectMongo().catch(() => {});
    throw err;
  }
}
// Exemplo HTTP: consumer não é registrado porque sua operação de
// aplicação e a topologia da fila não existem na árvore.
```

## Testes — estratégia por fronteira

#### test/

A separação por níveis de teste corresponde às fronteiras que se deseja verificar. Hexagonal favorece testes do núcleo sem I/O.

- **Responsabilidade e limites:** Suites, fixtures e recursos de teste isolados. Os exemplos usam Vitest, Supertest e instâncias descartáveis para integrações.
- **Exemplo concreto:** Domain e Application podem ser testados sem iniciar Express, MongoDB ou RabbitMQ.
- **O que evitar:** Usar banco de produção, depender de ordem de execução ou considerar cobertura alta prova de ausência de defeitos.

#### test/unit/

Valida unidades isoladas com dependências controladas.

- **Responsabilidade e limites:** Testar invariantes, políticas, fluxo de use case e conversões puras.
- **Exemplo concreto:** Executar centenas de testes do núcleo sem levantar containers.
- **O que evitar:** Mockar o próprio código que deveria ser verificado ou testar detalhes privados.

#### test/unit/domain/

Testa o comportamento do negócio sem conhecimento de infraestrutura.

- **Responsabilidade e limites:** Entidades, value objects, erros e domain services.
- **Exemplo concreto:** Rejeitar email inválido e verificar que reidratação não produz evento.
- **O que evitar:** Testar schema MongoDB como se fosse a entidade.

```ts email.spec.ts
import { describe, it, expect } from 'vitest';

describe('Email', () => {
  it('rejeita formato inválido', () => {
    expect(() => Email.create('ana')).toThrow(InvalidUserError);
  });
  it('normaliza o domínio', () => {
    expect(Email.create('Ana@EXAMPLE.COM').value)
      .toBe('Ana@example.com');
  });
});
```

#### test/unit/application/

Testa os casos de uso por meio de implementações falsas dos output ports.

- **Responsabilidade e limites:** Verificar resultados, chamadas aos contratos e comportamento diante de falhas; nenhuma conexão real.
- **Exemplo concreto:** Simular persistência em memória e publicação; confirmar que o evento não é publicado quando `insert` falha.
- **O que evitar:** Mockar `CreateUserUseCase` ou depender de detalhes específicos do ORM.

```ts create-user.use-case.spec.ts
import { it, expect, vi } from 'vitest';

it('cria, persiste e publica sem infraestrutura', async () => {
  const users: UserPersistencePort = {
    insert: vi.fn().mockResolvedValue(undefined),
    findById: vi.fn().mockResolvedValue(null),
    existsByEmail: vi.fn().mockResolvedValue(false),
    deleteById: vi.fn().mockResolvedValue(false),
  };
  const hasher: PasswordHasherPort = {
    hash: vi.fn().mockResolvedValue('fake-hash'),
    verify: vi.fn().mockResolvedValue(true),
  };
  const events: EventPublisherPort = {
    publish: vi.fn().mockResolvedValue(undefined),
  };
  const useCase = new CreateUserUseCase(
    users, hasher, events, new UserDomainService());
  const result = await useCase.execute({
    name: 'Ana', email: 'ana@example.com', password: 'fake-secret-123',
  });
  expect(result.name).toBe('Ana');
  expect(result).not.toHaveProperty('passwordHash');
  expect(users.insert).toHaveBeenCalledOnce();
  expect(events.publish).toHaveBeenCalledOnce();
});
```

#### test/integration/

Testa colaboração real entre componentes e tecnologias externas.

- **Responsabilidade e limites:** Verificar contratos dos adapters e disponibilidade/lifecycle das dependências.
- **Exemplo concreto:** Usar Testcontainers ou serviços descartáveis de CI para MongoDB e RabbitMQ.
- **O que evitar:** Substituir toda infraestrutura por mocks e chamar a suite de integração.

#### test/integration/adapters/

Verifica se os adapters concretos respeitam os contratos do núcleo e traduzem dados corretamente.

- **Responsabilidade e limites:** Testar repository, hashing, publicação e adaptações HTTP, conforme limites da suite.
- **Exemplo concreto:** Repository MongoDB deve persistir UUID, reconstruir Email e rejeitar duplicatas com índice criado.
- **O que evitar:** Ignorar conflitos de índice ou testar apenas o caminho feliz.

```ts mongoose-user.repository.spec.ts
import { it, expect } from 'vitest';
import { randomUUID } from 'node:crypto';

// Pressupõe MongoDB descartável, índice único e limpeza em hooks.
it('preserva a identidade ao reidratar', async () => {
  const repo = new MongooseUserRepository();
  const id = randomUUID();
  const { user } = User.create(id, 'Ana',
    Email.create('ana@example.com'), 'fake-hash');
  await repo.insert(user);
  const restored = await repo.findById(id);
  expect(restored?.id).toBe(id);
  expect(restored?.email.value).toBe('ana@example.com');
});
```

#### test/integration/infrastructure/

Verifica inicialização e encerramento de recursos técnicos reais.

- **Responsabilidade e limites:** Testar configuração inválida, conexão, topologia, timeout e limpeza de recursos.
- **Exemplo concreto:** Abrir canal RabbitMQ, declarar exchange e fechar conexão ao final.
- **O que evitar:** Deixar conexões abertas, testar indisponibilidade com sleeps arbitrários ou usar credenciais de produção.

```ts rabbitmq.connection.spec.ts
import { it, expect } from 'vitest';

it('inicializa a topologia do broker de teste', async () => {
  const rabbit = await connectRabbit(testRabbitUrl);
  try {
    await expect(rabbit.channel.checkExchange('users'))
      .resolves.toBeDefined();
  } finally {
    await rabbit.connection.close();
  }
});
// testRabbitUrl é fornecida pela fixture descartável.
```

#### test/e2e/

Valida comportamento observável a partir de uma fronteira externa, atravessando o sistema real ou o escopo de aplicação definido.

- **Responsabilidade e limites:** Executar HTTP, casos de uso, persistência, hashing e publicação no ambiente isolado.
- **Exemplo concreto:** Cadastrar usuário e consultar seu ID, verificando resposta pública e estado persistido.
- **O que evitar:** Testar só status 201, deixar efeitos externos sem verificação ou usar dados reais.

#### test/e2e/user.e2e.spec.ts

Exercita API HTTP usando container montado com implementações reais e infraestrutura isolada. A suite pressupõe fixtures de banco/broker e topologia de teste.

- **Responsabilidade e limites:** Testar criação, leitura, conflitos, entrada inválida e ausência de dados sensíveis.
- **Exemplo concreto:** POST retorna 201; GET retorna 200; duplicidade retorna 409. Confirmar evento por fila de teste se a entrega fizer parte do escopo.
- **O que evitar:** Compartilhar estado entre testes sem limpeza ou afirmar que Supertest sozinho verifica deployment e consumo assíncrono.

```ts user.e2e.spec.ts
import { it, expect } from 'vitest';
import request from 'supertest';

// Hooks fornecem app real, MongoDB e RabbitMQ descartáveis.
it('cria e consulta um usuário', async () => {
  const created = await request(app).post('/users').send({
    name: 'Ana', email: 'ana@example.com', password: 'fake-secret-123',
  });
  expect(created.status).toBe(201);
  const id = created.body.data.id;

  const found = await request(app).get('/users/' + id);
  expect(found.status).toBe(200);
  expect(found.body).toEqual({ data: { id, name: 'Ana' } });

  const duplicate = await request(app).post('/users').send({
    name: 'Ana', email: 'ana@example.com', password: 'fake-secret-123',
  });
  expect(duplicate.status).toBe(409);
});
```

### Matriz de cobertura

| Tipo | Domain | Application | Adapter concreto | Banco/broker real | HTTP |
| --- | --- | --- | --- | --- | --- |
| Unitário de domínio | Sim | Não | Não | Não | Não |
| Unitário de aplicação | Sim | Sim | Fake | Não | Não |
| Integração de persistência | Sim | Conforme escopo | Sim | MongoDB | Não |
| Integração de mensageria | Conforme escopo | Conforme escopo | Sim | RabbitMQ | Não |
| E2E da API | Sim | Sim | Sim | Sim | Sim |

## Fluxo completo — criação de usuário

### Entrada e transformação

```text
POST /users
Content-Type: application/json

{
  "name": "Ana",
  "email": "ana@example.com",
  "password": "fake-secret-123"
}
```

1. `http-server.ts` recebe a requisição e monta o contexto HTTP.
2. `user.routes.ts` escolhe o controller.
3. `create-user.request.ts` valida estrutura; `user-http.mapper.ts` converte para `CreateUserCommand`.
4. Controller chama `CreateUserPort`, implementada por `CreateUserUseCase`.
5. Use case constrói Email e aplica a política de unicidade.
6. `PasswordHasherPort` executa hashing pelo adapter bcrypt.
7. `User.create` cria entidade e evento de domínio.
8. `UserPersistencePort` persiste via `MongooseUserRepository` e mapper.
9. `EventPublisherPort` publica evento versionado no RabbitMQ.
10. Use case retorna `UserResponse`; mapper HTTP produz o envelope público.
11. Controller devolve 201.

```json
{
  "data": {
    "id": "46c3cb8b-3a74-4c1f-9e1d-5514f60f0ab2",
    "name": "Ana"
  }
}
```

### A mesma capacidade por outros adapters

| Entrada | Transformação | Operação |
| --- | --- | --- |
| HTTP | JSON validado → comando | `CreateUserPort.execute` |
| CLI | Argumentos e prompt protegido → comando | `CreateUserPort.execute` |
| Teste unitário | Comando criado diretamente | `CreateUserPort.execute` |
| Mensageria | Envelope validado → comando/evento interno | Porta adequada à operação, não necessariamente `CreateUserPort` |

### Matriz de falhas

| Cenário | Onde é detectado | Resultado ilustrativo |
| --- | --- | --- |
| JSON malformado | Parser Express | 400 |
| Campos com tipo inválido | Request validator | 400 |
| Email viola invariante | Email VO | 422 |
| Email já cadastrado | Domain policy ou índice único traduzido pelo repository | 409 |
| Usuário inexistente | `GetUserUseCase` | `null` → HTTP 404 |
| MongoDB indisponível | Repository | Erro técnico → HTTP 500 |
| RabbitMQ indisponível depois da inserção | Publisher | Falha de publicação; usuário pode já existir |
| Reentrega de evento | Consumer e processamento idempotente | Não repetir efeito já concluído |

Não usar 404 para falhas técnicas de consulta nem retornar mensagem interna do driver ao cliente.

## Confiabilidade, segurança e evolução

### Dual write e Transactional Outbox

O fluxo didático executa `insert` e `publish` em sistemas diferentes. Se MongoDB confirmar a inserção e RabbitMQ falhar, o usuário existe sem evento entregue; uma repetição HTTP pode receber 409. Isso é o problema de dual write.

Uma evolução de produção é Transactional Outbox: gravar o usuário e um registro outbox na mesma transação MongoDB (com topologia compatível), confirmar a transação e publicar por worker independente. Após confirmação do broker, marcar o registro enviado. Se o worker falhar entre confirmação e marcação, pode publicar novamente: consumidores devem deduplicar pelo `eventId`, com registro inbox e efeito transacional quando possível.

```fluxo
Use Case
Transação MongoDB: User + Outbox
Commit
Outbox Publisher
Confirmação do RabbitMQ
Consumer com inbox e deduplicação
```

Outbox, inbox, worker e contrato transacional são sugestões de evolução; não aparecem na árvore. Não há garantia geral de exactly-once de ponta a ponta.

### Segurança e limites

- Validar entradas em todos os driving adapters; invariantes de domínio valem independentemente da origem.
- Autenticação na fronteira e autorização conforme políticas de negócio; o exemplo HTTP não inclui controle de acesso e não deve ser exposto com dados reais sem avaliação.
- Nunca retornar hash ou registrar senha, credencial ou objeto env. Aplicar limitação de taxa a operações de criação e hashing.
- Dimensionar pool, timeouts, prefetch e custo do hash sob carga real. Tratar retry somente onde for seguro, com backoff e idempotência.
- Usar gestão de índices, segredos e TLS adequados ao ambiente, além de health checks e encerramento gracioso.

### Onde colocar cada nova funcionalidade?

| Necessidade | Local adequado |
| --- | --- |
| Garantir nome obrigatório | Domain entity |
| Representar email válido | Value object |
| Política que envolve múltiplos objetos | Domain service |
| Fato de criação | Domain event |
| Orquestrar cadastro | `CreateUserUseCase` |
| Expor cadastro a outros transportes | Input port |
| Solicitar uma nova capacidade externa | Output port |
| Implementar PostgreSQL | Adapter out de persistência |
| Adicionar REST ou gRPC | Adapter in |
| Validar JSON | HTTP requests |
| Mapear `_id` para `id` | Persistence mapper |
| Configurar conexão de banco | Infrastructure |
| Injetar novas implementações | Bootstrap container |

### Comparação com MVC modular em camadas

| Aspecto | [MVC modular](/conceitos/conceitos-do-mvc) documentado | Hexagonal documentada |
| --- | --- | --- |
| Foco | Separação de responsabilidades e apresentação | Fronteira núcleo/exterior e contratos |
| Organização | Feature-first com camadas internas | Domain, Application, Adapters e Infrastructure |
| Controller | Entrada e saída HTTP | Driving adapter |
| Service | Regras e coordenação | Separação entre domain service e use case |
| Repository | Acesso a dados, pode ter interface | Driven adapter implementando port |
| Model | Model de persistência Mongoose | Entidade de domínio independente de schema |
| Testabilidade | Depende das abstrações adotadas | Núcleo isolado por contratos |
| Custo | Menos cerimônia em CRUD simples | Mais mapeamentos e interfaces, úteis em domínios complexos |

As abordagens não são mutuamente exclusivas. Um adapter HTTP pode aplicar MVC, e um sistema modular pode ter um hexágono por módulo. Não existe obrigação de migrar um CRUD simples para hexagonal apenas por preferência estrutural.

### Antipatterns

- **Hexagonal de pastas:** Organizar diretórios sem respeitar direção de imports.
- **Domain anêmico por acidente:** Entidades sem invariantes enquanto toda regra se acumula em use cases.
- **Port para tudo:** Interfaces que não protegem nenhuma fronteira real.
- **Adapter que contém negócio:** Regras de cadastro duplicadas no controller e consumer.
- **ORM vazando para o núcleo:** Interfaces internas retornam documentos Mongoose.
- **Service locator:** Use case busca dependências globais em vez de recebê-las.
- **Eventos sem confiabilidade:** Supor que publicar depois de salvar resolve atomicidade.
- **DTO universal:** Mesmo objeto circula por HTTP, banco e domínio com campos sensíveis.

## Checklist de revisão arquitetural

- [ ] Domain não depende de Application, Express, Mongoose ou RabbitMQ?
- [ ] Entidades e value objects protegem invariantes?
- [ ] Input ports representam capacidades da aplicação, não endpoints?
- [ ] Output ports são definidos pelo consumidor interno, não por SDKs?
- [ ] Use cases recebem dependências por construtor e são testáveis sem I/O?
- [ ] Repositories não expõem documentos ou queries do ORM?
- [ ] Adaptadores HTTP, CLI e mensageria validam entradas sem duplicar regras?
- [ ] Eventos têm identidade e versionamento externo quando publicados?
- [ ] Consumo é idempotente e falhas têm política de recuperação?
- [ ] A persistência e a publicação têm estratégia explícita contra dual write?
- [ ] Bootstrap controla inicialização e fechamento de recursos?
- [ ] Senhas, hashes e segredos não aparecem em respostas ou logs?
- [ ] Testes de integração usam recursos descartáveis?
- [ ] Abstrações existem por necessidade e não por estética?

> [!sim] Regra central
>
> O núcleo define o que precisa e o que oferece; os adaptadores traduzem tecnologias para esses contratos. Se trocar o banco exige alterar a regra de domínio por causa de tipos do ORM, o isolamento foi violado.

---

> [!atencao] Escopo
>
> Os exemplos são ilustrativos, com os imports entre arquivos do projeto e as fixtures de teste omitidos. Não constituem uma aplicação completa, auditada ou pronta para produção.
