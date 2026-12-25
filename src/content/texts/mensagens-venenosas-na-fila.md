> [!definicao]
>
> Uma **poison message** é um job que falha **toda vez**: dado quebrado, registro apagado ou um bug no processor.

> [!analogia] A carta sem endereço
>
> O carteiro pode tentar entregar cem vezes. O que resolve é tirar do malote, colocar na caixa de **não entregues** e chamar alguém para ler o envelope.

## Mandar para a quarentena

O BullMQ guarda os falhos em `failed`, mas mistura todos. Uma fila à parte deixa claro o que precisa de gente:

```ts
worker.on("failed", async (job, erro) => {
  if (!job) return;
  const acabou = erro.name === "UnrecoverableError" || job.attemptsMade >= (job.opts.attempts ?? 1);
  if (!acabou) return;

  await quarentena.add("revisar", {
    fila: job.queueName,
    jobId: job.id,
    nome: job.name,
    dados: job.data,
    motivo: erro.message,
  }, { jobId: `${job.queueName}-${job.id}` });
});
```

> [!atencao] Este ouvinte pode se perder
>
> Se o processo cair bem na hora da falha, a cópia não acontece. O original continua em `failed`, desde que você **não use** `removeOnFail: true`.

## O que fazer com quem está lá

1. **Leia o motivo.** Vários iguais apontam para um bug ou um serviço fora.
2. **Corrija** o dado ou o código.
3. **Reprocesse um**, confira, e só depois o resto.

> [!sim] Alerte no primeiro
>
> Em uma fila saudável, a quarentena está vazia. Um item já é notícia.
