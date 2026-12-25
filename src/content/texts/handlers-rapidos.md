> [!definicao]
>
> O **handler** é a função que trata um evento. No Node, todos rodam na mesma linha de execução: um que trava **segura os outros**.

> [!analogia] Um atendente, mil clientes
>
> Enquanto ele calcula a sua declaração de imposto, ninguém é atendido. O certo é anotar, passar para o **contador** nos fundos e chamar você quando ficar pronto.

## Prazo em tudo

```ts
socket.on("frete:calcular", async (dados, responder) => {
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(3_000) });
    responder({ ok: true, frete: await resposta.json() });
  } catch (erro) {
    logger.warn({ erro, socketId: socket.id }, "frete falhou");
    responder({ ok: false, erro: "tente de novo" });
  }
});
```

> [!nao] async sem try/catch
>
> Um erro ali vira uma *unhandled rejection*. O Node, por padrão, **encerra o processo**, e todas as conexões caem por causa de uma.

## O pesado vai para a fila

```ts
socket.on("relatorio:gerar", async (dados, responder) => {
  const job = await relatorios.add("gerar", { ...dados, usuarioId: socket.data.usuarioId });
  responder({ ok: true, jobId: job.id }); // responde já
});

eventos.on("completed", async ({ jobId, returnvalue }) => {
  const job = await relatorios.getJob(jobId);
  if (job) io.to(`user:${job.data.usuarioId}`).emit("relatorio:pronto", returnvalue);
});
```

> [!atencao] Um aviso por instância
>
> Se três servidores escutam a fila **e** usam o adapter, o usuário recebe três avisos. Use `io.local.to(...)`, para cada um avisar só os seus.

Em uma queda, o aviso se perde. Por isso, a tela também consulta o status ao abrir.
