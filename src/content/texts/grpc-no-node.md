> [!definicao]
>
> No Node, o pacote é o **`@grpc/grpc-js`**. O **`@grpc/proto-loader`** lê o `.proto` e monta o cliente e o servidor.

> [!analogia] Dois lados do mesmo balcão
>
> O contrato é a tabela pendurada na parede. O servidor é quem atende, o cliente é quem pede, e os dois olham **a mesma tabela**.

```bash
npm install @grpc/grpc-js @grpc/proto-loader
```

## Carregar o contrato

```ts contrato.ts
import * as grpc from "@grpc/grpc-js";
import { loadSync } from "@grpc/proto-loader";
import type { ProtoGrpcType } from "./tipos/loja";

const definicao = loadSync("proto/loja.proto", {
  longs: String, // int64 sem perder precisão
  enums: String, // "STATUS_PAGO", e não 2
  oneofs: true,  // diz qual opção do oneof veio
});

export const { loja } = grpc.loadPackageDefinition(definicao) as unknown as ProtoGrpcType;
```

## O servidor

```ts servidor.ts
import * as grpc from "@grpc/grpc-js";
import { loja } from "./contrato";

const servidor = new grpc.Server();

servidor.addService(loja.v1.PedidoService.service, {
  async BuscarPedido(chamada, responder) {
    try {
      const pedido = await repositorio.buscar(chamada.request.id);
      if (!pedido) return responder({ code: grpc.status.NOT_FOUND, details: "pedido não existe" });
      responder(null, { id: pedido.id, totalCentavos: pedido.totalCentavos });
    } catch (erro) {
      logger.error(erro);
      responder({ code: grpc.status.INTERNAL, details: "erro interno" });
    }
  },
});

servidor.bindAsync("0.0.0.0:50051", grpc.ServerCredentials.createInsecure(), (erro) => {
  if (erro) throw erro;
});
```

## O cliente

```ts cliente.ts
import * as grpc from "@grpc/grpc-js";
import { loja } from "./contrato";

const cliente = new loja.v1.PedidoService("localhost:50051", grpc.credentials.createInsecure());

export function buscarPedido(id: string) {
  return new Promise((resolver, rejeitar) => {
    cliente.BuscarPedido({ id }, { deadline: Date.now() + 2_000 }, (erro, pedido) =>
      erro ? rejeitar(erro) : resolver(pedido));
  });
}
```

`createInsecure` é só para a sua máquina. Em produção, [TLS](/conceitos/autenticacao-no-grpc).

> [!nao] total_centavos no objeto de resposta
>
> O proto-loader converte os nomes para `totalCentavos`. Se você devolver `total_centavos`, o campo é **descartado sem erro**, e o cliente recebe vazio. Os [tipos gerados](/conceitos/tipos-gerados-do-proto) pegam isso.
