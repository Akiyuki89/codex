> [!definicao]
>
> O **context** é um objeto criado **a cada requisição** e entregue a todos os resolvers.

> [!analogia] A pulseira do hotel
>
> Feita na recepção, ela diz **quem é você**, qual é o seu quarto e o que está incluso. Todo setor lê a mesma pulseira. Outro hóspede tem **outra**.

## Montando

```animacao
um-context-por-requisicao
```

```ts context.ts
export interface Contexto {
  usuario: { id: string; tenantId: string } | null;
  requestId: string;
  pedidos: PedidosService;
  loaders: Loaders;
}
```

```ts servidor.ts
import { randomUUID } from "node:crypto";

// Uma vez só, na subida do servidor
const banco = criarPool();

app.use(
  "/graphql",
  express.json(),
  expressMiddleware(servidor, {
    context: async ({ req }): Promise<Contexto> => ({
      usuario: await lerUsuario(req.headers.authorization),
      requestId: randomUUID(),
      pedidos: new PedidosService(banco),
      loaders: criarLoaders(banco), // novo a cada requisição
    }),
  }),
);
```

No resolver, ele é o terceiro argumento:

```ts
const resolvers = {
  Query: {
    meusPedidos: (_pai: unknown, _args: unknown, { usuario, pedidos }: Contexto) =>
      pedidos.doUsuario(usuario),
  },
};
```

## O que vai e o que não vai

| Vai no context | Fica fora |
| --- | --- |
| Usuário e tenant | Pool de conexões (criado uma vez) |
| [Loaders](/conceitos/dataloader) | Regras de negócio |
| Serviços prontos para usar | Dados de uma tela específica |
| Id da requisição, para os logs | |

> [!nao] Loader compartilhado
>
> Criar o loader **fora** da função e usar em todas as requisições faz uma pessoa receber dados guardados para **outra**, com a permissão da outra.
