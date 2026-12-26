> [!definicao]
>
> **BFF** (*Backend for Frontend*) é um servidor que existe para **servir as telas**. Com GraphQL, ele fala com os serviços internos e entrega cada tela pronta.

> [!analogia] O concierge
>
> Você pede "jantar e teatro hoje". Ele liga para o restaurante, para o teatro e para o táxi. Você não sabe com quem ele falou nem os **ramais** de ninguém.

## Como fica

```animacao
o-concierge-das-telas
```

```ts resolvers.ts
const resolvers = {
  Query: {
    pedido: (_pai: unknown, { id }: { id: string }, { pedidos }: Contexto) =>
      pedidos.buscar({ id }), // gRPC
  },
  Pedido: {
    entrega: (pedido: { id: string }, _args: unknown, { loaders }: Contexto) =>
      loaders.entregaPorPedido.load(pedido.id), // REST, em lote
    cliente: (pedido: { clienteId: string }, _args: unknown, { loaders }: Contexto) =>
      loaders.clientePorId.load(pedido.clienteId),
  },
};
```

## O que ganha

| Ganho | Por quê |
| --- | --- |
| Tela simples | Uma consulta, em vez de cinco chamadas |
| Serviços livres | Mudam por dentro sem quebrar o front |
| Segurança | O [cookie](/conceitos/autenticacao-no-graphql) fica no navegador, e os tokens internos, no servidor |

## Cuidados

- **Prazo para cada chamada.** Um serviço lento não pode segurar a tela inteira.
- **Campos que aceitam nulo** nas partes de outros serviços: a entrega caiu, o [resto aparece](/conceitos/null-e-non-null-no-graphql).
- **Só tradução e junção.** Desconto e estoque ficam no serviço dono do assunto.

> [!nao] O BFF que virou o sistema
>
> Quando ele começa a gravar no banco dos outros e a decidir preço, você criou um **monólito escondido** na borda.
