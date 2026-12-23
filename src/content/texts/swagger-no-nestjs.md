> [!definicao]
>
> No NestJS, **Swagger/OpenAPI** é a camada que transforma os seus controllers e DTOs em uma especificação OpenAPI, usada pela interface de documentação, pela geração de clientes, por testes e por integrações.

Quem faz isso é o pacote `@nestjs/swagger`, com duas peças:

- **`DocumentBuilder`:** monta os dados de base, como título, descrição, versão e tags.
- **`SwaggerModule`:** varre as rotas HTTP e gera o documento.

```fluxo
Controllers e DTOs
Documento OpenAPI
Interface do Swagger
```

## Bootstrap básico

```bash
npm i @nestjs/swagger
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Users API')
    .setDescription('Documentação da API de usuários')
    .setVersion('1.0')
    .addTag('users')
    .addBearerAuth()
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, documentFactory);

  await app.listen(3000);
}
void bootstrap();
```

Esse é o mínimo para subir a interface. Ela fica em `/docs`, e o documento em JSON, em `/docs-json`.

> [!atencao] A documentação fica aberta
>
> Qualquer pessoa que alcance a aplicação consegue abrir essas rotas, e os guards não valem para elas. Em produção, não chame o `setup()` ou proteja os caminhos com um middleware registrado antes dele.

## Decorators mais importantes

O Nest exporta vários decorators com o prefixo `Api`. Os mais usados:

| Para documentar | Decorators |
| --- | --- |
| **O endpoint** | `@ApiTags`, `@ApiOperation`, `@ApiBearerAuth` |
| **A entrada** | `@ApiParam`, `@ApiQuery`, `@ApiHeader`, `@ApiBody` |
| **A saída** | `@ApiResponse`, `@ApiOkResponse`, `@ApiCreatedResponse`, `@ApiBadRequestResponse` etc. |
| **O schema** | `@ApiProperty`, `@ApiPropertyOptional`, `@ApiHideProperty`, `@ApiSchema`, `@ApiExtraModels` |

```ts users.controller.ts
import { Body, Controller, Get, Param, ParseBoolPipe, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um usuário' })
  @ApiCreatedResponse({ type: UserResponseDto, description: 'Usuário criado com sucesso' })
  @ApiBadRequestResponse({ description: 'Payload inválido' })
  create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca usuário por ID' })
  @ApiParam({ name: 'id', description: 'ID do usuário', example: 'usr_123' })
  @ApiOkResponse({ type: UserResponseDto })
  findOne(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  @Get()
  @ApiQuery({ name: 'active', required: false, example: true })
  @ApiOkResponse({ type: [UserResponseDto] })
  findAll(
    @Query('active', new ParseBoolPipe({ optional: true })) active?: boolean,
  ): Promise<UserResponseDto[]> {
    return this.usersService.findAll(active);
  }
}
```

O `@ApiResponse()` é a base das respostas, e os outros, como `@ApiOkResponse()`, são atalhos para um status.

## Schemas a partir de DTOs

O Swagger do Nest lê `@Body()`, `@Query()` e `@Param()` para gerar a documentação, mas não consegue descobrir tudo sozinho. Por isso, nos DTOs, você usa `@ApiProperty()` e `@ApiPropertyOptional()`.

> [!nao] Sem isso e sem o plugin
>
> O schema do DTO aparece vazio.

```ts create-user.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'Nome completo do usuário',
    example: 'Akiyuki Tanaka',
    minLength: 3,
    maxLength: 120,
  })
  @IsString()
  @Length(3, 120)
  name: string;

  @ApiProperty({
    description: 'E-mail único',
    example: 'akiyuki@example.com',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: 'Biografia curta',
    example: 'System Architect',
  })
  @IsOptional()
  @IsString()
  bio?: string;
}
```

O `@ApiProperty()` aceita `description`, `minimum`, `default`, `type`, `example` e outras propriedades de schema. O `@ApiPropertyOptional()` é o atalho para campo não obrigatório.

## Examples — onde e como usar

Em uma propriedade, use `example` para um exemplo único ou `examples` para vários, com nome:

```ts
@ApiProperty({ example: 'persian' })
breed: string;
```

```ts
@ApiProperty({
  examples: {
    Persian: { value: 'persian' },
    Siamese: { value: 'siamese' },
  },
})
breed: string;
```

