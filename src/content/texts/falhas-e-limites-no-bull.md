> [!definicao]
>
> Quatro ajustes deixam uma fila Bull robusta: **ritmo**, **tentativas**, **travamento** e **desligamento**.

> [!analogia] Regras da cozinha
>
> O forno assa 10 pizzas por vez (concorrência) e o entregador leva 100 por hora (limite). Prato queimado se refaz; pedido sem endereço, não. E ninguém apaga a luz com panela no fogo.

## Ritmo

```js
const emails = new Queue("emails", {
  limiter: { max: 100, duration: 60_000 }, // 100 jobs por minuto
});
```

| | Pergunta que responde |
| --- | --- |
| `concurrency` | Quantos **ao mesmo tempo**, neste processo? |
| `limiter` | Quantos **por período**, na fila toda? |

## Tentativas

- **Vale repetir:** timeout, 500, 429, banco reiniciando.
- **É desperdício:** e-mail inválido, 404, dado faltando. O erro será o mesmo.

O Bull não tem fila de mortos pronta. Monte a sua: no evento `failed`, quando acabarem as tentativas, copie o job com o motivo.

```js
emails.on("failed", async (job, erro) => {
  if (job.attemptsMade < job.opts.attempts) return;
  await emailsFalhos.add({ jobId: job.id, dados: job.data, motivo: erro.message });
});
```

## Travamento

Enquanto executa, o worker renova uma **trava** de 30 s (`lockDuration`). Se parar de renovar, outro assume. `maxStalledCount` diz quantas vezes isso pode acontecer; o padrão é 1.

> [!atencao] Monitore o evento stalled
>
> Ele quase sempre indica CPU presa no processor ou processo morto à força. O job **rodou duas vezes**.

## Desligar

```js
process.on("SIGTERM", async () => {
  await emails.close(); // não pega novos e espera os ativos
  process.exit(0);
});
```
