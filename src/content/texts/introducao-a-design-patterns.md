> [!definicao]
>
> **Design Pattern** é uma **solução reutilizável para um problema recorrente de design de software**.

---

> [!nao] Não é:
>
> - um código pronto;
> - uma biblioteca;
> - uma regra obrigatória.

É mais parecido com um **modelo mental** para organizar uma solução.

Pense assim:

> “Esse tipo de problema já apareceu milhares de vezes. Existe uma forma conhecida de estruturar o código para resolvê-lo sem reinventar tudo.”

Porque, naturalmente, desenvolvedores adoram reinventar a roda e depois descobrir que criaram um hexágono.

## Uma analogia simples

Imagine uma casa.

Você não inventa do zero como uma porta funciona. Existe um padrão:

- dobradiças;
- maçaneta;
- batente;
- fechadura.

Cada porta pode ter tamanho, cor e material diferentes, mas a **estrutura da solução** é parecida.

Em software, um Design Pattern funciona do mesmo jeito.

Você pode ter:

- diferentes sistemas;
- diferentes linguagens;
- diferentes regras de negócio;

mas o problema estrutural pode ser o mesmo.

## Exemplo básico

Imagine um sistema que envia notificações por:

- e-mail;
- SMS;
- WhatsApp.

Uma solução ingênua seria:

```ts
if (type === 'email') {
  // envia e-mail
}

if (type === 'sms') {
  // envia SMS
}

if (type === 'whatsapp') {
  // envia WhatsApp
}
```

Isso funciona. Até o sistema crescer, porque aparentemente todo `if` inocente sonha em virar um monstro.

Você poderia usar o **Strategy Pattern**:

```ts
interface NotificationStrategy {
  send(message: string): Promise<void>;
}
```

```ts
class EmailStrategy implements NotificationStrategy {
  async send(message: string) {
    console.log(`E-mail: ${message}`);
  }
}
```

```ts
class SmsStrategy implements NotificationStrategy {
  async send(message: string) {
    console.log(`SMS: ${message}`);
  }
}
```

Agora o sistema pode trocar a estratégia sem alterar a regra principal.

O pattern não é o código exato. O pattern é a ideia:

> [!definicao]
>
> Encapsular diferentes comportamentos atrás de um contrato comum.

## O que um Design Pattern descreve

Normalmente, um pattern explica quatro coisas.

### 1. Problema

Qual situação recorrente ele resolve. Exemplo:

> Preciso trocar um comportamento sem modificar a classe principal.

### 2. Contexto

Quando esse problema acontece. Exemplo:

> Existem várias formas de calcular frete, pagamento ou notificação.

### 3. Solução

Como organizar classes, contratos e responsabilidades. Exemplo:

> Criar uma interface comum e diferentes implementações.

### 4. Consequências

O que você ganha e o que paga. Exemplo:

- ganha extensibilidade;
- reduz condicionais;
- aumenta o número de classes;
- pode tornar o sistema desnecessariamente complexo.

---

> [!atencao]
>
> Esse último ponto é importante. **Pattern sempre tem custo.**

## As três categorias principais

Os patterns clássicos são normalmente divididos em três grupos.

### 1. Criacionais

Tratam da **criação de objetos**. Servem quando criar algo começa a ficar complexo.

Exemplos:

- Factory Method;
- Abstract Factory;
- Builder;
- Singleton;
- Prototype.

**Exemplo mental:** você precisa criar pagamentos diferentes.

```ts
paymentFactory.create('pix');
paymentFactory.create('credit-card');
```

A Factory decide qual objeto instanciar.

### 2. Estruturais

Tratam de **como objetos e classes se conectam**. Servem para organizar integrações, composições e dependências.

Exemplos:

- Adapter;
- Decorator;
- Facade;
- Proxy;
- Composite;
- Bridge.

**Exemplo mental:** uma API externa retorna:

```ts
{
  customer_name: 'Akiyuki'
}
```

Mas seu sistema espera:

```ts
{
  name: 'Akiyuki'
}
```

Você usa um **Adapter** para traduzir uma estrutura para outra.

### 3. Comportamentais

Tratam de **como objetos se comunicam e executam comportamentos**.

Exemplos:

- Strategy;
- Observer;
- Command;
- State;
- Template Method;
- Chain of Responsibility.

**Exemplo mental:** quando um pedido é criado, vários componentes precisam reagir:

