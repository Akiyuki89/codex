> [!definicao]
>
> **Retry** é tentar de novo depois de uma falha. **Backoff** é a espera entre as tentativas.

> [!analogia] Ligar para um número ocupado
>
> Rediscar sem parar não ajuda, e ainda congestiona a linha. Você espera um minuto, depois dois, depois quatro.
>
> Mas se a gravação diz "este número **não existe**", não adianta esperar.

## A espera cresce

```animacao
espera-que-dobra
```

```ts
await emails.add("recibo", { pedidoId: "p_7" }, {
  attempts: 5,
  backoff: { type: "exponential", delay: 1_000, jitter: 0.5 },
});
```

Sem jitter, as esperas são 1 s, 2 s, 4 s e 8 s. `attempts: 5` é o **total**: uma execução e até quatro repetições.

O **jitter** sorteia parte da espera. Sem ele, mil jobs que falharam juntos **voltam juntos** e derrubam o serviço de novo.

> [!atencao] Sem attempts, não há segunda chance
>
> O padrão é uma execução só. E com `attempts`, mas sem `backoff`, a repetição é imediata.

## Vale a pena repetir?

| Erro passageiro: repita | Erro definitivo: pare |
| --- | --- |
| Timeout, conexão recusada | Dado inválido |
| 500, 502, 503 | 400, 404, 422 |
| 429 | Regra de negócio recusou |

```ts
import { UnrecoverableError, Worker } from "bullmq";

new Worker("emails", async (job) => {
  const pedido = await buscarPedido(job.data.pedidoId);
  if (!pedido) throw new UnrecoverableError("pedido não existe"); // falha já

  await enviarRecibo(pedido);
}, { connection });
```

## Espera sob medida

```ts
new Worker("emails", enviar, {
  connection,
  settings: { backoffStrategy: (tentativa) => [10_000, 60_000, 600_000][tentativa - 1] ?? 3_600_000 },
});
// no add: backoff: { type: "custom" }
```