Em parâmetros e queries, a ideia é a mesma:

```ts
@ApiParam({ name: 'id', example: 'usr_123' })
@ApiQuery({ name: 'role', example: 'admin', required: false })
```

E, quando o corpo não é um DTO simples, você pode declarar o schema à mão:

```ts
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      name: { type: 'string', example: 'Error' },
      status: { type: 'number', example: 400 },
    },
    required: ['name', 'status'],
  },
})
```

> [!sim] Minha recomendação prática
>
> Use examples para mostrar um **payload realista**, não um exemplo genérico, tipo `"string"` e `0`, porque isso só serve para irritar quem integra.

## Arrays, enums e tipos complexos

### Arrays

Indique o tipo dos itens manualmente ou use `isArray: true`. O plugin detecta arrays sozinho em muitos casos.

```ts
@ApiProperty({ type: [String] })
names: string[];
```

### Enums

O `enumName` faz o enum virar um schema reutilizável, em vez de ser repetido em vários lugares. Isso evita que geradores de cliente criem enums duplicados.

```ts
export enum UserRole {
  ADMIN = 'Admin',
  MODERATOR = 'Moderator',
  USER = 'User',
}

export class UserRoleDto {
  @ApiProperty({ enum: UserRole, enumName: 'UserRole' })
  role: UserRole;
}
```

### Matrizes e estruturas profundas

Quando o tipo é complexo demais, como `number[][]`, declare o schema na mão.

```ts
@ApiProperty({
  type: 'array',
  items: {
    type: 'array',
    items: { type: 'number' },
  },
})
coords: number[][];
```

## `@ApiBody`, `@ApiQuery`, `@ApiParam` e `@ApiHeader`

Use estes decorators quando quiser documentar a entrada explicitamente.

O `@ApiBody` é útil para arrays, payloads que o Nest não descobre direito, payload raw e `multipart/form-data`. O caso do array existe porque o TypeScript não guarda o tipo dos itens:

```ts
@Post('bulk')
@ApiBody({ type: [CreateUserDto] })
createBulk(@Body() usersDto: CreateUserDto[]) {}
```

Os outros três descrevem a query, a rota e os headers customizados:

```ts
@ApiQuery({ name: 'role', enum: UserRole, required: false })
@ApiParam({ name: 'id', description: 'ID do usuário' })
@ApiHeader({ name: 'X-Tenant-Id', description: 'Identificador do tenant' })
```

## Responses bem feitas

Documentar só `200 OK` e fingir que o resto não existe é comportamento clássico de equipe que depois culpa “quem consumiu errado”.

```ts
@ApiOkResponse({ type: UserResponseDto, description: 'Usuário encontrado' })
@ApiBadRequestResponse({ description: 'Payload inválido' })
@ApiNotFoundResponse({ description: 'Usuário não encontrado' })
```

> [!sim] Documente pelo menos
>
> - Sucesso.
> - Erro de validação.
> - Não encontrado.
> - Não autenticado e proibido, se existir auth.
> - Conflito, se fizer sentido no domínio.

## Polimorfismo — `@ApiExtraModels` e `getSchemaPath`

Quando um model não aparece diretamente no controller, o Swagger não o inspeciona sozinho. Para isso, existe o `@ApiExtraModels()` ou a opção `extraModels` do `createDocument()`.

```ts pet-wrapper.dto.ts
import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';

class CatDto {
  @ApiProperty()
  name: string;
}

class DogDto {
  @ApiProperty()
  name: string;
}

@ApiExtraModels(CatDto, DogDto)
export class PetWrapperDto {
  @ApiProperty({
    oneOf: [{ $ref: getSchemaPath(CatDto) }, { $ref: getSchemaPath(DogDto) }],
  })
  pet: CatDto | DogDto;
}
```

Para combinar schemas, há `oneOf`, `anyOf` e `allOf`. O `getSchemaPath()` cria a referência ao model extra. Isso é ótimo para:

- payloads polimórficos;
- respostas com tipos alternativos;
- envelopes genéricos.

## Nomes e campos internos

### `@ApiSchema`

Por padrão, o schema tem o nome da classe, como `CreateUserDto`. Este decorator separa o nome interno da classe do nome público no contrato.