- estoque;
- pagamento;
- notificação;
- analytics.

Você pode usar **[Observer](/conceitos/observer)** ou eventos.

## Design Pattern no NestJS

O NestJS já utiliza vários patterns internamente.

### Dependency Injection

```ts
constructor(
  private readonly usersService: UsersService,
) {}
```

Você não cria manualmente o serviço com `new`. O container resolve a dependência.

Isso está ligado a:

- Dependency Injection;
- Inversion of Control;
- Dependency Inversion.

### Decorator

```ts
@Controller('users')
export class UsersController {}
```

```ts
@Get()
findAll() {}
```

Os decorators adicionam metadados às classes e aos métodos, e o Nest usa esses metadados para definir o comportamento, como as rotas.

> [!atencao]
>
> Apesar do nome, esse recurso do TypeScript não é o mesmo que o pattern Decorator, que envolve um objeto em outro para estender o comportamento dele.

### Chain of Responsibility

Middlewares, Guards, Interceptors e Pipes formam uma cadeia de processamento.

```fluxo
Request
Middleware
Guard
Interceptor
Pipe
Controller
```

Cada etapa trata uma parte da requisição.

### Strategy

O Nest usa Strategy em autenticação com Passport:

- `JwtStrategy`;
- `LocalStrategy`;
- `GoogleStrategy`.

Cada estratégia define uma forma diferente de autenticar.

### Adapter

O Nest abstrai diferentes servidores HTTP:

- Express;
- Fastify.

A aplicação conversa com uma abstração, enquanto o adapter traduz para o framework real.

## Pattern não é arquitetura

Essa confusão é comum.

### Design Pattern

Resolve um problema localizado.

Exemplos:

- criar objetos;
- trocar comportamentos;
- integrar interfaces incompatíveis.

### Arquitetura

Organiza o sistema como um todo.

Exemplos:

- monólito modular;
- microsserviços;
- Clean Architecture;
- Arquitetura Hexagonal;
- Event-Driven Architecture.

---

Uma arquitetura pode usar vários Design Patterns internamente.

Por exemplo, uma arquitetura hexagonal pode usar:

- Adapter para integrações;
- Repository para persistência;
- Strategy para regras variáveis;
- Factory para criação de entidades;
- Observer para eventos.

## Pattern também não é princípio

[DRY](/conceitos/dry), [KISS](/conceitos/kiss), [YAGNI](/conceitos/yagni) e [SOLID](/conceitos/solid) são **princípios**.

Eles ajudam você a decidir como escrever e organizar o código.

Design Patterns são **modelos de solução**.

Exemplo:

- SOLID ajuda você a perceber que existe acoplamento;
- Strategy pode ser a solução aplicada;
- KISS impede que você use Strategy onde um simples método bastaria;
- YAGNI impede que você crie dez estratégias imaginárias;
- DRY evita repetir a mesma regra em todas elas.

## Quando usar um Design Pattern

> [!sim] Use quando:
>
> - o problema realmente existe;
> - a solução atual está difícil de manter;
> - existem variações claras;
> - o código muda com frequência;
> - há acoplamento forte;
> - há condicionais crescentes;
> - você precisa substituir implementações;
> - o pattern torna a intenção mais clara.

## Quando não usar

> [!nao] Não use apenas porque:
>
> - você acabou de aprender;
> - parece “arquitetural”;
> - fica bonito no diagrama;
> - alguém disse que código profissional precisa de pattern;
> - talvez o sistema precise no futuro.

Um código assim:

```ts
userService.createUser();
```

não precisa necessariamente virar:

```ts
userCreationStrategyFactory
  .resolve()
  .createCommand()
  .dispatch()
  .execute();
```

Isso não é maturidade arquitetural. É uma reunião corporativa transformada em código.

## O ponto mais importante

Design Patterns não servem para tornar o código mais sofisticado.

Servem para tornar um problema complexo **mais previsível, compreensível e modificável**.

> [!nao] A pergunta correta não é:
>
> “Qual pattern posso usar aqui?”

> [!sim] A pergunta correta é:
>
> “Qual problema estrutural eu tenho, e algum pattern conhecido resolve isso melhor que uma solução simples?”

---

> [!definicao]
>
> **Design Pattern é um modelo comprovado para organizar a solução de um problema recorrente de software, usado quando ele reduz complexidade real, não quando apenas adiciona aparência de arquitetura.**
