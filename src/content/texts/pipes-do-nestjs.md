> [!definicao]
>
> Se os Controllers são os recepcionistas, os **Pipes** são a **triagem** antes de você chegar à recepção. Um Pipe opera nos argumentos que estão sendo passados para o método do Controller.

Eles têm dois objetivos nobres:

- **Transformação:** mudar o formato dos dados, como converter a string `"123"` para o número `123`.
- **Validação:** garantir que os dados estão corretos, como verificar se o e-mail tem um `@` ou se a senha tem 8 caracteres.

> [!atencao] Se um Pipe lançar uma exceção
>
> O método do seu Controller **nem chega a ser executado**. O NestJS corta o processo ali mesmo e retorna um erro amigável para o cliente, geralmente `400 Bad Request`.

## Pipes de transformação

O caso de uso mais comum é converter tipos. Como a URL é texto, tudo que vem dela (params e query) é `string` por padrão.

O NestJS já vem com vários pipes prontos (built-in) para facilitar a sua vida:

- `ParseIntPipe`
- `ParseBoolPipe`
- `ParseFloatPipe`
- `ParseUUIDPipe`
- `ParseArrayPipe`
- `DefaultValuePipe`

O `DefaultValuePipe` define um valor padrão se vier `null` ou `undefined`.

**Exemplo prático:** você quer buscar um usuário por ID. Sem pipe, teria que converter manualmente. Com pipe:

```ts users.controller.ts
import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseBoolPipe,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';

@Controller('users')
export class UsersController {
  // 1. Convertendo string para number automaticamente
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // Aqui dentro, 'id' é garantidamente um number.
    // Se o usuário acessar /users/abc, o Nest retorna erro 400 automaticamente.
    console.log(typeof id); // 'number'
    return `Buscando usuário #${id}`;
  }

  // 2. Garantindo que a string é um UUID
  @Get('uuid/:uuid')
  findByUuid(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return `Buscando por UUID válido: ${uuid}`;
  }

  // 3. Definindo um valor padrão e convertendo
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('active', new DefaultValuePipe(true), ParseBoolPipe) active: boolean,
  ) {
    return `Página ${page} (tipo: ${typeof page}), Ativos: ${active}`;
  }
}
```

Sem o `DefaultValuePipe`, uma chamada sem `active` receberia 400.

## Pipes de validação — o “padrão ouro”

Aqui é onde o NestJS brilha. Em vez de escrever dezenas de `if/else` para checar se o campo `email` existe ou se `age` é pelo menos 18, nós usamos **DTOs** combinados com a biblioteca `class-validator`.

Para isso funcionar, instalamos duas bibliotecas:

```bash
npm i class-validator class-transformer
```

**Passo A — Criar o DTO com as regras.** Você “decora” as propriedades com as regras que elas devem seguir.

**Passo B — Usar no Controller.** Basta tipar o `@Body()` com a classe criada.

```ts create-user.dto.ts
import { IsEmail, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MaxLength(50)
  name: string;

  @IsEmail({}, { message: 'O e-mail fornecido é inválido!' }) // Mensagem customizada
  email: string;

  @IsInt()
  @Min(18)
  age: number;

  @IsOptional() // Campo não obrigatório
  @IsString()
  role?: string;
}
```

```ts users.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto';

@Controller('users')
export class UsersController {
  // Exige o ValidationPipe: aqui, com @UsePipes(ValidationPipe), ou global (veja abaixo)
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    // Se chegou aqui, os dados passaram em todas as regras do DTO!
    return `Criando usuário ${createUserDto.email}`;
  }
}
```

> [!nao] O que acontece se falhar?
>
> Se eu enviar um JSON com `age: 10`, o NestJS retorna **400 Bad Request** com o erro detalhado:
>
> ```json
> {
>   "message": ["age must not be less than 18"],
>   "error": "Bad Request",
>   "statusCode": 400
> }
> ```

O caminho completo da validação:

1. A **request** chega (`POST /users` com JSON).
2. O **ValidationPipe** intercepta.
3. Ele usa o `class-transformer` para converter o JSON simples na classe `CreateUserDto`.
4. Ele usa o `class-validator` para checar os decorators (`@IsEmail` etc.).
5. **Sucesso:** passa o objeto para o Controller.
6. **Falha:** lança uma exceção e retorna HTTP 400.

## Onde ativar os pipes? — escopos

Você pode aplicar pipes em três níveis diferentes.

| Nível | Como | Vale para |
| --- | --- | --- |
| **Parâmetro** | `@Body(new ValidationPipe()) body: Dto` | Só aquele parâmetro |
| **Método ou controller** | `@UsePipes(new ValidationPipe())` | A rota ou a classe inteira |
| **Global (recomendado)** | `app.useGlobalPipes(...)` no `main.ts` | A aplicação inteira |

O nível global é a melhor prática para o `ValidationPipe`: você configura uma vez, e pronto.

```ts main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Ativa a validação globalmente
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove chaves que não estão no DTO (segurança!)
      forbidNonWhitelisted: true, // Retorna erro se vierem chaves extras
      transform: true, // Transforma o payload em instância da classe DTO
    }),
  );

  await app.listen(3000);
}
void bootstrap();
```

## Dica avançada de segurança — whitelist

Note que, no exemplo global, usei `whitelist: true`. Isso é **vital**. Imagine que um usuário malicioso envie um campo que não existe no DTO:

```json
{
  "name": "Hacker",
  "email": "hacker@evil.com",
  "age": 30,
  "isAdmin": true
}
```

- Só com `whitelist: true`, o NestJS **remove** silenciosamente o `isAdmin` antes de entregar o objeto ao seu Controller.
- Com `forbidNonWhitelisted: true` também, a requisição inteira é recusada com 400.

Nos dois casos, você previne ataques de *Mass Assignment*.

## Pipe customizado

O verdadeiro “nível sênior” aparece quando você cria pipes que usam **Injeção de Dependência** e fazem operações assíncronas, como consultar o banco antes mesmo de a requisição chegar ao Service.

Um exemplo clássico e extremamente útil é o `ParseUserPipe`. Em vez de receber apenas um ID e ter que buscar o usuário dentro de todos os seus métodos, o Pipe já entrega o **objeto completo** ou retorna **404 Not Found** automaticamente.

- **Pipe:** implementa a interface `PipeTransform` e tem o método `transform()`.
- **Controller:** fica muito mais limpo, sem `if (!user) throw ...` em todo lugar.

```ts parse-user.pipe.ts
import { Injectable, NotFoundException, PipeTransform } from '@nestjs/common';
import { User } from './user.entity';
import { UsersService } from './users.service';

