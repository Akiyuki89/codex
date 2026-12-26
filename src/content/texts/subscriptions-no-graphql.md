> [!definicao]
>
> Uma **subscription** é um pedido que **continua aberto**. O servidor manda uma resposta nova a cada evento.

> [!analogia] O painel da senha
>
> Você não vai ao balcão a cada minuto perguntar "já é a minha?". Pega a senha **uma vez** e senta. Quando for a sua vez, o painel **avisa**.

## Como funciona

```animacao
o-aviso-que-chega
```

```graphql
subscription AcompanharPedido {
  pedidoMudou(id: "42") {
    id
    status
  }
}
```

A cada mudança chega uma resposta com esse formato.

## No servidor

São três partes: **publicar**, **assinar** e **filtrar**.

```bash
npm install graphql-subscriptions
```

```ts pedidos.resolvers.ts
import { PubSub, withFilter } from "graphql-subscriptions";

const pubsub = new PubSub();

export const resolvers = {
  Mutation: {
    marcarComoEnviado: async (_pai: unknown, { id }: { id: string }, ctx: Contexto) => {
      const pedido = await ctx.pedidos.marcarComoEnviado(id);
      await pubsub.publish("PEDIDO_MUDOU", { pedidoMudou: pedido });
      return pedido;
    },
  },
  Subscription: {
    pedidoMudou: {
      subscribe: withFilter(
        () => pubsub.asyncIterableIterator("PEDIDO_MUDOU"),
        (evento, args, ctx) =>
          evento.pedidoMudou.id === args.id &&
          evento.pedidoMudou.clienteId === ctx.usuario.id,
      ),
    },
  },
};
```

O objeto publicado leva o **mesmo nome do campo**: `pedidoMudou`.

## Quando usar

| Situação | Melhor caminho |
| --- | --- |
| Status de entrega, notificações, feed ao vivo | Subscription |
| Número que pode atrasar um minuto | Repetir a query (*polling*) |
| Chat com digitação e presença | [Socket.IO](/conceitos/o-que-e-socket-io) dá mais ferramentas |

> [!nao] O filtro também é segurança
>
> Filtrar só pelo `id` do argumento deixa qualquer um acompanhar o pedido **de outra pessoa**. Compare com o usuário do [context](/conceitos/context-no-graphql).

> [!atencao] Este PubSub é só para começar
>
> Ele vive na memória de **um** processo. Com dois servidores, metade das pessoas não recebe. Veja [subscriptions em escala](/conceitos/subscriptions-em-escala).
