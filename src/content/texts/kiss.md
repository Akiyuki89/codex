> [!definicao]
>
> **KISS** significa **Keep It Simple, Stupid**: mantenha a solução simples.

---

> [!atencao]
>
> Não é um Design Pattern, mas um **princípio de desenvolvimento e arquitetura**. A ideia é evitar complexidade que não resolve um problema real.

Porque, aparentemente, transformar um CRUD em sete microsserviços virou esporte corporativo.

## Exemplo ruim

> [!nao] Uma Strategy para um único jeito de criar usuário
>
> ```ts
> interface IUserCreationStrategy {
>   execute(data: CreateUserDto): Promise<User>;
> }
>
> class DefaultUserCreationStrategy implements IUserCreationStrategy {
>   constructor(private readonly repository: UsersRepository) {}
>
>   async execute(data: CreateUserDto): Promise<User> {
>     return this.repository.create(data);
>   }
> }
> ```

Se existe apenas uma forma de criar usuário, Strategy aqui não agrega nada. Só cria arquivos, interfaces e cerimônia:

```fluxo
UsersService
IUserCreationStrategy
DefaultUserCreationStrategy
UsersRepository
```

## Aplicando KISS

> [!sim] O serviço chama o repositório direto
>
> ```ts
> @Injectable()
> export class UsersService {
>   constructor(
>     private readonly repository: UsersRepository,
>   ) {}
>
>   create(data: CreateUserDto): Promise<User> {
>     return this.repository.create(data);
>   }
> }
> ```

Mesma funcionalidade, menos camadas e menor esforço para entender, testar e manter:

```fluxo
UsersService
UsersRepository
```

## KISS no NestJS

> [!sim] Aplicar KISS significa:
>
> - criar módulos com responsabilidades claras;
> - evitar abstrações antes de existir necessidade real;
> - criar um novo provider apenas quando ele tem uma responsabilidade própria;
> - não criar interfaces para classes que nunca terão outra implementação;
> - evitar microsserviços quando um monólito modular resolve;
> - preferir fluxos diretos a cadeias enormes de factories, strategies e handlers.

> [!sim] Exemplo simples de validação
>
> ```ts
> export class CreateUserDto {
>   @IsEmail()
>   email: string;
>
>   @IsString()
>   name: string;
> }
> ```
>
> Não é necessário construir um sistema personalizado de validação se o `ValidationPipe` do NestJS e os decorators do class-validator já resolvem o problema.

## Relação com Design Patterns

KISS não diz para evitar patterns. Ele diz para usar patterns **somente quando eles simplificam o problema**.

Use:

- **[Factory](/conceitos/factory-method)** quando a criação realmente possui variações.
- **[Strategy](/conceitos/strategy)** quando comportamentos precisam ser trocados.
- **[Adapter](/conceitos/adapter)** quando interfaces incompatíveis precisam conversar.
- **[Facade](/conceitos/facade)** quando uma integração complexa precisa ser escondida.

> [!nao]
>
> Não use um pattern apenas porque ele existe no livro.

## KISS não significa código ingênuo

Simplicidade não é ausência de arquitetura.

> [!sim] Um código simples ainda pode ter:
>
> - separação de responsabilidades;
> - validação;
> - testes;
> - tratamento de erros;
> - observabilidade;
> - segurança;
> - boa modelagem.

A diferença é que cada elemento existe por uma razão concreta.

> [!atencao]
>
> A melhor solução não é a que possui menos código, mas a que possui apenas a complexidade necessária.

---

> [!definicao]
>
> Em resumo: **KISS busca a solução mais simples que atende corretamente ao problema atual, sem inventar complexidade para um futuro imaginário.**
