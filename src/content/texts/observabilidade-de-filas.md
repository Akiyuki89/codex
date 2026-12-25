> [!definicao]
>
> Fila com problema **não dá erro para o usuário**. Ela só demora. Por isso, precisa de medição própria.

> [!analogia] O termômetro da fila do banco
>
> Vinte pessoas esperando é ruim? Depende. O que importa é **há quanto tempo** a primeira está lá, e se a fila está andando.

## O que medir

| Métrica | O que revela |
| --- | --- |
| Backlog (esperando) | O trabalho acumulado |
| Idade do mais antigo | O atraso que o cliente sente |
| Entram por minuto × saem por minuto | Se vai piorar |
| Duração por tipo de job | Um provedor ficando lento |
| Falhas e tentativas, por motivo | O que está quebrado |
| Stalled | Worker morrendo ou CPU presa |

```ts
app.get("/metrics", async (_req, res) => {
  res.type("text/plain").send(await emails.exportPrometheusMetrics());
});

const [maisAntigo] = await emails.getWaiting(0, 0);
const atrasoMs = maisAntigo ? Date.now() - maisAntigo.timestamp : 0;
```

## Ligar o job ao pedido

```ts
await emails.add("recibo", { pedidoId, correlationId: req.id });

new Worker("emails", async (job) => {
  const log = logger.child({ jobId: job.id, nome: job.name, correlationId: job.data.correlationId });
  log.info("começou");
}, { connection });
```

Com tracing, use dois spans, o de **adicionar** e o de **processar**. A opção `telemetry`, com o pacote `bullmq-otel`, faz isso e liga um ao outro.

## Alertas

| Alerta | Exemplo |
| --- | --- |
| O backlog só cresce | Subindo há 10 minutos |
| Atraso alto | O mais antigo passou de 5 minutos |
| Muita falha | Mais de 20 por minuto |
| Stalled | Qualquer um |

> [!atencao] Não coloque o jobId como rótulo de métrica
>
> Cada job criaria uma série nova. Id vai no **log**; métrica fica com fila e nome.
