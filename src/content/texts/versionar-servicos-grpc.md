> [!definicao]
>
> No gRPC, a versão fica no **pacote**: `loja.v1`, `loja.v2`. Para a rede, são dois serviços diferentes.

> [!analogia] A moeda nova
>
> Quando um país troca a moeda, as duas circulam **juntas** por um tempo. As lojas aceitam ambas. Só quando ninguém mais aparece com a antiga, ela sai.

## Precisa mesmo?

| Mudança | O que fazer |
| --- | --- |
| Campo ou método novo | Continue na v1 |
| Um método mudou muito | Crie `BuscarPedidoDetalhado` ao lado |
| O modelo inteiro mudou | **v2** |

A maioria dos serviços bem cuidados **nunca** chega à v2.

## Duas versões no mesmo servidor

```ts
servidor.addService(v1.PedidoService.service, {
  BuscarPedido: adaptar(pedidos.buscar, paraMensagemV1),
});
servidor.addService(v2.PedidoService.service, {
  BuscarPedido: adaptar(pedidos.buscar, paraMensagemV2),
});
```

A regra é **uma**. Só a tradução muda.

> [!nao] Copiar o serviço inteiro para a v2
>
> Agora todo conserto precisa ser feito duas vezes, e um dia alguém esquece.

## Aposentar a antiga

```proto
service PedidoService {
  option deprecated = true;
  rpc BuscarPedido(BuscarPedidoRequest) returns (Pedido) { option deprecated = true; }
}
```

```fluxo
Publique a v2
Marque a v1 como deprecated e avise com data
Acompanhe quem ainda chama a v1
Zero chamadas por um mês? Remova
```

> [!atencao] Sem saber quem chama, você não remove
>
> Peça que cada cliente se identifique na metadata (`x-cliente: relatorios`) e registre isso na métrica.
