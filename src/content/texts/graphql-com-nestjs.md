> [!definicao]
>
> No NestJS, o **resolver** faz o papel do *controller*. O resto (módulos, serviços, injeção) é o mesmo que você já conhece.

> [!analogia] Mais um balcão
>
> A empresa já tem o balcão REST. O GraphQL é **outro balcão**, com outro tipo de formulário. Os **setores** que fazem o trabalho são os mesmos.

## Instalação

```bash
npm install @nestjs/graphql @nestjs/apollo @apollo/server@5 @as-integrations/express5@1 graphql@16
```

> [!atencao] Fixe as versões
>
> Sem os números, o npm pega o Apollo Server 6 e o `graphql` 17, e a instalação para com **conflito**: o `@nestjs/apollo` 14 aceita só o Apollo Server 5.

```ts app.module.ts
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: "schema.gql", // gera o contrato
      sortSchema: true,
    }),
    LivrosModule,
  ],
})
export class AppModule {}
```

Fora de produção, abra `/graphql` no navegador: aparece o **GraphiQL**, um editor para testar.

## Tipos

```ts livro.model.ts
import { Field, ID, InputType, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import { IsUUID, MinLength } from "class-validator";

export enum Genero {
  ROMANCE = "romance",
  POESIA = "poesia",
}
registerEnumType(Genero, { name: "Genero" });

@ObjectType({ description: "Um livro à venda" })
export class Livro {
  @Field(() => ID)
  id: string;

  @Field()
  titulo: string;

  @Field(() => Int, { nullable: true })
  paginas?: number;

  @Field(() => Genero)
  genero: Genero;

  autorId: string; // sem @Field: não aparece na API
}

@InputType()
export class CriarLivroInput {
  @Field()
  @MinLength(3)
  titulo: string;

  @Field(() => ID)
  @IsUUID()
  autorId: string;
}
```

| No TypeScript | No `@Field` |
| --- | --- |
| `string`, `boolean`, `Date` | Pode deixar `@Field()` |
| `number` | Vira `Float`. Para inteiro, `() => Int` |
| Listas | Sempre `() => [Livro]` |
| Opcional | Diga `{ nullable: true }`, só o `?` não basta |

## Resolver

```ts livros.resolver.ts
import { Args, ID, Mutation, Query, Resolver } from "@nestjs/graphql";

@Resolver(() => Livro)
export class LivrosResolver {
  constructor(private readonly livros: LivrosService) {}

  @Query(() => Livro, { nullable: true })
  livro(@Args("id", { type: () => ID }) id: string) {
    return this.livros.porId(id);
  }

  @Mutation(() => Livro)
  criarLivro(@Args("dados") dados: CriarLivroInput) {
    return this.livros.criar(dados);
  }
}
```

O resolver entra em `providers`, e não em `controllers`. Para `Livro.autor`, veja o [DataLoader no NestJS](/conceitos/dataloader-no-nestjs).

> [!sim] Menos repetição
>
> O plugin `@nestjs/graphql`, ligado no `nest-cli.json`, lê os tipos do TypeScript e dispensa a maioria dos `@Field()`. E `PartialType(CriarLivroInput)` cria a versão de atualização.
