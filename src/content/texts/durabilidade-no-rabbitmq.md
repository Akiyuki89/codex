> [!definicao]
>
> **Durable** é a fila (ou exchange) que continua existindo após um reinício. **Persistent** é a mensagem que foi para o disco.

> [!analogia] A estante e o caderno
>
> A **estante** aparafusada na parede sobrevive à mudança: é a fila durável. Mas o que está nela é um **caderno** ou um recado no vapor do espelho? A mensagem persistente é o caderno.

## Os dois juntos

| Fila | Mensagem | Depois de reiniciar |
| --- | --- | --- |
| `durable: true` | `persistent: true` | Tudo volta |
| `durable: true` | Não persistente | A fila volta **vazia** (em fila clássica) |
| `durable: false` | Qualquer uma | Nada volta |

```ts
await canal.assertExchange("pedidos.eventos", "topic", { durable: true });
await canal.assertQueue("estoque", { durable: true, arguments: { "x-queue-type": "quorum" } });

canal.publish("pedidos.eventos", "pedido.criado", corpo, { persistent: true });
```

Nas filas **quorum**, a mensagem é sempre gravada, mesmo sem `persistent`. Deixe a opção assim mesmo: ela protege se a mensagem passar por uma fila clássica.

> [!atencao] Persistente não é "já está no disco"
>
> Entre chegar e ser gravada há um intervalo. Só o [publisher confirm](/conceitos/publisher-confirms) avisa que a mensagem está segura.

Gravar em disco custa tempo. Para dados descartáveis, como telemetria, abrir mão da persistência é uma escolha válida.
