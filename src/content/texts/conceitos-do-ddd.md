## O vocabulário do DDD

O DDD tem duas partes. A **estratégica** decide onde cada modelo começa e termina. A **tática** dá as peças para escrever o modelo em código. A árvore mostra a parte tática de um contexto só, o de usuários.

### Parte estratégica

| Termo | O que é | Exemplo |
| --- | --- | --- |
| Domínio | O assunto que o sistema resolve | Uma loja on-line |
| Subdomínio | Uma parte desse assunto | Acesso, cobrança e entrega |
| Linguagem ubíqua | As palavras que o negócio e o código usam igual | "Bloquear usuário" vira `user.block()` |
| Bounded context | O limite em que cada palavra tem um só sentido | "Usuário" no acesso, "pagador" na cobrança |
| Mapa de contextos | Como os contextos conversam entre si | O acesso avisa a cobrança por um evento |

### Parte tática

| Peça | Pergunta que responde | Nesta árvore |
| --- | --- | --- |
| Entidade | Continua sendo a mesma quando os dados mudam? | `UserSession` |
| Value object | O que importa é só o valor? | `Email`, `Password`, `UserId` |
| Agregado | O que precisa estar correto em conjunto? | `User` e suas sessões |
| Evento de domínio | O que já aconteceu? | Usuário criado, ativado ou com e-mail trocado |
| Repositório | Como guardar e recuperar o agregado? | `UserRepository` |
| Serviço de domínio | Que regra não cabe em um agregado só? | E-mail único entre usuários |
| Fábrica | Como nasce um agregado válido? | `UserFactory` |

### As quatro camadas e a direção dos imports

| Camada | Papel | Pode importar |
| --- | --- | --- |
| `domain/` | As regras do negócio | Só o próprio domínio |
| `application/` | A sequência de cada operação | `domain/` |
| `infrastructure/` | Banco, mensagens e criptografia | `application/` e `domain/` |
| `presentation/` | Entrada e saída, como HTTP | `application/` |

O `user.module.ts` conhece todas, porque é ele que junta as peças. O filtro de erros também importa o domínio, para traduzir as falhas em respostas HTTP. É a mesma ideia da [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal): as setas apontam para dentro.

---

> [!atencao] Lacunas da árvore
>
> - **Mailer:** existe `mailer.port.ts`, mas não há token nem adaptador para ele. Os dois precisam ser criados quando alguém for enviar e-mails.
> - **Duas pastas `consumers/`:** uma em `infrastructure/messaging/` e outra em `presentation/`. A ficha de cada uma propõe uma divisão.
> - **Pastas vazias:** as fichas mostram um arquivo de exemplo quando ele é necessário para o código funcionar.

## src/ — o contexto de usuários

#### src/

Guarda os contextos da aplicação, um por pasta. Aqui só existe `users/`, e um segundo contexto, como `billing/`, entraria ao lado dele.

- **Responsabilidade e limites:** Separar os contextos. O que inicia a aplicação também fica aqui, mas não aparece na árvore.
- **Exemplo concreto:** O `app.module.ts` conecta o banco, liga os eventos e importa o módulo de usuários.
- **O que evitar:** Criar pastas `controllers/` e `services/` globais. Elas misturam os contextos de novo.

```ts app.module.ts
import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: typeOrmConfig }),
    EventEmitterModule.forRoot(),
    UserModule,
  ],
})
export class AppModule {}
```

```ts main.ts
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
```

#### users/

É o bounded context de usuários: tudo o que diz respeito a cadastro e acesso, da regra até o banco.

- **Responsabilidade e limites:** Ser dono do modelo de usuário. Outro contexto não importa as classes de dentro nem lê a tabela.
- **Exemplo concreto:** A cobrança guarda apenas o ID do usuário e reage ao evento de criação.
- **O que evitar:** Reaproveitar a classe `User` em todos os contextos. Ela acumula campos que só um deles usa.

#### users/user.module.ts

Monta o contexto: diz ao NestJS qual implementação atende cada contrato.

- **Responsabilidade e limites:** Ligar tokens a classes concretas e registrar controllers e handlers. Não tem regra de negócio.
- **Exemplo concreto:** Trocar bcrypt por outro algoritmo muda uma linha: o `useClass` de `HASHER`.
- **O que evitar:** Exportar o repositório para outros módulos. Isso abre o contexto e dribla o agregado.

O `UserDomainService` é criado por uma função porque o domínio não usa os decorators do NestJS.

```ts user.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  controllers: [UserController],
  providers: [
    CreateUserHandler,
    UpdateUserHandler,
    GetUserHandler,
    ActivateUserUseCase,
    UserFactory,
    { provide: USER_REPOSITORY, useClass: PostgresUserRepository },
    { provide: HASHER, useClass: BcryptHasherAdapter },
    { provide: EVENT_BUS, useClass: NestEventBusPublisher },
    {
      provide: UserDomainService,
      useFactory: (users: UserRepository) => new UserDomainService(users),
      inject: [USER_REPOSITORY],
    },
  ],
})
export class UserModule {}
```

## Domain — as regras do negócio

É a camada mais importante e a que menos depende das outras. Nada aqui conhece NestJS, banco ou HTTP, e por isso tudo pode ser testado em memória.

#### users/domain/

É o modelo do negócio em código. Quem lê esta pasta deve entender as regras sem saber qual é o banco.

- **Responsabilidade e limites:** Regras, estados possíveis e o que não pode acontecer.
- **Exemplo concreto:** "Usuário bloqueado não abre sessão" vale para a API, para uma fila e para um script.
- **O que evitar:** Importar decorators do NestJS, entidades do TypeORM ou códigos HTTP.

#### users/domain/aggregates/

Agregado é um grupo de objetos que precisa estar sempre correto em conjunto. Um deles, a **raiz**, é a única porta de entrada.

- **Responsabilidade e limites:** Proteger as regras do grupo. Quem está fora só fala com a raiz, e o agregado é salvo inteiro.
- **Exemplo concreto:** As sessões pertencem ao `User`. Ninguém cria uma sessão direto: é o usuário que decide se pode.
- **O que evitar:** Agregados enormes. Se duas partes não precisam estar corretas no mesmo instante, elas podem ser agregados separados, ligados pelo ID.

#### users/domain/aggregates/user.aggregate.ts

É a raiz do agregado. Cada método tem o nome de uma ação do negócio e confere as regras antes de mudar o estado.

- **Responsabilidade e limites:** Controlar status, e-mail e sessões, e registrar os eventos do que aconteceu.
- **Exemplo concreto:** `block()` muda o status e encerra todas as sessões na mesma operação. Não dá para fazer só metade.
- **O que evitar:** Setters públicos. Com `user.status = 'blocked'`, as sessões continuariam abertas.

O `create` é um usuário novo e gera evento. O `restore` só remonta quem já estava salvo, por isso não gera nada.

