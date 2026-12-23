> [!definicao]
>
> No NestJS, **DTO** (Data Transfer Object) é o contrato de entrada e saída de dados da sua aplicação. Na prática, é a classe que diz: “esse endpoint aceita exatamente isso, nesse formato, com essas regras”.

> [!analogia] Sem DTO
>
> A API vira feira livre.

Com DTO, você ganha validação, transformação, documentação melhor e menos regra espalhada em controller e service.

```animacao
dto
```

## O papel de cada peça

### 1. DTO

É a **classe que define a forma do dado**.

- O Controller recebe o JSON.
- O DTO descreve o formato esperado.
- O Pipe valida antes de a sua regra de negócio rodar.

### 2. `class-validator`

Aplica as regras, com decorators. Por baixo, usa o `validator.js`. Também valida arrays, objetos aninhados e grupos, e aceita validadores customizados.

### 3. `class-transformer`

**Converte** objetos simples do JavaScript (plain) em instâncias de classe e também ajuda na **serialização da resposta**.

### 4. `ValidationPipe`

É a peça do Nest que junta as outras: transforma o payload e depois valida.

---

Os decorators e funções que mais aparecem:

| Biblioteca | O que você vai usar |
| --- | --- |
| **`class-validator`** | `@IsString()`, `@IsEmail()`, `@Length()`, `@IsEnum()`, `@IsOptional()`, `@ValidateIf()` |
| **`class-transformer`** | `plainToInstance`, `instanceToPlain`, `@Type()`, `@Transform()`, `@Expose()`, `@Exclude()` |

## O fluxo real no Nest

```fluxo
Payload bruto
Instância do DTO
Decorators validados
Controller
```

A configuração mais comum:

```ts main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);
}
void bootstrap();
```

| Opção | O que faz |
| --- | --- |
| `transform` | Transforma o payload em instância do DTO. Também converte parâmetros de rota e query para os tipos primitivos do método. |
| `whitelist` | Remove as propriedades que não têm decorators no DTO. |
| `forbidNonWhitelisted` | Em vez de remover em silêncio, lança erro quando vier campo extra. |

> [!sim] O “setup adulto responsável”
>
> Sem esse trio, o cliente manda qualquer lixo extra, e a sua API aceita com a serenidade de quem já desistiu da vida.

## Exemplo básico de DTO

```ts create-user.dto.ts
import { IsEmail, IsInt, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsEmail()
  email: string;

  @IsInt()
  @Min(18)
  age: number;

  @IsOptional()
  @IsString()
  bio?: string;
}
```

```ts users.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }
}
```

- **`name`:** precisa ser string, com tamanho entre 2 e 100.
- **`email`:** precisa ser válido.
- **`age`:** precisa ser inteiro e no mínimo 18.
- **`bio`:** é opcional.

## `transform: true` na prática

Sem `transform: true`, o payload chega como objeto plain. Com ele, o Nest o converte para a classe do DTO. Além disso, parâmetros de rota e query são convertidos para os tipos primitivos do método:

```ts
@Get(':id')
findOne(@Param('id') id: number) {
  // com transform: true, "123" vira 123
  return this.service.findOne(id);
}
```

> [!atencao] Converter não é validar
>
> Se o usuário acessar `/users/abc`, o `id` chega como `NaN`, e o método roda mesmo assim. O `ParseIntPipe` responde 400 nesse caso.

Minha leitura prática:

- **Body:** use DTO com validação.
- **Param ou query simples:** use pipes explícitos, como `ParseIntPipe` e `ParseBoolPipe`, ou um DTO.
- **Endpoints sensíveis:** seja ainda mais explícito, porque uma conversão errada pode custar caro.

## O que o `class-validator` valida bem

O `class-validator` tem uma lista grande de decorators para tipos, strings, números, datas e coleções.

```ts example.dto.ts
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsString,
  IsUrl,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';

enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export class ExampleDto {
  @IsString()
  @Length(3, 50)
  username: string;

  @IsUUID()
  id: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsUrl()
  website: string;

  @IsDateString()
  birthDate: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  score: number;

  @IsBoolean()
  active: boolean;

  @Matches(/^[A-Z]{3}-\d{4}$/)
  code: string;
}
```

