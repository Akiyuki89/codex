> [!definicao]
>
> **Backpressure** é o broker dizendo "devagar". Quando memória ou disco chegam ao limite, ele **para de aceitar** publicações até melhorar.

> [!analogia] O depósito lotado
>
> Quando não cabe mais nada, o porteiro fecha a doca. Os caminhões **buzinam na rua**. É melhor limitar a carga antes do que descobrir com a rua parada.

## O que o faz parar

| Recurso | Gasto com |
| --- | --- |
| Memória | Conexões, canais e mensagens em trânsito |
| Disco | Mensagens guardadas e backlog |
| CPU | Roteamento, TLS |
| Rede | Copiar para muitas filas e réplicas |
| File descriptors | Cada conexão e cada arquivo usa um |

O producer percebe assim:

```ts
conexao.on("blocked", (motivo) => pausarPublicacoes(motivo)); // "low on memory"
conexao.on("unblocked", () => retomarPublicacoes());

const cabeMais = canal.publish("pedidos.eventos", "pedido.criado", corpo);
if (!cabeMais) await once(canal, "drain"); // o buffer local encheu
```

## Fila com limite

```ts
await canal.assertQueue("emails", {
  durable: true,
  arguments: {
    "x-queue-type": "quorum",
    "x-max-length": 100_000,
    "x-overflow": "reject-publish",
  },
});
```

| `x-overflow` | Quando enche |
| --- | --- |
| `drop-head` (padrão) | Descarta a **mais antiga**; com DLX, ela vai para lá |
| `reject-publish` | Recusa a nova, e o confirm chega como erro |

> [!atencao] O limite não é exato
>
> Com máximo de 3, a nossa fila quorum aceitou 4 antes de recusar. É o comportamento documentado: as que já estavam a caminho entram.

## Dimensionar

Comece pela conta do pior caso: se o consumidor parar por 4 horas, quantas mensagens acumulam, e quanto **disco** isso pede?

```text
200 msg/s × 2 KB × 4 h = 5,8 GB em cada réplica
```
