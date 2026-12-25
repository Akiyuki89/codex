> [!definicao]
>
> O navegador não controla o HTTP/2 do jeito que o gRPC exige. Um **gateway** recebe HTTP com JSON e chama os serviços por gRPC.

> [!analogia] A recepção do hospital
>
> Você fala português comum: "dor no joelho". A recepção traduz para o sistema interno e fala com três setores. Você recebe **uma** resposta, em português.

## O desenho

```animacao
rest-fora-grpc-dentro
```

## As opções

| Opção | O que é | Quando |
| --- | --- | --- |
| **BFF próprio** | Um serviço seu, em REST | Quer controlar e juntar respostas |
| **Transcoding** | O proxy traduz pelas anotações do `.proto` | Tradução direta, um para um |
| **gRPC-Web** | O navegador fala uma variação, e o proxy converte | O front também quer o contrato |
| **Connect** | Aceita gRPC, gRPC-Web e JSON na mesma porta | Projeto novo com contrato |

## Um BFF

```ts
@Controller("pedidos")
export class PedidosHttpController {
  constructor(private readonly pedidos: PedidosClient, private readonly estoque: EstoqueClient) {}

  @Get(":id")
  async detalhes(@Param("id") id: string) {
    const pedido = await this.pedidos.buscar(id);
    const estoque = await this.estoque.consultar(pedido.itens.map((i) => i.sku));
    return { ...pedido, total: Number(pedido.totalCentavos) / 100, estoque };
  }
}
```

## Traduza os erros

```ts
const PARA_HTTP: Partial<Record<grpc.status, number>> = {
  [grpc.status.INVALID_ARGUMENT]: 400,
  [grpc.status.UNAUTHENTICATED]: 401,
  [grpc.status.PERMISSION_DENIED]: 403,
  [grpc.status.NOT_FOUND]: 404,
  [grpc.status.ALREADY_EXISTS]: 409,
  [grpc.status.RESOURCE_EXHAUSTED]: 429,
  [grpc.status.UNAVAILABLE]: 503,
  [grpc.status.DEADLINE_EXCEEDED]: 504,
};
```

> [!nao] Tudo vira 500
>
> O cliente não sabe se errou o id ou se o sistema caiu, e tenta de novo sem motivo.

> [!nao] Regra de negócio no gateway
>
> Ele traduz, junta e protege. Se começar a **decidir**, vira um monolito na porta.