```ts user.aggregate.ts
export type UserStatus = 'pending' | 'active' | 'blocked';

export interface UserProps {
  id: UserId;
  name: string;
  email: Email;
  password: Password;
  status: UserStatus;
  sessions: UserSession[];
}

const MAX_ACTIVE_SESSIONS = 3;

export class User {
  private events: DomainEvent[] = [];

  private constructor(private readonly props: UserProps) {}

  static create(data: Pick<UserProps, 'id' | 'name' | 'email' | 'password'>): User {
    const user = new User({
      ...data,
      name: User.validName(data.name),
      status: 'pending',
      sessions: [],
    });
    user.events.push(new UserCreatedEvent(user.id.value, user.email.value));
    return user;
  }

  static restore(props: UserProps): User {
    return new User({ ...props });
  }

  get id() { return this.props.id; }
  get name() { return this.props.name; }
  get email() { return this.props.email; }
  get password() { return this.props.password; }
  get status() { return this.props.status; }
  get sessions(): readonly UserSession[] { return this.props.sessions; }

  rename(name: string): void {
    this.assertNotBlocked();
    this.props.name = User.validName(name);
  }

  changeEmail(email: Email): void {
    this.assertNotBlocked();
    if (this.email.equals(email)) return;
    const previous = this.email;
    this.props.email = email;
    this.events.push(new UserEmailChangedEvent(this.id.value, previous.value, email.value));
  }

  activate(): void {
    this.assertNotBlocked();
    if (this.status === 'active') return;
    this.props.status = 'active';
    this.events.push(new UserActivatedEvent(this.id.value));
  }

  block(now = new Date()): void {
    this.assertNotBlocked();
    this.props.status = 'blocked';
    this.sessions.forEach((session) => session.revoke(now));
  }

  openSession(now = new Date()): UserSession {
    this.assertNotBlocked();
    if (this.status !== 'active') {
      throw new DomainError('USER_NOT_ACTIVE', 'Ative o usuário antes de abrir uma sessão');
    }
    const active = this.sessions.filter((session) => session.isActive(now));
    if (active.length >= MAX_ACTIVE_SESSIONS) {
      throw new DomainError('TOO_MANY_SESSIONS', 'Limite de sessões ativas atingido');
    }
    const session = UserSession.open(now);
    this.props.sessions = [...active, session];
    return session;
  }

  /** Entrega os eventos registrados e esvazia a lista. */
  pullEvents(): DomainEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  private assertNotBlocked(): void {
    if (this.status === 'blocked') throw new UserAlreadyBlockedError();
  }

  private static validName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) throw new DomainError('INVALID_NAME', 'Informe o nome');
    return trimmed;
  }
}
```

#### users/domain/entities/

Entidade é um objeto que continua sendo o mesmo ainda que seus dados mudem. O que a define é o ID.

- **Responsabilidade e limites:** Guardar as entidades que vivem dentro do agregado. A raiz também é uma entidade, mas tem a própria pasta.
- **Exemplo concreto:** Uma sessão encerrada continua sendo a mesma sessão, agora com data de encerramento.
- **O que evitar:** Confundir com a entidade do TypeORM, que descreve uma tabela. Ela fica em `infrastructure/persistence/entities/`.

#### users/domain/entities/user-session.entity.ts

Representa um acesso aberto pelo usuário. Só existe dentro do agregado `User`.

- **Responsabilidade e limites:** Saber se ainda vale e se encerrar. Quem decide se ela pode ser aberta é o `User`.
- **Exemplo concreto:** Uma sessão deixa de valer depois de 7 dias ou quando é encerrada, o que vier primeiro.
- **O que evitar:** Criar um repositório só para sessões. O limite de sessões ativas deixaria de ser garantido.

```ts user-session.entity.ts
import { randomUUID } from 'node:crypto';

const DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export class UserSession {
  constructor(
    readonly id: string,
    readonly expiresAt: Date,
    private revoked: Date | null = null,
  ) {}

  static open(now: Date): UserSession {
    return new UserSession(randomUUID(), new Date(now.getTime() + DURATION_MS));
  }

  get revokedAt() { return this.revoked; }

  isActive(now: Date): boolean {
    return !this.revoked && now < this.expiresAt;
  }

  revoke(now: Date): void {
    this.revoked ??= now;
  }
}
```

#### users/domain/value-objects/

Value object é definido só pelo valor. Não tem ID, não muda depois de criado e só existe se for válido.

- **Responsabilidade e limites:** Conferir o valor na criação e comparar por igualdade.
- **Exemplo concreto:** Se uma função recebe um `Email`, ela não precisa conferir o formato de novo.
- **O que evitar:** Transformar toda string em classe. Vale a pena quando existe regra ou risco de trocar um valor por outro.

#### users/domain/value-objects/user-id.vo.ts

Identifica o usuário. Garante que o ID tem formato de UUID.

- **Responsabilidade e limites:** Gerar um ID novo ou validar um que veio de fora.
- **Exemplo concreto:** O ID nasce no domínio, antes de salvar. O evento de criação já pode levá-lo.
- **O que evitar:** Depender do número gerado pelo banco. O usuário só teria identidade depois do `INSERT`.

```ts user-id.vo.ts
import { randomUUID } from 'node:crypto';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export class UserId {
  private constructor(readonly value: string) {}

  static generate(): UserId {
    return new UserId(randomUUID());
  }

  static from(raw: string): UserId {
    if (!UUID.test(raw)) throw new DomainError('INVALID_USER_ID', 'ID de usuário inválido');
    return new UserId(raw.toLowerCase());
  }

  equals(other: UserId): boolean {
    return this.value === other.value;
  }
}
```

#### users/domain/value-objects/email.vo.ts

Representa um e-mail com formato aceito e já padronizado.

- **Responsabilidade e limites:** Tirar espaços, passar para minúsculas e recusar o que não parece um e-mail.
- **Exemplo concreto:** `Ana@Example.com` e `ana@example.com` viram o mesmo valor, e a comparação dá igual.
- **O que evitar:** Tratar formato válido como prova de que a caixa existe. Isso só se confirma enviando uma mensagem.

```ts email.vo.ts
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const value = raw.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new InvalidEmailError();
    return new Email(value);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
```

#### users/domain/value-objects/password.vo.ts

Guarda o hash da senha, nunca o texto digitado. Também define o que é uma senha aceitável.

- **Responsabilidade e limites:** Dizer a regra da senha e carregar o hash pronto. Quem calcula o hash é um adaptador.
- **Exemplo concreto:** Se alguém registrar o usuário inteiro em um log em JSON, o `toJSON` mostra `[oculta]` no lugar do hash.
- **O que evitar:** Criar um `Password` com a senha em texto puro.

```ts password.vo.ts
const MIN_LENGTH = 12;

export class Password {
  private constructor(readonly hash: string) {}

  static assertStrong(plain: string): void {
    if (plain.length < MIN_LENGTH) {
      throw new DomainError('WEAK_PASSWORD', `A senha precisa de pelo menos ${MIN_LENGTH} caracteres`);
    }
  }

  static fromHash(hash: string): Password {
    if (!hash) throw new DomainError('INVALID_PASSWORD_HASH', 'Hash de senha ausente');
    return new Password(hash);
  }

  toJSON(): string {
    return '[oculta]';
  }
}
```

#### users/domain/events/

Eventos de domínio contam algo que já aconteceu no negócio. Por isso o nome fica no passado.

- **Responsabilidade e limites:** Levar o mínimo para quem vai reagir: quem, o quê e quando.
- **Exemplo concreto:** O contexto de cobrança pode reagir à criação do usuário sem que o cadastro saiba que ele existe.
- **O que evitar:** Nomes de ordem, como `SendWelcomeEmail`. Isso é um comando, não um fato.

Os três eventos partem da mesma base:

```ts domain-event.ts
import { randomUUID } from 'node:crypto';

export abstract class DomainEvent {
  abstract readonly name: string;
  readonly eventId = randomUUID();
  readonly occurredAt = new Date();
}
```

