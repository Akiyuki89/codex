> [!definicao]
>
> Uma **retry policy** diz ao cliente gRPC quais erros repetir, quantas vezes e com que espera.

> [!analogia] Ligar para o restaurante
>
> Deu **ocupado**? Ligue de novo daqui a pouco. Disseram "**não fazemos entrega**"? Ligar cem vezes não muda. E, se a ligação caiu **depois** de você fazer o pedido, cuidado para não receber duas pizzas.

## Configurar

```ts
const politica = {
  methodConfig: [{
    name: [{ service: "loja.v1.PedidoService", method: "BuscarPedido" }],
    timeout: { seconds: 2, nanos: 0 },
    retryPolicy: {
      maxAttempts: 4, // conta a primeira
      initialBackoff: "0.1s",
      maxBackoff: "1s",
      backoffMultiplier: 2,
      retryableStatusCodes: ["UNAVAILABLE"],
    },
  }],
};

const cliente = new PedidoService(endereco, credenciais, {
  "grpc.service_config": JSON.stringify(politica),
});
```

No teste, o servidor falhava duas vezes e respondia na terceira:

```text
sem política:  UNAVAILABLE
com política:  sucesso, em 3 tentativas
```

## O que repetir

| Código | Repetir? |
| --- | --- |
| `UNAVAILABLE` | Sim |
| `DEADLINE_EXCEEDED` | Só se for idempotente, e com prazo novo |
| `RESOURCE_EXHAUSTED` | Só se for cota, e com espera longa |
| `ABORTED` | Recomece a operação **inteira**, e não só a chamada |
| `INVALID_ARGUMENT`, `NOT_FOUND` | Nunca |
| `INTERNAL`, `UNKNOWN` | Em geral, não |

> [!nao] Política para o serviço inteiro
>
> Sem `method`, ela também repete `CriarPedido`. O `UNAVAILABLE` pode vir **depois** de o servidor ter gravado. Libere por método, e use chave de idempotência nos que criam.

## Não piore a queda

> [!atencao] Repetição em cadeia
>
> Três serviços em fila, cada um com 4 tentativas: 4 × 4 × 4 = **64** chamadas no último, que já estava mal. Repita em **uma** camada só e use um [circuit breaker](/conceitos/circuit-breaker).
