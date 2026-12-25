> [!analogia] A troca de turno
>
> O próximo chega, se arruma e avisa "pronto". Só então o anterior para de atender, **termina o cliente da vez** e sai. Se um sair antes, o balcão fica vazio.

## A lista

- [ ] **Duas réplicas ou mais**, em máquinas diferentes.
- [ ] **Readiness** que só responde quando dá para atender.
- [ ] `maxUnavailable: 0`.
- [ ] **`preStop` com `sleep`** de 5 segundos ou mais.
- [ ] **SIGTERM tratado**, com o processo recebendo o sinal.
- [ ] `terminationGracePeriodSeconds` maior que a pausa mais o pedido mais longo.
- [ ] Banco **compatível com as duas versões**.

## As peças juntas

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: loja
spec:
  replicas: 3
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      terminationGracePeriodSeconds: 45
      containers:
        - name: api
          image: ghcr.io/loja/api:1.5.0
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe:
            httpGet: { path: /health/ready, port: http }
            periodSeconds: 5
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
```

## Prove

Mande carga e faça um deploy no meio:

```bash
kubectl rollout restart deployment/api -n loja &
for i in $(seq 1 600); do
  curl -s -o /dev/null -m 3 -w '%{http_code}\n' https://staging.loja.exemplo.com/health
  sleep 0.1
done | sort | uniq -c
```

Só `200`? Está pronto.

Fizemos esse teste em um cluster `kind`, com 3 réplicas e 30 clientes sem parar:

| | Respostas certas | Erros |
| --- | --- | --- |
| Sai na hora, sem `preStop` | 27.319 | **141** |
| Com `preStop` e `SIGTERM` tratado | 35.434 | **0** |

> [!atencao] Conexões que duram
>
> WebSocket e SSE não terminam sozinhos. Ao receber o sinal, **avise o cliente** para reconectar, e faça o cliente esperar um tempo sorteado, para não voltarem todos juntos.