#### users/domain/events/user-created.event.ts

Avisa que um usuário foi criado.

- **Responsabilidade e limites:** Levar o ID e o e-mail.
- **Exemplo concreto:** Serve para enviar as boas-vindas ou criar o cadastro de cobrança.
- **O que evitar:** Incluir a senha ou o hash. Eventos costumam parar em filas e logs.

```ts user-created.event.ts
export class UserCreatedEvent extends DomainEvent {
  readonly name = 'user.created';

  constructor(readonly userId: string, readonly email: string) {
    super();
  }
}
```

#### users/domain/events/user-activated.event.ts

Avisa que o usuário passou de pendente para ativo.

- **Responsabilidade e limites:** Levar só o ID. Quem precisar de mais dados pode consultar.
- **Exemplo concreto:** Ativar duas vezes não gera dois eventos: o agregado ignora a segunda chamada.
- **O que evitar:** Um evento genérico, como `UserUpdated`. Quem recebe teria de descobrir o que mudou.

```ts user-activated.event.ts
export class UserActivatedEvent extends DomainEvent {
  readonly name = 'user.activated';

  constructor(readonly userId: string) {
    super();
  }
}
```

#### users/domain/events/user-email-changed.event.ts

Avisa que o e-mail mudou e leva o antigo e o novo.

- **Responsabilidade e limites:** Permitir que alguém reaja sem consultar o banco, onde o valor antigo já não existe.
- **Exemplo concreto:** Avisar o endereço antigo sobre a troca, para o dono perceber se não foi ele.
- **O que evitar:** Gerar o evento quando o e-mail informado é igual ao atual.

```ts user-email-changed.event.ts
export class UserEmailChangedEvent extends DomainEvent {
  readonly name = 'user.email-changed';

  constructor(
    readonly userId: string,
    readonly previousEmail: string,
    readonly currentEmail: string,
  ) {
    super();
  }
}
```

#### users/domain/repositories/

Contém os contratos para guardar e recuperar agregados. Existe um repositório por agregado, não um por tabela.

- **Responsabilidade e limites:** Falar a língua do domínio: recebe e devolve `User`, nunca linhas do banco.
- **Exemplo concreto:** Nos testes, um repositório em memória cumpre o mesmo contrato.
- **O que evitar:** Métodos genéricos, como `query(sql)`, que deixam o banco vazar para dentro do domínio.

#### users/domain/repositories/user.repository.ts

É o contrato do repositório de usuários. A implementação fica na infraestrutura.

- **Responsabilidade e limites:** Buscar por ID, buscar por e-mail e salvar o agregado inteiro.
- **Exemplo concreto:** `save` serve para criar e para atualizar. Quem chama não precisa saber qual dos dois será.
- **O que evitar:** Um método para cada campo, como `updateEmail`. Ele mudaria o dado sem passar pelas regras do agregado.

```ts user.repository.ts
export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  save(user: User): Promise<void>;
}
```

#### users/domain/services/

Serviços de domínio guardam regras que não pertencem a um agregado só.

- **Responsabilidade e limites:** Só regra de negócio, sem sequência de operação nem tecnologia.
- **Exemplo concreto:** Um `User` não tem como saber se outro já usa o mesmo e-mail.
- **O que evitar:** Levar para cá o que o agregado poderia fazer. O `User` viraria só um conjunto de dados.

#### users/domain/services/user-domain.service.ts

Garante que um e-mail pertence a um usuário só.

- **Responsabilidade e limites:** Consultar o repositório pelo contrato e recusar o e-mail já usado por outra pessoa.
- **Exemplo concreto:** Ao editar, o dono atual do e-mail é ignorado. Salvar sem mudar nada não dá erro.
- **O que evitar:** Confiar só nesta consulta. Dois cadastros simultâneos podem passar por ela, e quem impede a duplicata é o índice único do banco.

```ts user-domain.service.ts
export class UserDomainService {
  constructor(private readonly users: UserRepository) {}

  async assertEmailAvailable(email: Email, owner?: UserId): Promise<void> {
    const found = await this.users.findByEmail(email);
    if (found && !(owner && found.id.equals(owner))) {
      throw new DomainError('EMAIL_TAKEN', 'E-mail já cadastrado');
    }
  }
}
```

#### users/domain/factories/

Fábricas concentram a montagem de um agregado novo quando ela tem mais de um passo.

- **Responsabilidade e limites:** Devolver um agregado pronto e válido, ou falhar.
- **Exemplo concreto:** Quem cria o usuário informa nome, e-mail e hash. O ID é problema da fábrica.
- **O que evitar:** Criar uma fábrica que só repassa os dados para o construtor. Nesse caso, o método `create` do agregado basta.

#### users/domain/factories/user.factory.ts

Cria um usuário novo: gera o ID e chama `User.create`.

- **Responsabilidade e limites:** Só usuários novos. Remontar um que já existe é tarefa do mapper de persistência, com `User.restore`.
- **Exemplo concreto:** Cadastro pela API e importação de planilha podem usar a mesma fábrica.
- **O que evitar:** Consultar o banco ou calcular o hash aqui.

```ts user.factory.ts
export class UserFactory {
  create(data: { name: string; email: Email; password: Password }): User {
    return User.create({ id: UserId.generate(), ...data });
  }
}
```

#### users/domain/errors/

Erros de domínio dizem qual regra foi quebrada, com as palavras do negócio.

- **Responsabilidade e limites:** Ter um código estável, para o programa, e uma mensagem, para a pessoa.
- **Exemplo concreto:** `EMAIL_TAKEN` vira 409 no HTTP e poderia virar outra coisa em uma fila. O domínio não decide isso.
- **O que evitar:** Lançar `HttpException` ou comparar o texto da mensagem para saber o que houve.

Todos partem desta base. Uma regra só ganha classe própria quando alguém precisa tratá-la de forma diferente.

```ts domain.error.ts
export class DomainError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
    this.name = new.target.name;
  }
}
```

#### users/domain/errors/invalid-email.error.ts

Avisa que o texto informado não tem formato de e-mail.

- **Responsabilidade e limites:** Ser lançado pelo `Email`, no único lugar que conhece essa regra.
- **Exemplo concreto:** `Email.create('ana')` lança este erro, venha o dado da API ou de um script.
- **O que evitar:** Repetir na mensagem o valor recebido. Ele pode ir parar em logs.

```ts invalid-email.error.ts
export class InvalidEmailError extends DomainError {
  constructor() {
    super('INVALID_EMAIL', 'E-mail inválido');
  }
}
```

#### users/domain/errors/user-already-blocked.error.ts

Avisa que a ação não é permitida porque o usuário já está bloqueado.

- **Responsabilidade e limites:** Ser lançado pelo agregado em qualquer mudança feita depois do bloqueio.
- **Exemplo concreto:** Bloquear duas vezes ou trocar o e-mail de um bloqueado resulta no mesmo erro.
- **O que evitar:** Conferir o bloqueio no controller. A regra ficaria de fora nas outras entradas.

```ts user-already-blocked.error.ts
export class UserAlreadyBlockedError extends DomainError {
  constructor() {
    super('USER_ALREADY_BLOCKED', 'O usuário já está bloqueado');
  }
}
```

## Application — a sequência de cada operação

