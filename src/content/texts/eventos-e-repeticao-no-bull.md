> [!definicao]
>
> Os **eventos** contam o que aconteceu com um job. Os **jobs repetíveis** criam tarefas em horários marcados, com cron.

> [!analogia] A campainha e o despertador
>
> O evento é a campainha da cozinha: "prato pronto". O job repetível é o despertador: todo dia às 8h, uma comanda nova aparece sozinha.

## Eventos

```js
emails.on("completed", (job, resultado) => log.info({ jobId: job.id }, "enviado"));
emails.on("failed", (job, erro) => log.error({ jobId: job.id, tentativa: job.attemptsMade }, erro.message));
emails.on("progress", (job, valor) => log.info({ jobId: job.id, valor }));
emails.on("stalled", (job) => log.warn({ jobId: job.id }, "o worker sumiu"));
```

Esses eventos chegam **só no processo que executou** o job. Para ouvir de outro processo, use a forma global, que recebe o **id**:

```js
emails.on("global:completed", (jobId, resultado) => {});
```

## Repetir com cron

```js
await emails.add("resumo-diario", {}, {
  repeat: { cron: "0 8 * * *", tz: "America/Sao_Paulo" },
});
```

Pode chamar em todas as instâncias: a mesma configuração vira **uma** repetição.

> [!nao] Mudar o cron e esquecer o antigo
>
> Trocar `0 8` por `0 9` cria uma **segunda** repetição. No dia seguinte, saem dois resumos.
>
> Liste com `getRepeatableJobs()` e apague a antiga com `removeRepeatableByKey(chave)`.
