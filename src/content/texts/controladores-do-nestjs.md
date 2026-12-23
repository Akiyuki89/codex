> [!definicao]
>
> No **NestJS**, os **Controllers** são o “rosto” da sua aplicação. Eles são responsáveis por receber as requisições de entrada (requests) e retornar as respostas (responses) para o cliente.

> [!analogia] A analogia do recepcionista
>
> Imagine o Controller como o recepcionista de um grande prédio corporativo (a sua API). Ele decide para qual departamento (Service) a pessoa deve ser encaminhada, com base no pedido dela.

## O básico — anatomia de um Controller

Para criar um Controller, usamos o decorator `@Controller()`. Ele agrupa um conjunto de rotas sob um prefixo comum, como `/users`.

```ts users.controller.ts
import { Controller, Get } from '@nestjs/common';

@Controller('users') // Prefixo da rota: /users
export class UsersController {
  @Get() // Mapeia requisições GET para /users
  findAll(): string {
    return 'Retorna todos os usuários';
  }
}
```

O NestJS usa decorators de verbo HTTP para definir as rotas:

- `@Get()`
- `@Post()`
- `@Put()`
- `@Patch()`
- `@Delete()`

## Manipulando dados de entrada

A mágica acontece quando precisamos extrair dados da requisição. O NestJS tem um decorator para cada parte dela.

| Decorator | Fonte dos dados | Exemplo | Uso principal |
| --- | --- | --- | --- |
| **`@Param()`** | Caminho da URL | `/users/123` | Identificar um recurso único (ID, slug). |
| **`@Query()`** | Query string da URL | `/users?role=admin` | Filtrar, ordenar e paginar listas. |
| **`@Body()`** | Corpo da requisição | JSON no corpo | Criar ou atualizar dados complexos. |

### `@Param()` — parâmetros de rota

Captura valores dinâmicos que fazem parte da URL. Em geral, identifica um recurso específico (ID).

- **Cenário:** “Quero pegar o usuário com ID 5.”
- **Requisição:** `GET /users/5`

```ts
import { Controller, Get, Param } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Get(':id') // O ':' indica que é um parâmetro dinâmico
  findOne(@Param('id') id: string): string {
    return `Retornando o usuário #${id}`;
  }
}
```

Também dá para receber o objeto inteiro, com `@Param() params: { id: string }`, e ler `params.id`. Pegar só o campo, como acima, é a abordagem mais limpa.

> [!atencao] Nota de Tech Lead
>
> Por padrão, parâmetros de rota são sempre **strings**. Se você precisa de um número, deve convertê-lo ou usar o `ParseIntPipe`.

### `@Query()` — parâmetros de consulta

Captura os dados que vêm depois do `?` na URL. São usados geralmente para **filtros, ordenação e paginação**.

- **Cenário:** “Quero listar usuários, mas apenas os ativos, limitados a 10 resultados.”
- **Requisição:** `GET /users?active=true&limit=10`

```ts
import { Controller, Get, ParseBoolPipe, ParseIntPipe, Query } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Get()
  findAll(
    @Query('active', ParseBoolPipe) active: boolean,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    return `Listando usuários (Ativos: ${active}, Limite: ${limit})`;
  }

  // Ou pegando o objeto inteiro
  @Get('filter')
  filterAll(@Query() queryParams: Record<string, string>) {
    return `Filtros: ${JSON.stringify(queryParams)}`;
  }
}
```

Sem os pipes, `active` e `limit` chegariam como texto, mesmo com os tipos `boolean` e `number` no código.

### `@Body()` — corpo da requisição

Usado principalmente em requisições `POST`, `PUT` e `PATCH`, para enviar os dados (payload) que criam ou atualizam recursos.

- **Cenário:** “Quero cadastrar um novo usuário com nome e e-mail.”
- **Requisição:** `POST /users`

```ts
import { Body, Controller, Post } from '@nestjs/common';

// Definindo o formato esperado (DTO)
class CreateUserDto {
  name: string;
  email: string;
  age: number;
}

@Controller('users')
export class UsersController {
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return `Usuário ${createUserDto.name} criado com sucesso!`;
  }

  // Extraindo apenas um campo específico do body
  @Post('email-only')
  updateEmail(@Body('email') email: string) {
    return `Atualizando apenas o e-mail para: ${email}`;
  }
}
```

## Exemplo real — unindo tudo

Os três conceitos juntos, em um e-commerce:

```ts products.controller.ts
import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';

// DTOs (Data Transfer Objects): contratos de dados
class CreateProductDto {
  name: string;
  price: number;
}

class ListProductQueryDto {
  category?: string;
  page?: string;
}

@Controller('products')
export class ProductsController {
  // 1. QUERY: listar produtos com filtro
  // GET /products?category=eletronicos&page=1
  @Get()
  findAll(@Query() query: ListProductQueryDto) {
    const { category, page } = query;
    return `Listando produtos da categoria ${category || 'todas'}, página ${page || 1}`;
  }

  // 2. PARAM: buscar um produto específico
  // GET /products/123
  @Get(':id')
  findOne(@Param('id') id: string) {
    return `Detalhes do produto ID: ${id}`;
  }

  // 3. BODY: criar um novo produto
  // POST /products
  // Body: { "name": "Mouse", "price": 50 }
  @Post()
  create(@Body() productDto: CreateProductDto) {
    return `Produto ${productDto.name} criado com preço R$ ${productDto.price}`;
  }

  // 4. MISTO: o param diz QUAL produto, e o body diz O QUE muda
  // PATCH /products/123
  // Body: { "price": 45 }
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateData: Partial<CreateProductDto>) {
    return `Atualizando ${Object.keys(updateData).join(', ')} do produto ${id}`;
  }
}
```

> [!atencao] PUT ou PATCH?
>
> O `PUT` substitui o recurso inteiro. Para mudar só alguns campos, como o preço, o verbo é o `PATCH`.

## Dicas de ouro

Se você está estruturando um projeto sério, estas são as práticas recomendadas.

### Use DTOs (Data Transfer Objects)

Nunca use `any` ou tipos soltos no `@Body()`. Crie classes, como o `CreateUserDto`. Isso permite usar bibliotecas como a `class-validator` para validar os dados automaticamente, antes mesmo de entrarem no seu método.

### Status code e headers

Às vezes o padrão (201 para `POST` e 200 para os outros verbos) não é suficiente.

- **`@HttpCode(204)`:** para endpoints que não retornam conteúdo.
- **`@Header('Cache-Control', 'no-store')`:** para definir headers de resposta.

---

Os **pipes** transformam e validam os dados. O mais útil para rotas é o `ParseIntPipe`:

```ts
@Get(':id')
// Se o usuário mandar "abc", o Nest retorna erro 400 automaticamente.
// Se mandar "1", o 'id' chega aqui como number, não string.
findOne(@Param('id', ParseIntPipe) id: number) {
  return typeof id; // 'number'
}
```

E cuidado com a **ordem das rotas**: as estáticas devem vir antes das dinâmicas.

> [!sim] Correto
>
> 1. `@Get('active')` busca os usuários ativos.
> 2. `@Get(':id')` busca o usuário por ID.

> [!nao] Errado
>
> Se você inverter, ao acessar `/users/active`, o Nest vai achar que “active” é o `:id` do usuário.
