> [!definicao]
>
> O resolver é a **porta** entre o GraphQL e a sua aplicação. Quase todo problema aparece quando ele quer ser a casa inteira.

> [!analogia] O garçom que cozinha
>
> Ele devia anotar e levar o prato. Se também cozinha, faz o caixa e lava a louça, o salão para, e ninguém consegue **trocar de garçom**.

## Esperar em laço

> [!nao] Um por vez
>
> Dez buscas de 50 ms viram **500 ms**.

```ts
const autores = [];
for (const id of ids) {
  autores.push(await buscarAutor(id));
}
```

> [!sim] Em lote
>
> Uma ida só, com todos os ids: `buscarAutores(ids)`. Dentro de um campo, o [DataLoader](/conceitos/dataloader) faz essa junção por você.

`Promise.all` com dez buscas melhora o tempo, mas ainda são **dez idas** ao banco.

## Rede em cada campo

```ts
const resolvers = {
  Pedido: {
    // 50 pedidos na lista = 50 chamadas HTTP
    frete: (pedido: { id: string }) => fetch(`http://frete/${pedido.id}`).then((r) => r.json()),
  },
};
```

Peça todos de uma vez, ou guarde o valor junto do pedido.

## Regra no resolver

> [!nao] Tudo ali dentro
>
> Permissão, estoque, desconto e e-mail em 80 linhas. Um job ou uma rota REST que precise cancelar um pedido **não consegue reaproveitar**, e testar exige subir o GraphQL.

> [!sim] Resolver fino
>
> Três passos: ler, chamar, devolver.

```ts
const resolvers = {
  Mutation: {
    cancelarPedido: (_pai: unknown, { id }: { id: string }, ctx: Contexto) =>
      ctx.pedidos.cancelar({ id, porUsuario: ctx.usuario }),
  },
};
```

> [!atencao] Não busque "por garantia"
>
> Trazer autor, editora e avaliações dentro de `Query.livro` faz todo mundo pagar por campos que **ninguém pediu**. Deixe cada um no seu resolver.
