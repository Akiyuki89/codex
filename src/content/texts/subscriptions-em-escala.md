> [!definicao]
>
> Com vários servidores, o evento nasce em **um**, e a pessoa interessada está conectada em **outro**. É preciso um **mensageiro** no meio.

> [!analogia] A rede de rádios
>
> Cada sala tem um rádio. Quem dá o aviso fala com a **central**, e a central repete em todos os rádios. Sem ela, só a sala de quem falou escuta.

## O mensageiro no meio

```animacao
o-aviso-entre-servidores
```

```bash
npm install graphql-redis-subscriptions ioredis@5
```

```ts pubsub.ts
import { RedisPubSub } from "graphql-redis-subscriptions";
import { Redis } from "ioredis";

const url = process.env.REDIS_URL!;

export const pubsub = new RedisPubSub({
  publisher: new Redis(url),
  subscriber: new Redis(url),
});
```

O resto do código continua igual. O `@5` é porque o pacote ainda não aceita os tipos do `ioredis` 6.

> [!atencao] O Redis Pub/Sub não guarda nada
>
> Se um servidor estiver fora na hora, perdeu. Quando nada pode se perder, use Redis Streams, Kafka ou [RabbitMQ](/conceitos/o-que-e-rabbitmq), e guarde o estado no banco.

## Um canal por assunto

> [!nao] Um canal para todos
>
> Tudo em `PEDIDO_MUDOU` faz cada evento passar pelo filtro de **todas** as pessoas conectadas: 10 mil filtros por aviso.

> [!sim] Canal com o id
>
> Publique em `PEDIDO_MUDOU:42` e assine só esse canal. Quem não tem nada com isso nem é acordado.

```ts
const pedidoMudou = {
  subscribe: async (_pai: unknown, { id }: { id: string }, ctx: Contexto) => {
    await ctx.pedidos.exigirAcesso(id);
    return pubsub.asyncIterableIterator(`PEDIDO_MUDOU:${id}`);
  },
};
```

## Avise pouco, busque o resto

| Mandar | Resultado |
| --- | --- |
| O pedido inteiro, com itens e fotos | Pesado, e copiado para cada pessoa |
| `{ id, status, versao }` | Leve. Quem precisar de mais faz uma query |

> [!atencao] A manada
>
> "Id + busca" com 50 mil pessoas gera **50 mil buscas** no mesmo segundo. Para multidões, mande o dado pronto, ou espalhe a busca com uma espera aleatória.
