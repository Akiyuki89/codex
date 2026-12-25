> [!definicao]
>
> Desligar bem é **terminar as chamadas em andamento** antes de sair. No gRPC, é o `tryShutdown`.

> [!analogia] Fechar o restaurante
>
> Vire a placa para "Fechado". Quem está comendo **termina**. Quem ficou conversando até tarde recebe um aviso educado. E, à meia-noite, as luzes apagam **de qualquer jeito**.

## O código

```ts
process.once("SIGTERM", async () => {
  saude.setStatus("", "NOT_SERVING");
  await new Promise((r) => setTimeout(r, 5_000)); // o balanceador percebe

  for (const stream of streamsAbertos) {
    stream.emit("error", { code: grpc.status.UNAVAILABLE, details: "servidor reiniciando" });
  }

  const limite = setTimeout(() => servidor.forceShutdown(), 20_000);
  servidor.tryShutdown(async () => {
    clearTimeout(limite);
    await banco.end();
    process.exit(0);
  });
});
```

No teste, uma chamada de 1 segundo **terminou** depois do pedido de desligamento, e a seguinte recebeu `UNAVAILABLE`.

`UNAVAILABLE` no stream diz ao cliente: **conecte de novo**, em outro servidor.

> [!atencao] Some os tempos
>
> 5 + 20 segundos precisa caber no `terminationGracePeriodSeconds` do Kubernetes, que é 30 por padrão. Passou, o processo é morto.

## Quantas instâncias?

| Tipo de carga | Escale por |
| --- | --- |
| Chamadas curtas que usam CPU | CPU |
| Chamadas que esperam o banco | Chamadas simultâneas |
| Streams longos | Número de streams abertos |

> [!nao] Escalar streams por CPU
>
> Dez mil streams parados quase não usam CPU, mas ocupam memória. O autoscaler acha que está tudo bem até o processo cair.