## Objetos aninhados — onde muita gente tropeça

Esse é o ponto em que metade dos bugs nasce sorrindo.

Se você tem um DTO dentro de outro, **não basta só tipar a propriedade**. Você precisa de duas peças:

- **`@ValidateNested()`:** manda validar o objeto de dentro.
- **`@Type(() => ClasseFilha)`:** diz qual é a classe dele, porque o TypeScript não guarda essa informação sozinho.

```ts create-customer.dto.ts
import { Type } from 'class-transformer';
import { IsString, ValidateNested } from 'class-validator';

class AddressDto {
  @IsString()
  street: string;

  @IsString()
  city: string;
}

export class CreateCustomerDto {
  @IsString()
  name: string;

  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;
}
```

```ts create-order.dto.ts
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsString, ValidateNested } from 'class-validator';

class ItemDto {
  @IsString()
  name: string;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}
```

> [!nao] Sem o `@Type()`
>
> - **Com o `ValidationPipe` puro:** você acha que está validando tudo, mas não está validando nada lá dentro. Um clássico da engenharia humana.
> - **Com `forbidNonWhitelisted`:** acontece o contrário, e até um payload correto é recusado, com a mensagem “property city should not exist”.

## Arrays e `each: true` — validação por item

Quando você quer validar **cada elemento** de uma coleção, use `each: true`. Vale para arrays, sets e maps.

```ts tags.dto.ts
import { IsArray, IsString, MaxLength } from 'class-validator';

export class TagsDto {
  @IsArray()
  @IsString({ each: true })
  @MaxLength(20, { each: true })
  tags: string[];
}
```

## `@IsOptional()` não significa “qualquer coisa vale”

Isso aqui é uma confusão comum.

```ts update-user.dto.ts
import { IsEmail, IsOptional } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;
}
```

> [!sim] Passa
>
> - O `email` não veio.
> - O `email` veio como `null`.

> [!nao] Não passa
>
> - O `email` veio, mas não é um e-mail válido. Nem a string vazia passa.

Ou seja, a opcionalidade não anula a regra; ela só anula a obrigatoriedade de presença. Quando você quer exigir a presença sempre, mesmo com a opção `skipMissingProperties` ligada, o decorator é o `@IsDefined()`.

## Update DTO com `PartialType`

No Nest, para não duplicar classe, você cria o DTO de update a partir do de create.

```ts update-user.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
```

O `PartialType()` devolve uma classe com todas as propriedades opcionais. O Nest também oferece:

- `PickType`
- `OmitType`
- `IntersectionType`

> [!atencao] Importe do pacote certo
>
> - Usa **Swagger**? Importe de `@nestjs/swagger`.
> - Usa **GraphQL**? Importe de `@nestjs/graphql`.
> - Com o `@nestjs/mapped-types`, a documentação ou o schema podem sair incompletos.

## DTO não é entity, não é schema e não é model

Essa separação importa.

### DTO

Representa o contrato da borda da aplicação:

- entrada HTTP;
- saída HTTP;
- mensagens de fila;
- eventos.

### Entity, model ou schema

Representa a persistência ou o domínio:

- entity do TypeORM;
- model do Prisma;
- schema do Mongoose;
- aggregate ou objeto de domínio.

---

Misturar os dois parece cômodo até o dia em que:

- o banco tem um campo interno que a API não deveria expor;
- a API aceita menos campos do que a entidade suporta;
- a resposta não deveria mostrar `passwordHash`, `internalFlags`, `costPrice` etc.

> [!atencao] DTO é contrato. Entity é estrutura interna.
>
> Casar os dois cegamente é pedir por vazamento de dado.

## `class-transformer` para entrada

Você vai usar bastante duas peças.

### `@Type()`

Diz o tipo de propriedades aninhadas ou converte para tipos como `Date`, `Number` e `String`.