```ts
@ApiSchema({ name: 'CreateUserRequest' })
export class CreateUserDto {}
```

### `@ApiHideProperty`

Mantém um campo na classe, mas o esconde da documentação.

```ts user-response.dto.ts
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiHideProperty()
  internalFlags: string[];
}
```

---

> [!atencao] Esconder da documentação não é esconder da resposta
>
> O campo continua saindo no JSON. Use o `@ApiHideProperty` com parcimônia: campo escondido demais normalmente é sinal de model mal separado. Melhor ainda é ter um DTO de response limpo.

## CLI plugin — quando vale a pena

O plugin do Swagger existe porque o TypeScript não guarda tudo em runtime: propriedades, opcionalidade e alguns tipos se perdem. Ele reduz o boilerplate:

- anota os DTOs com `@ApiProperty`;
- marca `required` conforme o `?`;
- descobre `type` e `enum`;
- mapeia os valores padrão;
- aproveita as validações do `class-validator`;
- gera descrições e exemplos a partir dos comentários, se configurado;
- adiciona os decorators de response aos endpoints.

Para ligar, configure o `nest-cli.json`:

```json
{
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "plugins": ["@nestjs/swagger"]
  }
}
```

Por padrão, ele só analisa arquivos terminados em `.dto.ts` e `.entity.ts`.

> [!sim] Em projeto real, eu gosto desta abordagem
>
> - Plugin para reduzir a repetição.
> - Decorators manuais nos pontos importantes.
> - Examples e descriptions escritos com intenção, não deixados ao acaso.

Porque automação ajuda, mas não adivinha contexto. Infelizmente, ainda não inventaram um plugin que entenda domínio mal modelado.

## Upload de arquivo

Combine `@ApiConsumes('multipart/form-data')` com `@ApiBody()` e um DTO com campo binário:

```ts files.controller.ts
import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiProperty } from '@nestjs/swagger';

class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: unknown;
}

@Controller('files')
export class FilesController {
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'Arquivo do usuário', type: FileUploadDto })
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return { name: file.originalname, size: file.size };
  }
}
```

O tipo `Express.Multer.File` vem do pacote `@types/multer`.

## Specs separadas

Se a sua aplicação é grande, você pode gerar uma especificação por módulo, com `include`, e até montar várias interfaces, com um menu para alternar entre elas.

```ts
const adminFactory = () =>
  SwaggerModule.createDocument(app, adminConfig, { include: [AdminModule] });
SwaggerModule.setup('docs/admin', app, adminFactory);

const publicFactory = () =>
  SwaggerModule.createDocument(app, publicConfig, { include: [PublicModule] });
SwaggerModule.setup('docs/public', app, publicFactory);
```

Isso é muito útil para:

- backoffice e consumidor final;
- admin e API pública;
- módulos internos distintos;
- monólito modular que já cresceu além do bom senso inicial.

## Padrão que eu recomendo

### No DTO

Sempre documente os campos importantes, com descrição e exemplo realista.

### No Controller

Sempre documente tag, summary, params e queries relevantes, body (quando necessário), respostas principais e auth (se houver).

---

```ts
@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {}
```

O `@ApiBearerAuth()` só funciona com o `.addBearerAuth()` no `DocumentBuilder`, como no bootstrap.

## Erros clássicos

### 1. DTO sem `@ApiProperty` e sem plugin

O resultado é um schema vazio ou incompleto.

### 2. Exemplo fake demais

`"string"`, `"string2"`, `0`. Isso não documenta, só ocupa espaço.

### 3. Response não documentada

O endpoint devolve paginação, mas, no Swagger, parece um objeto simples.

### 4. Enum sem `enumName`

Depois, o gerador de cliente duplica o enum em vários lugares.

### 5. Polimorfismo sem `@ApiExtraModels`

A spec fica incompleta ou errada.

### 6. Entity de banco como response pública

Aí você documenta o que não deveria expor e ainda normaliza esse erro.

## Regra prática

- **Decorators de operação:** documentam o endpoint.
- **Decorators de propriedade:** documentam o schema.
- **Examples:** mostram o uso real.
- **Responses:** mostram o contrato de sucesso e de erro.
- **Extra models e schemas à mão:** resolvem os casos em que o Nest não descobre o tipo.
