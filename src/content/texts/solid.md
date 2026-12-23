> [!definicao]
>
> **SOLID** é um conjunto de cinco princípios para criar código mais fácil de entender, testar, manter e evoluir.

```letras
S — Single Responsibility Principle
O — Open/Closed Principle
L — Liskov Substitution Principle
I — Interface Segregation Principle
D — Dependency Inversion Principle
```

Não é um Design Pattern específico. É uma base para decidir **como organizar classes, módulos e dependências** sem transformar o sistema num pântano de `if`, acoplamento e medo de alterar qualquer coisa.

## S — Single Responsibility Principle

> [!definicao]
>
> Uma classe deve ter apenas uma responsabilidade principal.

```animacao
responsabilidade-unica
```

> [!nao] Ruim
>
> ```ts
> @Injectable()
> export class UserService {
>   createUser() {}
>
>   sendEmail() {}
>
>   generateReport() {}
>
>   saveAuditLog() {}
> }
> ```
>
> Essa classe cuida de usuário, e-mail, relatório e auditoria. Basicamente um departamento inteiro fingindo ser um service.

> [!sim] Melhor
>
> ```ts
> @Injectable()
> export class UserService {
>   constructor(
>     private readonly emailService: EmailService,
>     private readonly auditService: AuditService,
>   ) {}
>
>   createUser() {
>     // Regra de criação do usuário
>   }
> }
> ```
>
> Cada serviço possui uma responsabilidade clara.

## O — Open/Closed Principle

> [!definicao]
>
> O código deve estar aberto para extensão, mas fechado para modificação.

Você deve conseguir adicionar novos comportamentos sem alterar constantemente código já estável.

```animacao
aberto-fechado
```

> [!nao] Ruim
>
> ```ts
> function calculate(type: string, value: number) {
>   if (type === 'pix') return value * 0.95;
>   if (type === 'credit-card') return value * 1.03;
>   if (type === 'crypto') return value * 0.90;
> }
> ```
>
> Cada novo pagamento exige mexer na função.

> [!sim] Melhor com Strategy
>
> ```ts
> interface PaymentCalculator {
>   calculate(value: number): number;
> }
>
> @Injectable()
> export class PixCalculator implements PaymentCalculator {
>   calculate(value: number): number {
>     return value * 0.95;
>   }
> }
> ```
>
> Novos meios de pagamento podem ser adicionados por novas implementações, como no pattern [Strategy](/conceitos/strategy).

## L — Liskov Substitution Principle

> [!definicao]
>
> Uma implementação deve poder substituir sua abstração sem quebrar o sistema.

Se uma classe implementa uma interface, ela precisa respeitar o comportamento prometido.

```animacao
substituicao-de-liskov
```

> [!nao] Ruim
>
> ```ts
> interface PaymentGateway {
>   refund(transactionId: string): Promise<void>;
> }
>
> class BoletoGateway implements PaymentGateway {
>   async refund(): Promise<void> {
>     throw new Error('Boleto não suporta estorno');
>   }
> }
> ```
>
> A interface promete estorno, mas a implementação não consegue cumprir.

> [!sim] Melhor
>
> ```ts
> interface PaymentGateway {
>   pay(amount: number): Promise<void>;
> }
>
> interface RefundablePaymentGateway extends PaymentGateway {
>   refund(transactionId: string): Promise<void>;
> }
> ```
>
> Agora apenas gateways que realmente suportam estorno implementam essa capacidade.

## I — Interface Segregation Principle

> [!definicao]
>
> Interfaces devem ser pequenas e específicas.

Nenhuma classe deveria ser obrigada a implementar métodos que não usa.

```animacao
segregacao-de-interfaces
```

> [!nao] Ruim
>
> ```ts
> interface UserRepository {
>   create(): void;
>   update(): void;
>   delete(): void;
>   exportToCsv(): void;
>   sendNotification(): void;
> }
> ```
>
> O repositório virou depósito de qualquer responsabilidade que alguém não soube onde colocar.

> [!sim] Melhor
>
> ```ts
> interface UserRepository {
>   create(): void;
>   update(): void;
>   delete(): void;
> }
>
> interface UserExporter {
>   exportToCsv(): void;
> }
>
> interface UserNotifier {
>   sendNotification(): void;
> }
> ```
>
> Cada contrato representa uma capacidade específica.

## D — Dependency Inversion Principle

> [!definicao]
>
> Módulos de alto nível não devem depender diretamente de implementações concretas, mas de abstrações.

```animacao
inversao-de-dependencia
```

> [!nao] Ruim
>
> ```ts
> @Injectable()
> export class OrderService {
>   private readonly repository = new PostgreSqlOrderRepository();
> }
> ```
>
> O serviço está preso ao PostgreSQL.

> [!sim] Melhor no NestJS
>
> ```ts
> export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');
>
> export interface OrderRepository {
>   save(order: Order): Promise<void>;
> }
>
> @Injectable()
> export class OrderService {
>   constructor(
>     @Inject(ORDER_REPOSITORY)
>     private readonly repository: OrderRepository,
>   ) {}
> }
> ```
>
> ```ts
> @Module({
>   providers: [
>     OrderService,
>     {
>       provide: ORDER_REPOSITORY,
>       useClass: PostgreSqlOrderRepository,
>     },
>   ],
> })
> export class OrderModule {}
> ```
>
> O serviço conhece o contrato, não o banco específico.

## Resumo do SOLID

| Princípio | Ideia central |
| --- | --- |
| **S** | Uma classe, uma responsabilidade |
| **O** | Estenda sem alterar código estável |
| **L** | Implementações devem respeitar seus contratos |
| **I** | Use interfaces pequenas e específicas |
| **D** | Dependa de abstrações, não de implementações |

## SOLID não significa criar interfaces para tudo

> [!nao] Aplicar SOLID sem critério pode produzir:
>
> - dezenas de arquivos;
> - interfaces com uma única implementação;
> - factories desnecessárias;
> - abstrações sem benefício;
> - código mais difícil de navegar.

Isso não é arquitetura avançada. É burocracia com TypeScript.

> [!sim] SOLID deve ser usado para resolver problemas reais de:
>
> - acoplamento;
> - dificuldade de testes;
> - responsabilidades misturadas;
> - mudanças frequentes;
> - baixa extensibilidade.

---

> [!definicao]
>
> Em resumo: **SOLID ajuda a construir componentes independentes, substituíveis e fáceis de evoluir, mas precisa ser equilibrado com [KISS](/conceitos/kiss) e [YAGNI](/conceitos/yagni) para não virar complexidade ornamental.**