@Injectable()
export class ParseUserPipe implements PipeTransform<string, Promise<User>> {
  // Injeção de dependência: o Pipe pode usar os seus Services!
  constructor(private readonly usersService: UsersService) {}

  async transform(value: string): Promise<User> {
    // 'value' é o que vem da rota (o ID)
    const user = await this.usersService.findOne(value);

    if (!user) {
      // Se não encontrar, o Pipe já corta a requisição aqui
      throw new NotFoundException(`Usuário com ID ${value} não encontrado`);
    }

    // O que eu retornar aqui é o que o Controller vai receber
    return user;
  }
}
```

```ts users.controller.ts
import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ParseUserPipe } from './parse-user.pipe';
import { UpdateUserDto } from './update-user.dto';
import { User } from './user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  // O parâmetro 'user' já vem como um objeto completo
  findOne(@Param('id', ParseUserPipe) user: User) {
    return user;
  }

  @Patch(':id')
  update(
    @Param('id', ParseUserPipe) user: User, // Já sei que o usuário existe
    @Body() updateDto: UpdateUserDto,
  ) {
    return this.usersService.update(user.id, updateDto);
  }
}
```

## O próximo nível — pipe genérico

Se vários módulos precisam da mesma coisa, o ideal é criar algo reutilizável: um Pipe que busca **qualquer** entidade pelo ID.

Aqui há uma pegadinha: o Nest não sabe injetar o nome da entidade nem a classe do service no construtor. Por isso, uma função recebe os dois e devolve a classe do Pipe pronta. É o que o Nest chama de **mixin**.

```ts entity-by-id.pipe.ts
import {
  Injectable,
  mixin,
  NotFoundException,
  PipeTransform,
  Type,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

interface EntityService {
  findOne(id: string): unknown;
}

export function EntityByIdPipe(
  serviceType: Type<EntityService>,
  entityName: string,
): Type<PipeTransform> {
  @Injectable()
  class EntityByIdPipeMixin implements PipeTransform {
    // Referência para buscar services dinamicamente
    constructor(private readonly moduleRef: ModuleRef) {}

    async transform(id: string) {
      // Busca o service correspondente no contêiner de DI do Nest
      const service = this.moduleRef.get(serviceType, { strict: false });
      const entity = await service.findOne(id);

      if (!entity) {
        throw new NotFoundException(`${entityName} com ID ${id} não encontrado`);
      }

      return entity;
    }
  }

  return mixin(EntityByIdPipeMixin);
}
```

```ts products.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { EntityByIdPipe } from './entity-by-id.pipe';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  @Get(':id')
  findOne(@Param('id', EntityByIdPipe(ProductsService, 'Produto')) product: Product) {
    return product;
  }
}
```

> [!sim] Por que isso é “avançado”?
>
> - **Separação de preocupações (SoC):** o Controller só lida com a orquestração. Garantir que o recurso existe fica no Pipe.
> - **DRY (Don't Repeat Yourself):** você elimina a verificação repetida em vários controllers.
> - **Fail-fast:** a aplicação para o processamento o mais cedo possível, economizando recursos.

> [!atencao] Considerações de performance
>
> - **Custo de I/O:** cada vez que o Pipe roda, ele faz uma consulta. Com muitos middlewares, guards e pipes consultando, você pode sobrecarregar o banco.
> - **Cache:** em sistemas de alta performance, é comum o Pipe checar primeiro um cache (Redis) antes de ir ao banco principal.
