> [!definicao]
>
> Em **server streaming**, o cliente faz **um** pedido, e o servidor devolve **várias** mensagens pela mesma chamada.

> [!analogia] A esteira do sushi
>
> Você se senta uma vez, e os pratos vão passando. Se você **for embora**, o cozinheiro precisa ver a cadeira vazia. Senão, continua fazendo sushi para ninguém.

## No servidor

```ts
import { once } from "node:events";

async function AcompanharPedido(chamada) {
  const fim = new AbortController();
  chamada.on("cancelled", () => fim.abort());

  try {
    for await (const evento of mudancasDoPedido(chamada.request.id, fim.signal)) {
      if (!chamada.write({ status: evento.status })) {
        await once(chamada, "drain", { signal: fim.signal }); // o cliente está lento
      }
    }
    chamada.end();
  } catch (erro) {
    if (!fim.signal.aborted) chamada.emit("error", paraGrpc(erro));
  }
}
```

## No cliente

```ts
const chamada = cliente.AcompanharPedido({ id: "42" });

try {
  for await (const evento of chamada) {
    mostrar(evento.status);
    if (evento.status === "STATUS_PAGO") chamada.cancel();
  }
} catch (erro) {
  if ((erro as grpc.ServiceError).code !== grpc.status.CANCELLED) throw erro;
}
```

`paraGrpc` traduz a exceção em um [status](/conceitos/erros-no-grpc).

> [!nao] chamada.destroy(erro) no servidor
>
> Parece natural em um stream do Node, mas aqui o cliente **não recebe nada** e fica esperando. O erro sai com `emit("error", ...)`.

> [!nao] Ignorar o cancelamento
>
> O cliente sumiu, e o servidor segue consultando o banco. Com muitos clientes indo e vindo, vira um vazamento.

## Se a conexão cair

O stream **não** é retomado sozinho depois que a primeira mensagem chegou. Permita recomeçar de um ponto:

```proto
message AcompanharRequest {
  string id = 1;
  string depois_do_evento = 2; // o último que recebi
}
```

> [!atencao] Stream infinito e deploy
>
> Ao desligar o servidor, essas chamadas seguram o processo. Veja [Desligar um servidor](/conceitos/desligar-um-servidor-grpc).