A aplicação coordena: busca o agregado, chama o método certo, salva e publica os eventos. Se um `if` aqui fala de regra de negócio, ele provavelmente pertence ao domínio.

#### users/application/

Traduz a intenção de alguém em uma sequência de passos.

- **Responsabilidade e limites:** Comandos, consultas, contratos com o exterior e os dados que entram e saem.
- **Exemplo concreto:** Criar um usuário é conferir, gerar o hash, montar, salvar e avisar, nessa ordem.
- **O que evitar:** Importar TypeORM ou Express. A camada usa `@Injectable` e `@Inject` do NestJS, uma concessão comum para não escrever a montagem à mão.

#### users/application/commands/

Comandos mudam alguma coisa no sistema. Cada um tem a própria pasta, com o pedido e quem o executa.

- **Responsabilidade e limites:** Uma intenção por pasta, com nome de ação.
- **Exemplo concreto:** Para bloquear um usuário, basta criar `block-user/`. Nada do que existe precisa mudar.
- **O que evitar:** Devolver o usuário completo. O comando devolve no máximo o ID, e quem quiser os dados faz uma consulta.

#### users/application/commands/create-user/

Reúne o que é preciso para cadastrar um usuário.

- **Responsabilidade e limites:** O comando leva os dados, e o handler executa.
- **Exemplo concreto:** Quem procura "como se cria um usuário" abre uma pasta e encontra tudo.
- **O que evitar:** Importar o handler de outro comando. O que é comum vai para o domínio.

#### users/application/commands/create-user/create-user.command.ts

É o pedido de cadastro: só dados, sem comportamento.

- **Responsabilidade e limites:** Levar o que a operação precisa, com tipos simples.
- **Exemplo concreto:** O controller e um consumidor de fila montam o mesmo comando.
- **O que evitar:** Registrar o comando em log. Ele carrega a senha digitada.

```ts create-user.command.ts
export class CreateUserCommand {
  constructor(
    readonly name: string,
    readonly email: string,
    readonly password: string,
  ) {}
}
```

#### users/application/commands/create-user/create-user.handler.ts

Executa o cadastro. Dá para ler o arquivo como uma lista de passos.

- **Responsabilidade e limites:** Definir a ordem. As regras estão em `Password`, `Email`, `UserDomainService` e `User`.
- **Exemplo concreto:** O hash, que é lento, só é calculado depois que a senha e o e-mail foram aceitos.
- **O que evitar:** Publicar os eventos antes de salvar. Se o banco falhar, o aviso já saiu.

```ts create-user.handler.ts
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CreateUserHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(HASHER) private readonly hasher: Hasher,
    @Inject(EVENT_BUS) private readonly events: EventBus,
    private readonly userDomain: UserDomainService,
    private readonly factory: UserFactory,
  ) {}

  async execute(command: CreateUserCommand): Promise<string> {
    Password.assertStrong(command.password);
    const email = Email.create(command.email);
    await this.userDomain.assertEmailAvailable(email);

    const password = Password.fromHash(await this.hasher.hash(command.password));
    const user = this.factory.create({ name: command.name, email, password });

    await this.users.save(user);
    await this.events.publish(user.pullEvents());
    return user.id.value;
  }
}
```

#### users/application/commands/update-user/

Reúne o que é preciso para editar nome e e-mail.

- **Responsabilidade e limites:** Editar o cadastro. Bloquear e ativar são outras intenções, com outras regras.
- **Exemplo concreto:** Quem quer só trocar o nome manda só o nome.
- **O que evitar:** Deixar este comando virar um "salvar qualquer campo". Cada ação importante merece o próprio nome.

#### users/application/commands/update-user/update-user.command.ts

É o pedido de edição. Só o ID é obrigatório.

- **Responsabilidade e limites:** Dizer quem será editado e o que muda.
- **Exemplo concreto:** Um campo ausente significa "não mexer".
- **O que evitar:** Aceitar o status aqui. Ele permitiria bloquear alguém sem encerrar as sessões.

```ts update-user.command.ts
export class UpdateUserCommand {
  constructor(
    readonly userId: string,
    readonly changes: { name?: string; email?: string },
  ) {}
}
```

#### users/application/commands/update-user/update-user.handler.ts

Busca o usuário, pede as mudanças ao agregado e salva.

- **Responsabilidade e limites:** Seguir o ciclo dos comandos de edição: buscar, agir, salvar e avisar.
- **Exemplo concreto:** Se o usuário estiver bloqueado, quem recusa é o agregado. O handler nem confere.
- **O que evitar:** Atualizar direto no banco para economizar uma busca. As regras seriam puladas.

```ts update-user.handler.ts
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class UpdateUserHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EVENT_BUS) private readonly events: EventBus,
    private readonly userDomain: UserDomainService,
  ) {}

  async execute({ userId, changes }: UpdateUserCommand): Promise<void> {
    const id = UserId.from(userId);
    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundError();

    if (changes.name !== undefined) user.rename(changes.name);
    if (changes.email !== undefined) {
      const email = Email.create(changes.email);
      await this.userDomain.assertEmailAvailable(email, id);
      user.changeEmail(email);
    }

    await this.users.save(user);
    await this.events.publish(user.pullEvents());
  }
}
```

#### users/application/queries/

Consultas leem e não mudam nada. Ficam separadas dos comandos porque costumam ter necessidades diferentes.

- **Responsabilidade e limites:** Devolver dados prontos para uso, sem efeito colateral.
- **Exemplo concreto:** Uma listagem com filtros pode ler direto do banco, sem montar agregados.
- **O que evitar:** Achar que essa separação exige dois bancos. Aqui ela é só de código.

#### users/application/queries/get-user/

Reúne o que é preciso para consultar um usuário pelo ID.

- **Responsabilidade e limites:** Um pedido e quem responde a ele.
- **Exemplo concreto:** Uma busca por nome seria outra pasta, como `search-users/`.
- **O que evitar:** Uma consulta única com dezenas de filtros opcionais.

#### users/application/queries/get-user/get-user.query.ts

É a pergunta: qual usuário?

- **Responsabilidade e limites:** Levar só o que identifica a resposta.
- **Exemplo concreto:** `new GetUserQuery(id)`.
- **O que evitar:** Passar o objeto de requisição do HTTP para dentro da aplicação.

```ts get-user.query.ts
export class GetUserQuery {
  constructor(readonly userId: string) {}
}
```

#### users/application/queries/get-user/get-user.handler.ts

Busca o usuário e devolve um DTO, sem expor o agregado.

- **Responsabilidade e limites:** Ler, converter e avisar quando não encontra.
- **Exemplo concreto:** O hash da senha existe no agregado, mas não existe no `UserDto`. Não há como ele escapar por aqui.
- **O que evitar:** Devolver o `User`. Quem recebe poderia chamar `block()` no meio de uma leitura.

```ts get-user.handler.ts
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class GetUserHandler {
  constructor(@Inject(USER_REPOSITORY) private readonly users: UserRepository) {}

  async execute(query: GetUserQuery): Promise<UserDto> {
    const user = await this.users.findById(UserId.from(query.userId));
    if (!user) throw new UserNotFoundError();
    return toUserDto(user);
  }
}
```

#### users/application/use-cases/

Um handler já é um caso de uso. Esta pasta fica para operações que não seguem o par comando e handler.