```ts report-filter.dto.ts
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class ReportFilterDto {
  @Type(() => Date)
  @IsDate()
  startDate: Date;
}
```

### `@Transform()`

Trata um valor manualmente. Bom para `trim`, normalização, cast controlado e maiúsculas ou minúsculas.

```ts search.dto.ts
import { Transform } from 'class-transformer';
import { IsString } from 'class-validator';

export class SearchDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  q: string;
}
```

---

> [!atencao] Normalize, não esconda
>
> Faça transformação que **normalize**, não que esconda dado ruim. Com `String(value).trim()`, por exemplo, um `null` viraria o texto `"null"` e passaria no `@IsString()`.

## Conversão implícita — útil, mas traiçoeira

O `class-transformer` tem a opção `enableImplicitConversion`, mas a própria documentação avisa que, junto com o `class-validator`, você provavelmente **não vai querer habilitar isso**.

> [!nao] Motivo prático
>
> - Ela pode converter mais do que você queria.
> - Mascara entrada ruim.
> - Dá margem para comportamento surpreendente: o texto `"false"` vira `true`.

> [!sim] Minha recomendação
>
> - Prefira o `transform: true` do `ValidationPipe`.
> - Use `@Type(() => Number)` e `@Type(() => Date)` quando fizer sentido.
> - Para casos delicados, use um `@Transform()` explícito ou pipes específicos.

Cuidado: `@Type(() => Boolean)` cai na mesma pegadinha do `"false"`. Para booleanos em DTO de query, compare o texto:

```ts
@Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
@IsBoolean()
active: boolean;
```

## `whitelist` vs. `excludeExtraneousValues`

Isso confunde bastante, porque os dois parecem “remover coisa extra”, mas não são a mesma coisa.

| | `whitelist` | `excludeExtraneousValues` |
| --- | --- | --- |
| **De quem é** | `class-validator` | `class-transformer`, no `plainToInstance` |
| **O que remove** | Propriedades sem decorators de validação | Tudo que não está marcado com `@Expose()` |
| **Onde brilha** | Entrada HTTP | Serialização e controle fino do formato |

Por padrão, o `plainToInstance` copia também as propriedades extras.

## Serialização de resposta

DTO não serve só para entrada. Também serve para **saída**. No Nest, você usa o `ClassSerializerInterceptor` com estes decorators:

- **`@Exclude()`:** remove campos da transformação. Na classe, esconde tudo que não for exposto.
- **`@Expose()`:** expõe propriedades e getters, e pode até renomear campos.
- **`@SerializeOptions({ type: SuaClasse })`:** faz os objetos plain retornados pelo controller serem tratados como instâncias daquela classe.

Por baixo, o `instanceToPlain()` transforma a instância em objeto plain. Grupos e versões podem controlar o que sai em cada cenário.

```ts user-response.dto.ts
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: string;

  @Expose()
  email: string;

  @Expose()
  role: string;

  passwordHash: string;

  internalFlags: string[];

  @Expose()
  get label(): string {
    return `${this.role}:${this.email}`;
  }
}
```

```ts users.controller.ts
import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  SerializeOptions,
  UseInterceptors,
} from '@nestjs/common';
import { UserResponseDto } from './user-response.dto';

@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  @Get(':id')
  @SerializeOptions({ type: UserResponseDto })
  findOne() {
    return {
      id: 'u_123',
      email: 'john@example.com',
      role: 'admin',
      passwordHash: 'secret',
      internalFlags: ['A', 'B'],
    };
  }
}
```

Aqui, o cliente recebe só o que você expôs:

```json
{
  "id": "u_123",
  "email": "john@example.com",
  "role": "admin",
  "label": "admin:john@example.com"
}
```

> [!nao] Sem o `@SerializeOptions`
>
> O objeto plain sai inteiro, com `passwordHash` e tudo. Anotar o tipo de retorno do método não basta. Só dá para dispensar o `@SerializeOptions` quando o controller devolve uma instância da classe.

## Exemplo completo de entrada

