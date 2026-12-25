> [!definicao]
>
> O NestJS trata gRPC como um **transporte**: o mesmo controller, guards e pipes, com outra porta de entrada.

> [!analogia] O mesmo restaurante, outro salão
>
> A cozinha é a mesma. No salão do HTTP, atendem o público. No do gRPC, atendem **os outros restaurantes da rede**.

```bash
npm install @nestjs/microservices @grpc/grpc-js @grpc/proto-loader
```

## O servidor

```ts main.ts
import { NestFactory } from "@nestjs/core";
import { type MicroserviceOptions, Transport } from "@nestjs/microservices";
import { AppModule } from "./app.module";

const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.GRPC,
  options: {
    package: "loja.v1",
    protoPath: "proto/loja.proto",
    url: "0.0.0.0:50051",
    loader: { longs: String, enums: String, oneofs: true },
  },
});
await app.listen();
```

```ts pedidos.controller.ts
import { Controller } from "@nestjs/common";
import { GrpcMethod, RpcException } from "@nestjs/microservices";
import { status } from "@grpc/grpc-js";

@Controller()
export class PedidosController {
  constructor(private readonly pedidos: PedidosService) {}

  @GrpcMethod("PedidoService", "BuscarPedido")
  async buscar({ id }: { id: string }) {
    const pedido = await this.pedidos.buscar(id);
    if (!pedido) throw new RpcException({ code: status.NOT_FOUND, message: "pedido não existe" });
    return pedido;
  }
}
```

## O cliente

```ts pedidos.client.ts
import { Inject, Injectable, type OnModuleInit } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { firstValueFrom, type Observable, timeout } from "rxjs";

interface PedidoGrpc {
  buscarPedido(dados: { id: string }): Observable<{ id: string; totalCentavos: string }>;
}

@Injectable()
export class PedidosClient implements OnModuleInit {
  private servico!: PedidoGrpc;

  constructor(@Inject("PEDIDOS") private readonly cliente: ClientGrpc) {}

  onModuleInit() {
    this.servico = this.cliente.getService<PedidoGrpc>("PedidoService");
  }

  buscar(id: string) {
    return firstValueFrom(this.servico.buscarPedido({ id }).pipe(timeout(2_000)));
  }
}
```

O `"PEDIDOS"` é registrado com `ClientsModule.register`, com as mesmas opções do servidor.

## Streaming

| Decorator | Para |
| --- | --- |
| `@GrpcMethod` | Chamada simples e server streaming, devolvendo um Observable |
| `@GrpcStreamMethod` | O cliente envia vários: você recebe um Observable |
| `@GrpcStreamCall` | Acesso direto à chamada do `grpc-js` |

> [!nao] NotFoundException em um controller gRPC
>
> É uma exceção **HTTP**. O cliente recebe `UNKNOWN`, sem saber o que houve.

> [!atencao] O .proto não vai para o dist
>
> O `nest build` só copia TypeScript. Inclua os contratos em `assets`, no `nest-cli.json`, ou o serviço falha ao iniciar **em produção**.