- **Responsabilidade e limites:** Combine com a equipe o que entra aqui. Uma opção é deixar os processos simples ou os que juntam vários passos.
- **Exemplo concreto:** Ativar um usuário só precisa do ID, então dispensa uma classe de comando.
- **O que evitar:** Ter a mesma operação nas duas pastas. Se a equipe usa handlers para tudo, apague esta.

```ts activate-user.use-case.ts
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ActivateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EVENT_BUS) private readonly events: EventBus,
  ) {}

  async execute(userId: string): Promise<void> {
    const user = await this.users.findById(UserId.from(userId));
    if (!user) throw new UserNotFoundError();
    user.activate();
    await this.users.save(user);
    await this.events.publish(user.pullEvents());
  }
}
```

#### users/application/mappers/

Convertem o agregado no DTO que a aplicação devolve.

- **Responsabilidade e limites:** Escolher, campo por campo, o que pode sair.
- **Exemplo concreto:** Um campo novo no agregado não aparece na resposta até alguém incluí-lo aqui.
- **O que evitar:** Copiar tudo com `{ ...user }`. Um dado sensível sairia junto.

```ts user-dto.mapper.ts
export function toUserDto(user: User): UserDto {
  return { id: user.id.value, name: user.name, email: user.email.value, status: user.status };
}
```

#### users/application/ports/

São os contratos do que a aplicação precisa de fora. A infraestrutura os cumpre.

- **Responsabilidade e limites:** Descrever a necessidade, sem citar a ferramenta.
- **Exemplo concreto:** O handler pede um hash. Se é bcrypt ou Argon2, ele não sabe.
- **O que evitar:** Copiar a interface de uma biblioteca. A porta ficaria presa a ela.

O contrato do repositório fica no domínio porque guardar agregados faz parte do modelo. Estes aqui são apoio técnico.

#### users/application/ports/hasher.port.ts

É o contrato para gerar e conferir o hash de uma senha.

- **Responsabilidade e limites:** Duas operações, sem falar em custo ou salt.
- **Exemplo concreto:** O cadastro usa `hash`. Um futuro login usaria `compare`.
- **O que evitar:** Chamar isso de criptografia reversível. Do hash não se volta para a senha.

```ts hasher.port.ts
export interface Hasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
```

#### users/application/ports/event-bus.port.ts

É o contrato para avisar o resto do sistema sobre o que aconteceu.

- **Responsabilidade e limites:** Receber os eventos do agregado e entregá-los a quem estiver ouvindo.
- **Exemplo concreto:** Hoje a entrega é dentro do processo. Trocar por RabbitMQ muda o adaptador, não os handlers.
- **O que evitar:** Colocar nome de fila ou de tópico no contrato.

```ts event-bus.port.ts
export interface EventBus {
  publish(events: readonly DomainEvent[]): Promise<void>;
}
```

#### users/application/ports/mailer.port.ts

É o contrato para enviar e-mails do contexto de usuários.

- **Responsabilidade e limites:** Falar da mensagem do negócio, não de SMTP.
- **Exemplo concreto:** Quem reage ao `UserCreatedEvent` chamaria `sendWelcome`.
- **O que evitar:** Enviar o e-mail dentro do cadastro. Um servidor de e-mail fora do ar impediria a criação do usuário.

A árvore ainda não tem token nem adaptador para esta porta, por isso o módulo não a registra.

```ts mailer.port.ts
export interface Mailer {
  sendWelcome(email: string, name: string): Promise<void>;
}
```

#### users/application/tokens/

Tokens são os nomes que o NestJS usa para encontrar a implementação de uma interface.

- **Responsabilidade e limites:** Um token para cada contrato que será injetado.
- **Exemplo concreto:** Interfaces do TypeScript somem depois de compilar. Sem o token, o NestJS não teria o que procurar.
- **O que evitar:** Usar textos soltos, como `'repo'`. Dois módulos podem escolher o mesmo nome.

#### users/application/tokens/user-repository.token.ts

Identifica o contrato `UserRepository`.

- **Responsabilidade e limites:** Só o nome. A ligação com o PostgreSQL está no `user.module.ts`.
- **Exemplo concreto:** Em um teste, o mesmo token pode apontar para um repositório em memória.
- **O que evitar:** Colocá-lo no domínio. Injeção é assunto de quem monta a aplicação.

```ts user-repository.token.ts
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
```

#### users/application/tokens/hasher.token.ts

Identifica o contrato `Hasher`.

- **Responsabilidade e limites:** Ligar quem pede o hash a quem sabe calculá-lo.
- **Exemplo concreto:** `@Inject(HASHER)` no construtor do handler de cadastro.
- **O que evitar:** Injetar `BcryptHasherAdapter` direto. A aplicação passaria a importar a infraestrutura.

```ts hasher.token.ts
export const HASHER = Symbol('HASHER');
```

#### users/application/tokens/event-bus.token.ts

Identifica o contrato `EventBus`.

- **Responsabilidade e limites:** Ligar os handlers ao publicador de eventos.
- **Exemplo concreto:** Um teste pode registrar um publicador falso, que só guarda os eventos recebidos.
- **O que evitar:** Criar um segundo `Symbol` com o mesmo texto em outro arquivo. Cada `Symbol` é único, e os dois não seriam iguais.

```ts event-bus.token.ts
export const EVENT_BUS = Symbol('EVENT_BUS');
```

#### users/application/errors/

Guarda as falhas da operação que não são uma regra de negócio quebrada.

- **Responsabilidade e limites:** Situações como "não encontrei o que você pediu".
- **Exemplo concreto:** Um ID válido, mas sem usuário, não quebra regra nenhuma. O pedido só não pode ser atendido.
- **O que evitar:** Devolver `null` e deixar cada controller decidir o que fazer.

```ts user-not-found.error.ts
export class UserNotFoundError extends Error {
  readonly code = 'USER_NOT_FOUND';

  constructor() {
    super('Usuário não encontrado');
    this.name = 'UserNotFoundError';
  }
}
```

#### users/application/dtos/

Definem os dados que a aplicação devolve, em formato simples.

- **Responsabilidade e limites:** Só dados, sem método e sem decorator.
- **Exemplo concreto:** O mesmo `UserDto` serve para a API e para um relatório.
- **O que evitar:** Confundir com os DTOs de `presentation/http/dtos/`, que descrevem o formato do HTTP.

```ts user.dto.ts
export interface UserDto {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
}
```

## Infrastructure — a tecnologia que atende aos contratos

Aqui ficam as respostas para "com o quê?": PostgreSQL, bcrypt, eventos. Tudo cumpre um contrato definido no domínio ou na aplicação.

#### users/infrastructure/

Implementa os contratos com ferramentas de verdade.

- **Responsabilidade e limites:** Banco, mensagens, hash e a tradução das falhas técnicas.
- **Exemplo concreto:** Trocar o TypeORM por outra biblioteca mexe só nesta pasta e no módulo.
- **O que evitar:** Decidir regra de negócio aqui, como recusar um usuário bloqueado em uma consulta.

#### users/infrastructure/persistence/

Cuida de gravar e ler os agregados.

- **Responsabilidade e limites:** O formato da tabela, a conversão e as consultas.
- **Exemplo concreto:** O usuário e as sessões são gravados juntos, porque formam um agregado só.
- **O que evitar:** Adaptar o domínio ao banco. Quem se adapta é esta camada.

#### users/infrastructure/persistence/entities/

São as classes que descrevem as tabelas para o TypeORM.

