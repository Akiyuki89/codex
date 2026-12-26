> [!definicao]
>
> `@ResolveField` é o resolver de **um campo**. É ali que mora o [N+1](/conceitos/problema-n-mais-1), e é ali que entra o [DataLoader](/conceitos/dataloader).

> [!analogia] A sacola da visita
>
> Quem entra na loja ganha uma **sacola nova** na porta. Ela é usada em todos os corredores e **devolvida na saída**. Ninguém herda a sacola de outro cliente.

## Loaders no context

```ts app.module.ts
GraphQLModule.forRootAsync<ApolloDriverConfig>({
  driver: ApolloDriver,
  imports: [AutoresModule],
  inject: [AutoresService],
  useFactory: (autores: AutoresService) => ({
    autoSchemaFile: "schema.gql",
    context: ({ req }: { req: Request }) => ({
      req,
      loaders: {
        autorPorId: new DataLoader((ids: readonly string[]) => autores.porIds(ids)),
      },
    }),
  }),
});
```

O `AutoresModule` precisa **exportar** o `AutoresService`. E `porIds` devolve na **mesma ordem** dos ids.

## Usando no campo

```ts livros.resolver.ts
import { Context, Parent, ResolveField, Resolver } from "@nestjs/graphql";

@Resolver(() => Livro)
export class LivrosResolver {
  @ResolveField(() => Autor)
  autor(@Parent() livro: Livro, @Context() { loaders }: Contexto) {
    return loaders.autorPorId.load(livro.autorId);
  }
}
```

No teste, 6 livros de 2 autores fizeram **uma** busca de autores.

## E o escopo de requisição?

| Jeito | Prós | Contras |
| --- | --- | --- |
| No **context** | Leve, resolvers continuam únicos | Um pouco mais de configuração |
| Provider com `Scope.REQUEST` | Injeta no construtor | O resolver e tudo o que depende dele são **recriados** a cada requisição |

> [!nao] Escopo de requisição e subscription
>
> O Nest registra um erro na subida: *Resolvers that register subscriptions must be static*. Com loaders no context, o problema não existe. Se preferir o provider, deixe as subscriptions em **outro resolver**.
