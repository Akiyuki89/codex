```yaml
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    ports:
      - name: http
        containerPort: 3000
    startupProbe:
      httpGet: { path: /health/live, port: http }
      periodSeconds: 5
      failureThreshold: 24       # até 2 minutos para ligar
    readinessProbe:
      httpGet: { path: /health/ready, port: http }
      periodSeconds: 5
      timeoutSeconds: 2
      failureThreshold: 3        # sai da lista em uns 15 s
    livenessProbe:
      httpGet: { path: /health/live, port: http }
      periodSeconds: 10
      timeoutSeconds: 3
      failureThreshold: 6        # reinicia só depois de 1 minuto
```

> [!dominio]
>
> **Readiness impaciente, liveness paciente.** Tirar da fila é barato. Reiniciar é caro.

## Na aplicação

```ts
let encerrando = false;
process.on("SIGTERM", () => { encerrando = true; });

app.get("/health/live", (_, res) => res.send("ok"));         // nada além disto

app.get("/health/ready", async (_, res) => {
  if (encerrando) return res.status(503).send("encerrando");
  const ok = await banco.ping({ prazo: 1000 }).catch(() => false);
  res.status(ok ? 200 : 503).send(ok ? "ok" : "sem banco");
});
```

## Os tipos

| Tipo | Quando |
| --- | --- |
| **httpGet** | Tem HTTP. É o melhor |
| **grpc** | Serviço gRPC, com o health check padrão |
| **tcpSocket** | Só dá para saber se a porta abre |
| **exec** | Roda um comando. O mais caro: evite a cada segundo |

## Falhando sem motivo?

- **`context deadline exceeded`:** respondeu em mais de 1 segundo. Aumente o `timeoutSeconds`, ou veja se a CPU está no limite.
- **`connection refused`:** porta errada, ou a aplicação escuta só em `127.0.0.1`.
- **403 ou 302:** o endereço de saúde está atrás do login.
