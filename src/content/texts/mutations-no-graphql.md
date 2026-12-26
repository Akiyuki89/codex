> [!definicao]
>
> Uma **mutation** altera dados. Pense nela como um **comando**: "cancele este pedido".

> [!analogia] A fila do caixa
>
> Consultas são pessoas olhando a vitrine, **todas ao mesmo tempo**. Mutations são a fila do caixa: a segunda só começa quando a primeira **termina**.

## Exemplo

```graphql
mutation CancelarPedido($id: ID!) {
  cancelarPedido(id: $id) {
    id
    status
  }
}
```

A mutation também tem uma **seleção**. Devolvendo `id` e `status`, o [cliente](/conceitos/apollo-client) atualiza a tela sem buscar de novo.

## Uma depois da outra

```animacao
mutations-em-fila
```

```graphql
mutation {
  primeiro: adicionarItem(produtoId: "3") { total }
  segundo: aplicarCupom(codigo: "NATAL") { total }
}
```

| | Query | Mutation |
| --- | --- | --- |
| Campos de entrada | Podem rodar juntos | Em ordem, um por vez |
| Efeito | Não deve ter | É o objetivo |
| Por GET | Pode | Não: o Apollo responde 405 |

> [!atencao] Série não é transação
>
> Se a segunda falhar, a primeira **já aconteceu** e não volta atrás. Quando as duas precisam andar juntas, crie **uma** mutation, como `finalizarCompra`, com a transação dentro.

## Nomes que contam a história

| Evite | Prefira |
| --- | --- |
| `updatePedido(status: 3)` | `cancelarPedido(id)` |
| `usuario(dados)` | `criarUsuario(dados)` |
| `processar(id)` | `aprovarReembolso(id)` |

> [!nao] Query que grava
>
> Somar uma visita ou marcar como lido dentro de uma `query` é armadilha: ela pode rodar em paralelo, vir do **cache** ou ser repetida.