```ts create-order.dto.ts
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';

enum CustomerType {
  PERSON = 'person',
  COMPANY = 'company',
}

class AddressDto {
  @IsString()
  @Length(2, 120)
  street: string;

  @IsString()
  @Length(2, 80)
  city: string;
}

class ProductDto {
  @IsString()
  sku: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @IsEmail()
  customerEmail: string;

  @IsEnum(CustomerType)
  customerType: CustomerType;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(2, 100)
  customerName: string;

  @ValidateNested()
  @Type(() => AddressDto)
  shippingAddress: AddressDto;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ProductDto)
  products: ProductDto[];

  @IsOptional()
  @IsString()
  note?: string;
}
```

Esse DTO já cobre:

- validação simples
- trim
- enum
- objeto aninhado
- array de objetos
- cast de número
- campo opcional

## Validação condicional

Para regras que dependem de outro campo do próprio DTO, use o `@ValidateIf`. Ele ignora os validators do campo quando a condição retorna `false`.

```ts payment.dto.ts
import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class PaymentDto {
  @IsString()
  method: string;

  @ValidateIf((dto: PaymentDto) => dto.method === 'pix')
  @IsNotEmpty()
  pixKey: string;
}
```

Isso é excelente para:

- payloads com modos diferentes;
- campos exigidos só em certos cenários;
- inputs polimórficos simples.

## Validation groups

Servem quando o mesmo DTO precisa ter regras diferentes conforme a operação: registro público, criação via admin, update parcial.

```ts user.dto.ts
import { IsInt, Length, Min } from 'class-validator';

export class UserDto {
  @Length(2, 50, { groups: ['create', 'admin'] })
  name: string;

  @IsInt({ groups: ['create'] })
  @Min(18, { groups: ['create'] })
  age: number;
}
```

E, no pipe da rota:

```ts
new ValidationPipe({ groups: ['create'] });
```

Eu uso groups quando há motivo real. Não para parecer sofisticado em reunião e depois deixar o time herdando ritual místico.

## Custom validator

Para quando a regra não cabe nos decorators nativos:

- CPF
- unicidade
- comparação entre campos
- regra de formato própria

O `class-validator` oferece dois caminhos: uma classe com `@ValidatorConstraint` e `ValidatorConstraintInterface`, ou um decorator próprio com `registerDecorator`.

```ts is-after.validator.ts
import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

export function IsAfter(property: string, options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isAfter',
      target: object.constructor,
      propertyName,
      constraints: [property],
      options,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints;
          const relatedValue = (args.object as Record<string, unknown>)[relatedPropertyName];

          return value instanceof Date && relatedValue instanceof Date && value > relatedValue;
        },
      },
    });
  };
}
```

```ts period.dto.ts
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';
import { IsAfter } from './is-after.validator';

export class PeriodDto {
  @Type(() => Date)
  @IsDate()
  startAt: Date;

  @Type(() => Date)
  @IsDate()
  @IsAfter('startAt', { message: 'endAt deve ser maior que startAt' })
  endAt: Date;
}
```

## Erros customizados

O `ValidationPipe` aceita um `exceptionFactory`, muito útil para padronizar o erro assim:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Payload inválido",
  "errors": [{ "field": "email", "message": "email must be an email" }]
}
```

Os erros de um objeto aninhado ficam em `children`. Por isso, a função percorre a árvore e devolve campos como `address.city`:

```ts validation-exception.factory.ts
import { BadRequestException, ValidationError } from '@nestjs/common';

interface FieldError {
  field: string;
  message: string;
}

function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own = Object.values(error.constraints ?? {}).map((message) => ({ field, message }));
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

