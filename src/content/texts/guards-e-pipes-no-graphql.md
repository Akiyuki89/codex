> [!definicao]
>
> Guards, pipes e interceptors funcionam no GraphQL. A diferença é que a requisição não está onde o HTTP comum a coloca: é preciso o `GqlExecutionContext`.

> [!analogia] Mesmo segurança, outra entrada
>
> O segurança é o mesmo da porta principal. Só que, nesta entrada, o crachá vem **dentro de um envelope**. O adaptador abre o envelope.

## Guard e usuário atual

```ts login.guard.ts
import {
  createParamDecorator,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";

@Injectable()
export class LoginGuard implements CanActivate {
  canActivate(contexto: ExecutionContext) {
    const { usuario } = GqlExecutionContext.create(contexto).getContext();
    if (!usuario) throw new UnauthorizedException();
    return true;
  }
}

export const UsuarioAtual = createParamDecorator((_: unknown, contexto: ExecutionContext) =>
  GqlExecutionContext.create(contexto).getContext().usuario,
);
```

```ts pedidos.resolver.ts
@Resolver(() => Pedido)
@UseGuards(LoginGuard)
export class PedidosResolver {
  constructor(private readonly pedidos: PedidosService) {}

  @Query(() => [Pedido])
  meusPedidos(@UsuarioAtual() usuario: Usuario) {
    return this.pedidos.doUsuario(usuario.id);
  }
}
```

## Quem faz o quê

| Peça | No GraphQL |
| --- | --- |
| [**Guard**](/conceitos/guards-do-nestjs) | Login e papel, antes do resolver |
| **Pipe** | O `ValidationPipe` global valida os `@InputType()` |
| **Interceptor** | Tempo e tracing. O nome do campo está em `getInfo().fieldName` |

Por padrão, os guards e interceptors **não rodam nos `@ResolveField`**, porque isso multiplicaria o custo. Se precisar, ligue com `fieldResolverEnhancers: ["guards"]`.

## Os erros que chegam ao cliente

O que o teste mostrou:

| Você lança | O cliente recebe |
| --- | --- |
| `UnauthorizedException` | `UNAUTHENTICATED` |
| `ForbiddenException` | `FORBIDDEN` |
| Falha no `ValidationPipe` | `BAD_REQUEST`, com a lista de problemas |
| `NotFoundException` | **`INTERNAL_SERVER_ERROR`** |
| `Error("senha=…")` | `INTERNAL_SERVER_ERROR` **com a mensagem** |

As duas últimas linhas precisam de ajuda:

```ts formatar-erro.ts
import type { GraphQLFormattedError } from "graphql";

export function formatarErro(erro: GraphQLFormattedError): GraphQLFormattedError {
  const original = erro.extensions?.originalError as { statusCode?: number } | undefined;
  if (original?.statusCode === 404) {
    return { ...erro, extensions: { code: "NOT_FOUND" } };
  }
  if (erro.extensions?.code === "INTERNAL_SERVER_ERROR") {
    return { message: "Erro interno", extensions: { code: "INTERNAL_SERVER_ERROR" } };
  }
  return erro;
}
```

Passe em `GraphQLModule.forRoot({ formatError: formatarErro })`.

## Subscriptions com login

```ts app.module.ts
GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  autoSchemaFile: "schema.gql",
  subscriptions: {
    "graphql-ws": {
      onConnect: async (conexao) => {
        const usuario = await lerUsuario(conexao.connectionParams?.authorization as string);
        if (!usuario) return false;
        Object.assign(conexao.extra as object, { usuario });
      },
    },
  },
  context: async ({ req, extra }) => ({
    usuario: extra?.usuario ?? (await lerUsuario(req?.headers.authorization)),
  }),
});
```

```ts
@Subscription(() => Pedido, {
  filter: (evento, _args, contexto) =>
    evento.pedidoMudou.clienteId === contexto.usuario.id,
})
pedidoMudou() {
  return this.pubSub.asyncIterableIterator("pedidoMudou");
}
```

O mesmo `LoginGuard` serve para query, mutation e subscription, porque os três leem `usuario` do context.
