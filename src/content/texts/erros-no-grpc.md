> [!definicao]
>
> Um erro gRPC tem **código**, **mensagem** e, se você quiser, **metadata**: pares de chave e valor que vão junto.

> [!analogia] O bilhete do mecânico
>
> "Não ligou" não ajuda. "**Código P0301**, cilindro 1" ajuda o próximo mecânico a agir. E "seu carro tem um probleminha" é para o dono.

## Uma tradução só

```ts erros.ts
import * as grpc from "@grpc/grpc-js";

export class RegraErro extends Error {
  constructor(readonly motivo: string, readonly codigo: grpc.status, mensagem: string) { super(mensagem); }
}

export const pedidoNaoExiste = () =>
  new RegraErro("PEDIDO_NAO_EXISTE", grpc.status.NOT_FOUND, "Pedido não encontrado");

export function paraGrpc(erro: unknown): Partial<grpc.StatusObject> {
  if (erro instanceof RegraErro) {
    const metadata = new grpc.Metadata();
    metadata.set("motivo", erro.motivo);
    return { code: erro.codigo, details: erro.message, metadata };
  }
  logger.error(erro); // o detalhe fica aqui
  return { code: grpc.status.INTERNAL, details: "erro interno" };
}
```

E um envoltório para nenhum método escapar:

```ts
type Metodo<P, R> = (pedido: P, chamada: grpc.ServerUnaryCall<P, R>) => Promise<R>;

export const tratar = <P, R>(metodo: Metodo<P, R>): grpc.handleUnaryCall<P, R> =>
  (chamada, responder) => {
    metodo(chamada.request, chamada).then(
      (resposta) => responder(null, resposta),
      (erro) => responder(paraGrpc(erro)),
    );
  };

servidor.addService(PedidoService.service, { BuscarPedido: tratar(buscarPedido) });
```

## No cliente

```ts
function ehErroGrpc(erro: unknown): erro is grpc.ServiceError {
  return erro instanceof Error && "code" in erro && "metadata" in erro;
}

try {
  await buscarPedido("99");
} catch (erro) {
  if (ehErroGrpc(erro) && erro.metadata.get("motivo")[0] === "PEDIDO_NAO_EXISTE") return null;
  throw erro;
}
```

> [!nao] if (erro.message.includes("não encontrado"))
>
> Alguém melhora o texto, e o cliente quebra. Decida por `code` e `motivo`.

## Erros com vários campos

O padrão do Google (`google.rpc.Status`) leva mensagens Protobuf no erro, como a lista de campos inválidos. Vai no trailer `grpc-status-details-bin`. Vale a pena com várias linguagens; para poucos serviços em Node, a metadata simples resolve.

> [!atencao] Metadata não é para dados grandes
>
> O limite costuma ser de 8 KB, e o que passa disso derruba a chamada. E a chave precisa ser em minúsculas, com valor em ASCII. Para bytes, termine o nome com `-bin`.