export function validationExceptionFactory(errors: ValidationError[]) {
  return new BadRequestException({
    code: 'VALIDATION_ERROR',
    message: 'Payload inválido',
    errors: flatten(errors),
  });
}
```

```ts main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { validationExceptionFactory } from './validation-exception.factory';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );

  await app.listen(3000);
}
void bootstrap();
```

Para produto sério, eu quase sempre recomendo isso. O front-end e a observabilidade agradecem.

## Armadilhas clássicas

### 1. Interface em vez de classe

O TypeScript não guarda metadata de interfaces, então o `ValidationPipe` não tem o que validar.

**Errado:** `create(@Body() dto: ICreateUser)`

**Certo:** `create(@Body() dto: CreateUserDto)`

### 2. Array de DTO direto no body

Com `@Body() dtos: CreateUserDto[]`, nada é validado, porque o tipo dos itens se perde.

**Certo:** `@Body(new ParseArrayPipe({ items: CreateUserDto }))`

### 3. DTO aninhado sem `@Type`

Muito comum. Você acha que validou `address.city`, mas não validou nada.

### 4. Campo sem decorator

Com `whitelist: true`, ele é removido. Se nenhum decorator se encaixa e você quer manter o campo, use `@Allow()`.

### 5. Expor a entity na resposta

Aí aparece `passwordHash`, `deletedAt`, `tenantInternalId`, campo legado e outras delicadezas que ninguém queria ver.

### 6. Confiar demais na conversão

Strings, booleanos e números têm várias pegadinhas. Seja explícito onde importa.

---

A sétima é misturar validação com regra de negócio:

> [!sim] Validação de DTO é
>
> - Formato e tipo.
> - Presença.
> - Range e enum.
> - Estrutura.

> [!nao] Validação de DTO não é
>
> - “O usuário pode comprar esse plano?”
> - “O saldo é suficiente?”
> - “O tenant está ativo?”
>
> Isso é do service ou do domínio.

## Configuração que eu considero boa como padrão

```ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    forbidUnknownValues: true,
    stopAtFirstError: false,
  }),
);
```

| Opção | O que faz |
| --- | --- |
| `forbidUnknownValues` | Faz falhar a validação de objetos desconhecidos. No Nest, vem desligada. |
| `stopAtFirstError` | Só ligue se quiser reduzir o volume de erros. Desligada, a resposta traz a lista completa de violações. |

## Organização de pastas que funciona bem

```arvore
src/
└── users/
    ├── dto/
    │   ├── create-user.dto.ts # CreateXDto
    │   ├── update-user.dto.ts # UpdateXDto
    │   ├── user-response.dto.ts # XResponseDto
    │   └── query-users.dto.ts # QueryXDto
    ├── validators/ # validators customizados, separados
    │   └── is-cpf.validator.ts
    ├── users.controller.ts
    └── users.service.ts
```

## Quando separar o DTO de request e o de response?

Quase sempre.

### Request DTO

Focado em aceitar a entrada. Aceita `password`, por exemplo.

### Response DTO

Focado em expor a saída. Nunca devolve `password`, mas pode expor um `displayName` calculado.

---

A entity, por dentro, guarda o `passwordHash`. Se você separa isso cedo, a arquitetura respira.

## Boas práticas de arquitetura

1. Nunca use uma entity como DTO de entrada.
2. Ative o `whitelist` e, de preferência, o `forbidNonWhitelisted`.
3. Use classes concretas, não interfaces, na borda HTTP.
4. Para DTO aninhado, combine `@ValidateNested()` com `@Type(() => Classe)`.
5. Use `PartialType` para o DTO de update.
6. Use um DTO de response com `@Expose` e `@Exclude` para evitar vazamento.
7. Padronize o erro com `exceptionFactory` se a API for consumida por front-end, mobile ou outros serviços.
8. Mantenha o `class-transformer` atualizado, porque a versão 0.5.0 corrigiu uma falha de negação de serviço (DoS).

## Regra prática para decorar

| Peça | O que ela faz |
| --- | --- |
| **DTO** | Diz o formato. |
| **`class-validator`** | Diz se está válido. |
| **`class-transformer`** | Converte e serializa. |
| **`ValidationPipe`** | Encaixa isso no pipeline do Nest. |

> [!analogia] Numa versão menos elegante e mais verdadeira
>
> O cliente manda bagunça. O DTO tenta civilizar. O pipe barra o que não presta. O service recebe algo menos vergonhoso.
