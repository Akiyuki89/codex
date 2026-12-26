> [!definicao]
>
> O GraphQL é uma **porta de entrada**. A regra de negócio fica atrás dela, sem importar nada do GraphQL.

> [!analogia] A tomada e o motor
>
> O motor da geladeira não sabe se a tomada é de dois ou três pinos. O **adaptador** resolve isso na parede. Trocar a tomada não exige trocar o motor.

## As pastas

```arvore
loja-api/
  src/
    pedidos/
      domain/ # regras puras
        pedido.ts
        status-pedido.ts
      application/ # casos de uso
        cancelar-pedido.ts
        buscar-pedido.ts
      infra/ # banco e clientes externos
        pedidos.repository.ts
        frete.client.ts
      graphql/ # a borda
        pedido.type.ts
        cancelar-pedido.input.ts
        pedidos.resolver.ts
        pedidos.loader.ts
      pedidos.module.ts
    catalogo/
    graphql/ # o que é de todos
      context.ts
      formatar-erro.ts
      scalars.ts
  schema.gql # o contrato, no Git
```

## Quem conhece quem

```fluxo
graphql -> application -> domain
```

`infra` implementa o que a `application` pede. Nenhuma seta volta para `graphql`.

## Resolver fino

```ts pedidos.resolver.ts
@Mutation(() => PedidoType)
async cancelarPedido(
  @Args("dados") dados: CancelarPedidoInput,
  @UsuarioAtual() usuario: Usuario,
) {
  const pedido = await this.cancelar.executar({
    pedidoId: dados.id,
    motivo: dados.motivo,
    usuario,
  });
  return paraPedidoType(pedido);
}
```

Três passos: **traduz** a entrada, **chama** o caso de uso, **traduz** a saída.

> [!sim] O teste da troca
>
> Se amanhã você precisar cancelar o pedido por uma **fila** ou uma rota REST, dá para chamar `CancelarPedido` sem copiar nada? Então está no lugar certo.

> [!atencao] Projeto pequeno
>
> Quatro pastas para um CRUD é exagero. Comece com `service` e `resolver`, e separe quando a regra **crescer**.