- **Responsabilidade e limites:** Nome de tabela, colunas, tipos e índices.
- **Exemplo concreto:** Um campo só do banco, como `updated_at`, existe aqui e não no domínio.
- **O que evitar:** Usar esta classe no resto do sistema. Apesar do nome, ela não é a entidade do domínio.

#### users/infrastructure/persistence/entities/user.orm-entity.ts

Descreve a tabela `users`.

- **Responsabilidade e limites:** Representar uma linha. Não tem regra nem método.
- **Exemplo concreto:** As sessões ficam em uma coluna `jsonb`, e o agregado inteiro é gravado de uma vez.
- **O que evitar:** Ligar `synchronize: true` em produção. Quem muda a tabela são as migrations.

```ts user.orm-entity.ts
import { Column, Entity, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';

export interface SessionRow {
  id: string;
  expiresAt: string;
  revokedAt: string | null;
}

@Entity('users')
@Unique('uq_users_email', ['email'])
export class UserOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('varchar', { length: 120 })
  name!: string;

  @Column('varchar', { length: 254 })
  email!: string;

  @Column('varchar', { name: 'password_hash', length: 100 })
  passwordHash!: string;

  @Column('varchar', { length: 20 })
  status!: string;

  @Column('jsonb', { default: () => "'[]'" })
  sessions!: SessionRow[];

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
```

#### users/infrastructure/persistence/mappers/

Convertem entre o agregado e a linha da tabela, nos dois sentidos.

- **Responsabilidade e limites:** Só tradução. Não consultam nem gravam.
- **Exemplo concreto:** Datas viram texto dentro do `jsonb` e voltam a ser `Date` na leitura.
- **O que evitar:** Reaproveitar o mapper da aplicação. Ele descarta o hash, que aqui precisa ser salvo.

#### users/infrastructure/persistence/mappers/user-persistence.mapper.ts

Desmonta o `User` para gravar e o remonta ao ler.

- **Responsabilidade e limites:** Usar `User.restore`, que não gera eventos.
- **Exemplo concreto:** Com `User.create` na leitura, cada consulta anunciaria um usuário novo.
- **O que evitar:** Ignorar um dado inválido vindo do banco. Os value objects acusam o problema na hora.

```ts user-persistence.mapper.ts
export function toRow(user: User): Omit<UserOrmEntity, 'updatedAt'> {
  return {
    id: user.id.value,
    name: user.name,
    email: user.email.value,
    passwordHash: user.password.hash,
    status: user.status,
    sessions: user.sessions.map((session) => ({
      id: session.id,
      expiresAt: session.expiresAt.toISOString(),
      revokedAt: session.revokedAt?.toISOString() ?? null,
    })),
  };
}

export function toUser(row: UserOrmEntity): User {
  return User.restore({
    id: UserId.from(row.id),
    name: row.name,
    email: Email.create(row.email),
    password: Password.fromHash(row.passwordHash),
    status: row.status as UserStatus,
    sessions: row.sessions.map(
      ({ id, expiresAt, revokedAt }) =>
        new UserSession(id, new Date(expiresAt), revokedAt ? new Date(revokedAt) : null),
    ),
  });
}
```

#### users/infrastructure/persistence/repositories/

Contém as implementações dos contratos de repositório.

- **Responsabilidade e limites:** Falar com o banco e devolver agregados.
- **Exemplo concreto:** O nome diz a tecnologia: `postgres-user.repository.ts`.
- **O que evitar:** Devolver a entidade do TypeORM para quem chamou.

#### users/infrastructure/persistence/repositories/postgres-user.repository.ts

Cumpre o contrato `UserRepository` com PostgreSQL e TypeORM.

- **Responsabilidade e limites:** Buscar, salvar e traduzir a falha de e-mail repetido.
- **Exemplo concreto:** Em dois cadastros simultâneos, o banco recusa o segundo, e a pessoa recebe "E-mail já cadastrado" em vez de um erro técnico.
- **O que evitar:** Tratar toda falha do banco como e-mail repetido. As outras devem seguir adiante.

```ts postgres-user.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class PostgresUserRepository implements UserRepository {
  constructor(@InjectRepository(UserOrmEntity) private readonly rows: Repository<UserOrmEntity>) {}

  async findById(id: UserId): Promise<User | null> {
    const row = await this.rows.findOneBy({ id: id.value });
    return row && toUser(row);
  }

  async findByEmail(email: Email): Promise<User | null> {
    const row = await this.rows.findOneBy({ email: email.value });
    return row && toUser(row);
  }

  async save(user: User): Promise<void> {
    try {
      await this.rows.save(toRow(user));
    } catch (error) {
      if (isUniqueViolation(error, 'uq_users_email')) {
        throw new DomainError('EMAIL_TAKEN', 'E-mail já cadastrado');
      }
      throw error;
    }
  }
}
```

#### users/infrastructure/messaging/

Cuida da entrega e do recebimento de mensagens.

- **Responsabilidade e limites:** Conexão, formato das mensagens e novas tentativas.
- **Exemplo concreto:** Trocar eventos em memória por RabbitMQ acontece dentro desta pasta.
- **O que evitar:** Decidir aqui o que fazer com a mensagem. Isso é da aplicação.

#### users/infrastructure/messaging/publishers/

Cumprem o contrato `EventBus` e entregam os eventos.

- **Responsabilidade e limites:** Levar o evento do agregado até quem está ouvindo.
- **Exemplo concreto:** Este usa o emissor do NestJS, que funciona dentro de um único processo.
- **O que evitar:** Usar entrega em memória para avisar outro serviço. Se o processo cair, o evento se perde.

```ts nest-event-bus.publisher.ts
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class NestEventBusPublisher implements EventBus {
  constructor(private readonly emitter: EventEmitter2) {}

  async publish(events: readonly DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.emitter.emitAsync(event.name, event);
    }
  }
}
```

#### users/infrastructure/messaging/consumers/

Cuida da parte técnica de receber mensagens: conectar, confirmar o recebimento e tentar de novo.

- **Responsabilidade e limites:** Falar com o broker e entregar a mensagem já lida para `presentation/consumers/`.
- **Exemplo concreto:** Confirmar a mensagem só depois que o comando terminou, para não perdê-la em uma queda.
- **O que evitar:** Manter as duas pastas sem uma diferença clara. Em projetos pequenos, uma basta.

#### users/infrastructure/messaging/mappers/

Convertem o evento de domínio na mensagem que sai do contexto.

- **Responsabilidade e limites:** Definir o contrato público, com versão no nome.
- **Exemplo concreto:** Dá para renomear um campo da classe do evento sem quebrar quem consome a mensagem.
- **O que evitar:** Enviar a classe do evento como está. Toda mudança interna viraria uma quebra para os outros.

```ts user-created-message.mapper.ts
export function toUserCreatedMessage(event: UserCreatedEvent) {
  return {
    type: 'user.created.v1',
    eventId: event.eventId,
    occurredAt: event.occurredAt.toISOString(),
    data: { userId: event.userId, email: event.email },
  };
}
```

#### users/infrastructure/security/

Reúne o que é técnico em segurança, como o cálculo de hash.

- **Responsabilidade e limites:** Cumprir contratos com bibliotecas conhecidas.
- **Exemplo concreto:** Um gerador de tokens de acesso ficaria aqui, atrás de uma porta própria.
- **O que evitar:** Inventar um algoritmo de hash.

#### users/infrastructure/security/bcrypt-hasher.adapter.ts

