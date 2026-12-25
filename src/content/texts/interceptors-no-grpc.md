> [!definicao]
>
> Um **interceptor** é código que roda em volta de **todas** as chamadas, antes e depois do seu método.

> [!analogia] A catraca do metrô
>
> Todo mundo passa por ela, não importa o destino. Ela confere o bilhete e **conta** as pessoas. O maquinista não precisa se preocupar com isso.

## No servidor

```ts
import * as grpc from "@grpc/grpc-js";

export const registrar: grpc.ServerInterceptor = (metodo, chamada) => {
  const inicio = performance.now();
  return new grpc.ServerInterceptingCall(chamada, {
    sendStatus(resultado, seguir) {
      logger.info({
        metodo: metodo.path,
        codigo: grpc.status[resultado.code!],
        duracaoMs: Math.round(performance.now() - inicio),
      });
      seguir(resultado);
    },
  });
};

const servidor = new grpc.Server({ interceptors: [registrar, autenticar] });
```

`registrar` vem primeiro para anotar **também** as chamadas recusadas pela autenticação.

## No cliente

Levar o id da requisição adiante, sem lembrar em cada chamada:

```ts
export const levarRequestId: grpc.Interceptor = (opcoes, proxima) =>
  new grpc.InterceptingCall(proxima(opcoes), {
    start(metadata, ouvinte, seguir) {
      metadata.set("x-request-id", contexto.getStore()?.requestId ?? crypto.randomUUID());
      seguir(metadata, ouvinte);
    },
  });

const cliente = new PedidoService(endereco, credenciais, { interceptors: [levarRequestId] });
```

`contexto` é um [AsyncLocalStorage](/conceitos/logging-estruturado-no-node) preenchido na entrada.

| Bom lugar para | Mau lugar para |
| --- | --- |
| Log, métrica, tracing | Regra de negócio |
| Autenticação | Consultar o pedido no banco |
| Prazo padrão no cliente | Alterar a resposta em silêncio |

> [!sim] No NestJS
>
> Use os guards e interceptors do próprio Nest. Eles funcionam com gRPC, usando `context.switchToRpc()`.
