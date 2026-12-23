> [!definicao]
>
> **Serialization** é o passo que transforma o objeto retornado pelo controller no JSON que o cliente recebe. É ali que você decide **o que sai e o que fica**.

> [!analogia] A alfândega da saída
>
> O DTO de entrada confere a mala de quem chega. A serialização confere a de quem vai embora, para ninguém sair com o `passwordHash` na bagagem.

```fluxo
Controller retorna o objeto
ClassSerializerInterceptor
JSON filtrado
```

O básico de entrada e saída já está em [DTOs](/conceitos/validacao-com-dto). Aqui o foco é a resposta.

## Ligando para a aplicação toda

O Nest já traz o `ClassSerializerInterceptor`. Registrado como global, ele vale para todas as rotas:

```ts app.module.ts
import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { UsersController } from './users.controller';

@Module({
  controllers: [UsersController],
  providers: [{ provide: APP_INTERCEPTOR, useClass: ClassSerializerInterceptor }],
})
export class AppModule {}
```

## Os três decorators

| Decorator | O que faz |
| --- | --- |
| `@Exclude()` | Tira o campo da resposta. Em cima da classe, tira tudo que não for exposto. |
| `@Expose()` | Inclui o campo ou um getter. |
| `@Transform()` | Muda o valor antes de sair. |

## Exemplo

```ts user-response.dto.ts
import { Exclude, Expose, Transform } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  email: string;

  // Sai só a data, sem a hora
  @Expose()
  @Transform(({ value }) => (value as Date).toISOString().slice(0, 10), {
    toPlainOnly: true,
  })
  createdAt: Date;

  // Só aparece para quem usa o grupo "admin"
  @Expose({ groups: ['admin'] })
  role: string;

  // Sem @Expose(), nunca sai
  passwordHash: string;
}
```

```ts users.controller.ts
import { Controller, Get, SerializeOptions } from '@nestjs/common';
import { UserResponseDto } from './user-response.dto';

const user = {
  id: 1,
  email: 'ana@example.com',
  createdAt: new Date('2026-01-15T10:00:00Z'),
  role: 'editor',
  passwordHash: 'segredo',
};

@Controller()
export class UsersController {
  @Get('users/1')
  @SerializeOptions({ type: UserResponseDto })
  findOne() {
    return user;
  }

  @Get('admin/users/1')
  @SerializeOptions({ type: UserResponseDto, groups: ['admin'] })
  findOneAsAdmin() {
    return user;
  }
}
```

O objeto é o mesmo, mas cada rota mostra uma parte:

```json GET /users/1
{
  "id": 1,
  "email": "ana@example.com",
  "createdAt": "2026-01-15"
}
```

```json GET /admin/users/1
{
  "id": 1,
  "email": "ana@example.com",
  "createdAt": "2026-01-15",
  "role": "editor"
}
```

> [!atencao] Grupo não é permissão
>
> O `groups` só escolhe os campos. Quem decide se a pessoa pode acessar a rota de admin é o [Guard](/conceitos/guards-do-nestjs).

## Lista de permitidos ou de proibidos?

> [!sim] Lista de permitidos
>
> - `@Exclude()` na classe e `@Expose()` em cada campo público.
> - Uma coluna nova no banco **não** aparece sozinha na API.

> [!nao] Lista de proibidos
>
> - `@Exclude()` só no `passwordHash`.
> - Alguém cria a coluna `cpf`, e ela vaza até alguém perceber.

## Erros comuns

### 1. Retornar um objeto comum sem `type`

O interceptor não sabe qual classe usar, e tudo sai, inclusive a senha. Use o `@SerializeOptions` ou devolva uma instância da classe.

### 2. Usar `@Res()` sem `passthrough`

A resposta passa a ser responsabilidade sua, e o interceptor não filtra nada.

### 3. Esquecer o `toPlainOnly`

Com `type`, o objeto vira classe e depois vira JSON. Sem essa opção, o `@Transform` roda nas duas vezes.

### 4. Devolver a entity direto

O contrato da API passa a mudar junto com o banco. Tenha um DTO de resposta.

## Quando usar

Em toda rota que devolve dados vindos do banco. Se o projeto usa Zod ou outra biblioteca de schema, o Nest 12 tem uma alternativa: o `StandardSchemaSerializerInterceptor`, que filtra a resposta por um schema em vez de uma classe.