Cumpre o contrato `Hasher` com bcrypt.

- **Responsabilidade e limites:** Definir o custo e lidar com o limite da biblioteca.
- **Exemplo concreto:** O bcrypt só considera os primeiros 72 bytes. Recusar senhas maiores evita que duas senhas diferentes sejam aceitas como iguais.
- **O que evitar:** Copiar o custo 12 sem medir. Ele define quanto tempo cada cadastro gasta de processador.

```ts bcrypt-hasher.adapter.ts
import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcrypt';

const COST = 12;
const MAX_BYTES = 72;

@Injectable()
export class BcryptHasherAdapter implements Hasher {
  async hash(plain: string): Promise<string> {
    if (Buffer.byteLength(plain) > MAX_BYTES) {
      throw new DomainError('PASSWORD_TOO_LONG', 'A senha é longa demais');
    }
    return hash(plain, COST);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return Buffer.byteLength(plain) <= MAX_BYTES && compare(plain, hashed);
  }
}
```

#### users/infrastructure/database/

Guarda o que prepara o banco: a conexão e as mudanças de estrutura.

- **Responsabilidade e limites:** Configurar e evoluir o banco. As consultas ficam em `persistence/`.
- **Exemplo concreto:** Com vários contextos no mesmo banco, a conexão costuma subir para fora de `users/`.
- **O que evitar:** Abrir uma conexão por requisição.

#### users/infrastructure/database/migrations/

São os passos que criam e alteram as tabelas, em ordem e com volta.

- **Responsabilidade e limites:** Cada arquivo faz uma mudança e sabe desfazê-la.
- **Exemplo concreto:** O número no nome é a data em milissegundos, e o TypeORM executa por essa ordem.
- **O que evitar:** Editar uma migration que já rodou em produção. Crie outra.

```ts 1766448000000-create-users.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1766448000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY,
        name varchar(120) NOT NULL,
        email varchar(254) NOT NULL CONSTRAINT uq_users_email UNIQUE,
        password_hash varchar(100) NOT NULL,
        status varchar(20) NOT NULL,
        sessions jsonb NOT NULL DEFAULT '[]',
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE users');
  }
}
```

#### users/infrastructure/database/configs/

Monta as opções de conexão a partir das variáveis de ambiente.

- **Responsabilidade e limites:** Ler, conferir e falhar cedo se faltar alguma coisa.
- **Exemplo concreto:** Sem `DATABASE_URL`, a aplicação nem sobe, e a mensagem diz o motivo.
- **O que evitar:** Deixar senha no código ou um endereço de produção como padrão.

O `migrationsRun` aplica as migrations ao iniciar. Com várias cópias da aplicação no ar, prefira rodá-las em um passo separado da publicação.

```ts typeorm.config.ts
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function typeOrmConfig(): TypeOrmModuleOptions {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Defina DATABASE_URL');
  return {
    type: 'postgres',
    url,
    entities: [UserOrmEntity],
    migrations: [CreateUsers1766448000000],
    migrationsRun: true,
    synchronize: false,
  };
}
```

#### users/infrastructure/errors/

Reconhece falhas técnicas, para o resto do código não lidar com códigos do banco.

- **Responsabilidade e limites:** Dar nome a erros da ferramenta.
- **Exemplo concreto:** `23505` é o código do PostgreSQL para valor repetido em um índice único.
- **O que evitar:** Mostrar a mensagem do banco para quem usa a API. Ela revela nomes de tabelas e colunas.

```ts unique-violation.ts
import { QueryFailedError } from 'typeorm';

export function isUniqueViolation(error: unknown, constraint: string): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const cause = error.driverError as { code?: string; constraint?: string };
  return cause.code === '23505' && cause.constraint === constraint;
}
```

## Presentation — a entrada e a saída

É a camada que fala com quem está de fora. Ela recebe um pedido, transforma em comando ou consulta e traduz a resposta.

#### users/presentation/

Reúne as formas de chegar até a aplicação.

- **Responsabilidade e limites:** Conferir o formato, chamar a aplicação e montar a resposta.
- **Exemplo concreto:** Uma API GraphQL entraria ao lado de `http/`, usando os mesmos handlers.
- **O que evitar:** Regra de negócio. Ela não valeria para as outras entradas.

#### users/presentation/http/

Trata tudo o que é próprio do HTTP: rotas, status, JSON e cabeçalhos.

- **Responsabilidade e limites:** Fazer a ponte entre a requisição e a aplicação.
- **Exemplo concreto:** O número 409 só aparece nesta pasta.
- **O que evitar:** Passar o `Request` do Express para dentro dos handlers.

#### users/presentation/http/controllers/

Recebem a requisição e a encaminham.

- **Responsabilidade e limites:** Métodos curtos: montar o pedido, executar e responder.
- **Exemplo concreto:** Se um método tem mais de um `if`, algo ali provavelmente é da aplicação ou do domínio.
- **O que evitar:** Injetar o repositório no controller.

#### users/presentation/http/controllers/user.controller.ts

Expõe as rotas de usuário.

- **Responsabilidade e limites:** Transformar o corpo da requisição em comando e o resultado em resposta.
- **Exemplo concreto:** `POST /users` devolve 201 com o ID. Os dados completos vêm de `GET /users/:id`.
- **O que evitar:** Publicar estas rotas como estão. O exemplo não tem autenticação, que entraria com um guard.

```ts user.controller.ts
import {
  Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, UseFilters, UsePipes, ValidationPipe,
} from '@nestjs/common';

@Controller('users')
@UseFilters(DomainErrorFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
export class UserController {
  constructor(
    private readonly createUser: CreateUserHandler,
    private readonly updateUser: UpdateUserHandler,
    private readonly getUser: GetUserHandler,
    private readonly activateUser: ActivateUserUseCase,
  ) {}

  @Post()
  async create(@Body() body: CreateUserRequest): Promise<{ id: string }> {
    const command = new CreateUserCommand(body.name, body.email, body.password);
    return { id: await this.createUser.execute(command) };
  }

  @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string): Promise<UserResponse> {
    return UserResponse.from(await this.getUser.execute(new GetUserQuery(id)));
  }

  @Patch(':id')
  @HttpCode(204)
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateUserRequest): Promise<void> {
    await this.updateUser.execute(new UpdateUserCommand(id, { name: body.name, email: body.email }));
  }

  @Post(':id/activate')
  @HttpCode(204)
  async activate(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.activateUser.execute(id);
  }
}
```

#### users/presentation/http/dtos/

Descrevem o JSON que entra e o que sai da API.

- **Responsabilidade e limites:** Conferir tipo e tamanho dos campos. As regras do negócio continuam no domínio.
- **Exemplo concreto:** A API pode mudar o nome de um campo sem tocar na aplicação.
- **O que evitar:** Usar o DTO do HTTP como comando. Os decorators de validação iriam junto.

A edição precisa do próprio formato, com os campos opcionais:

```ts update-user.request.ts
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateUserRequest {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(254)
  email?: string;
}
```

#### users/presentation/http/dtos/create-user.request.ts

Descreve o corpo aceito em `POST /users`.

- **Responsabilidade e limites:** Garantir que os três campos vieram e são textos de tamanho razoável.
- **Exemplo concreto:** Um campo a mais, como `status`, é recusado com 400. Ninguém se cadastra já ativo.
- **O que evitar:** Repetir aqui a regra da senha ou do e-mail. Quando ela mudasse, um dos lados ficaria para trás.

