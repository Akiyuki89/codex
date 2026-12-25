> [!definicao]
>
> **Rate limit** é um teto de jobs **por período**. Ele existe para respeitar o limite de quem você chama.

> [!analogia] A catraca do parque
>
> Dentro cabem 50 pessoas: isso é **concorrência**. A catraca deixa passar 10 por minuto: isso é **rate limit**. São controles diferentes, e você pode precisar dos dois.

## Configurar

```ts
new Worker("sms", enviarSms, {
  connection,
  concurrency: 20,
  limiter: { max: 10, duration: 1_000 }, // 10 por segundo
});
```

O limite é da **fila**, some quantos workers houver. No teste com 3 workers, concorrência 10 e teto de 4 por segundo:

```text
segundo 0: 4 jobs
segundo 1: 4 jobs
segundo 2: 4 jobs
```

## Quando o provedor responde 429

```ts
const worker = new Worker("sms", async (job) => {
  const resposta = await provedor.enviar(job.data);

  if (resposta.status === 429) {
    await worker.rateLimit(Number(resposta.headers.get("retry-after") ?? 1) * 1_000);
    throw Worker.RateLimitError(); // volta para a fila, sem contar como falha
  }
}, { connection, limiter: { max: 10, duration: 1_000 } });
```

> [!atencao] O limiter precisa estar lá
>
> `worker.rateLimit()` só funciona se a opção `limiter` existir.

## Por fila ou por tipo?

O limite é um por fila. Se SMS aceita 10 por segundo e e-mail aceita 100, crie **duas filas**. Limite por cliente dentro da mesma fila é recurso da versão paga, o BullMQ Pro.