```ts create-user.request.ts
import { IsString, MaxLength } from 'class-validator';

export class CreateUserRequest {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MaxLength(200)
  password!: string;
}
```

#### users/presentation/http/dtos/user.response.ts

Descreve o usuário que a API devolve.

- **Responsabilidade e limites:** Converter o DTO da aplicação no formato público.
- **Exemplo concreto:** A API mostra `active: true` em vez do status interno. Criar um status novo não quebra quem usa a API.
- **O que evitar:** Devolver o DTO da aplicação sem conferir o que ele contém.

```ts user.response.ts
export class UserResponse {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly email: string,
    readonly active: boolean,
  ) {}

  static from(user: UserDto): UserResponse {
    return new UserResponse(user.id, user.name, user.email, user.status === 'active');
  }
}
```

#### users/presentation/http/filters/

Filtros transformam erros em respostas HTTP.

- **Responsabilidade e limites:** Escolher o status de cada código de erro, em um lugar só.
- **Exemplo concreto:** Uma regra nova responde 422 sem mexer aqui. Só entra na tabela o que precisa de outro status.
- **O que evitar:** Um `try/catch` em cada método do controller.

```ts domain-error.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

const statusByCode: Record<string, HttpStatus> = {
  USER_NOT_FOUND: HttpStatus.NOT_FOUND,
  EMAIL_TAKEN: HttpStatus.CONFLICT,
  USER_ALREADY_BLOCKED: HttpStatus.CONFLICT,
};

@Catch(DomainError, UserNotFoundError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(error: DomainError | UserNotFoundError, host: ArgumentsHost): void {
    const status = statusByCode[error.code] ?? HttpStatus.UNPROCESSABLE_ENTITY;
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({ code: error.code, message: error.message });
  }
}
```

#### users/presentation/http/guards/

Guards decidem se a requisição pode seguir, antes de chegar ao controller.

- **Responsabilidade e limites:** Conferir quem está chamando e se tem acesso à rota.
- **Exemplo concreto:** Um guard recusa quem não enviou um token válido e guarda a identidade na requisição.
- **O que evitar:** Colocar aqui uma permissão que é regra do negócio, como "só o dono edita o próprio cadastro". Ela precisa valer também fora do HTTP.

#### users/presentation/http/pipes/

Pipes conferem ou convertem um valor da requisição antes de o método recebê-lo.

- **Responsabilidade e limites:** Formato, não regra.
- **Exemplo concreto:** O controller usa o `ParseUUIDPipe`, que já vem no NestJS: um ID malformado responde 400 sem ir ao banco.
- **O que evitar:** Criar um pipe próprio para o que o NestJS já oferece.

#### users/presentation/consumers/

São a entrada por mensagens, o equivalente do controller para uma fila.

- **Responsabilidade e limites:** Conferir a mensagem e transformá-la em comando.
- **Exemplo concreto:** Uma mensagem de outro sistema pede um cadastro, e o consumidor chama o mesmo `CreateUserHandler` da API.
- **O que evitar:** Supor que a mensagem chega uma vez só. Processar duas vezes precisa dar o mesmo resultado, que é a [idempotência](/conceitos/idempotencia).

## Fluxo completo — criação de usuário

### Do pedido à resposta

```text
POST /users
Content-Type: application/json

{
  "name": "Ana",
  "email": "Ana@Example.com",
  "password": "uma-senha-longa"
}
```

1. O `ValidationPipe` confere os campos do `CreateUserRequest`.
2. O `UserController` monta o `CreateUserCommand` e chama o handler.
3. `Password` e `Email` conferem as regras de cada valor.
4. O `UserDomainService` confere se o e-mail está livre.
5. O `BcryptHasherAdapter` calcula o hash.
6. A `UserFactory` gera o ID, e o `User` nasce pendente, com um `UserCreatedEvent` guardado.
7. O `PostgresUserRepository` grava a linha.
8. O handler retira os eventos do agregado e os publica.
9. O controller responde 201 com o ID.

### O que acontece quando algo falha

| Situação | Quem percebe | Resposta |
| --- | --- | --- |
| Campo ausente, de outro tipo ou a mais | `ValidationPipe` | 400 |
| ID malformado | `ParseUUIDPipe` | 400 |
| Usuário inexistente | Handler | 404 |
| E-mail em formato inválido | `Email` | 422 |
| Senha curta | `Password` | 422 |
| E-mail já cadastrado | `UserDomainService` ou o índice do banco | 409 |
| Editar um usuário bloqueado | `User` | 409 |
| Banco fora do ar | Repositório | 500 |

## Decisões e limites

### Onde colocar cada coisa?

| Necessidade | Lugar |
| --- | --- |
| Regra sobre um valor, como o formato do CPF | Value object |
| Regra que envolve o usuário e as sessões | Agregado |
| Regra que envolve vários usuários | Serviço de domínio |
| Ordem dos passos de uma operação | Handler |
| Falar com um serviço externo | Porta na aplicação e adaptador na infraestrutura |
| Mudar o status HTTP de um erro | Filtro |
| Reagir a algo que aconteceu | Quem ouve o evento de domínio |

### O que este exemplo não resolve

- **Salvar e publicar em dois passos:** se o processo cair entre um e outro, o usuário existe e o evento se perde. Quando isso importa, a saída é gravar o evento no mesmo banco e na mesma transação, com o [Transactional Outbox](/conceitos/conceitos-da-hexagonal).
- **Duas edições ao mesmo tempo:** a última gravação vence e pode apagar a primeira. Uma coluna de versão, com `@VersionColumn`, permite detectar o conflito.
- **Login:** a árvore não tem essa operação. O `openSession` e o `compare` já estão prontos para ela.

### Erros comuns

- **Modelo anêmico:** classes só com dados e todas as regras nos handlers. A pasta se chama `domain/`, mas não há domínio nela.
- **Só a parte tática:** usar agregados e value objects sem conversar com quem entende do negócio. Sobra a estrutura, e falta o motivo dela.
- **Agregado gigante:** carregar o histórico inteiro do cliente para trocar um telefone.
- **Um modelo para a empresa toda:** a mesma classe `User` no acesso, na cobrança e na entrega.
- **DDD em tudo:** aplicar todas as peças em um cadastro que só grava e lê.

## Checklist de revisão

- [ ] O código usa as mesmas palavras que o negócio?
- [ ] O domínio funciona sem NestJS, banco ou HTTP?
- [ ] Toda mudança no agregado passa por um método da raiz?
- [ ] Os value objects recusam valores inválidos na criação?
- [ ] Existe um repositório por agregado, e não por tabela?
- [ ] Os handlers só coordenam, sem regra de negócio?
- [ ] Os eventos têm nome no passado e levam só o necessário, sem senha nem hash?
- [ ] Os eventos são publicados depois de salvar?
- [ ] O índice único do banco protege o que o serviço de domínio confere?
- [ ] Outros contextos usam eventos ou IDs, e não as classes daqui?

> [!sim] Regra central
>
> Se uma regra do negócio mudar, a mudança deve começar em `domain/`. Se a tecnologia mudar, `domain/` não deve perceber.

---

> [!atencao] Escopo
>
> Os exemplos são didáticos, com os imports entre arquivos do projeto omitidos. Não constituem uma aplicação completa, auditada ou pronta para produção.
