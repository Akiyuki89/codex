> [!analogia] Trocar os pneus com o carro andando
>
> Não dá para tirar os quatro. Coloca-se um novo, confere, tira-se um velho. O carro nunca fica sem apoio.

```animacao
rolling-update-um-a-um
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: loja
spec:
  replicas: 3
  minReadySeconds: 10            # só conta depois de 10 s pronto
  progressDeadlineSeconds: 300   # avisa se passar de 5 min parado
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1                # até 4 pods durante a troca
      maxUnavailable: 0          # nunca menos de 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/loja/api:1.4.1
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 3000
```

## Acompanhar

```bash
kubectl set image deployment/api api=ghcr.io/loja/api:1.4.1
kubectl rollout status deployment/api --timeout=5m
kubectl rollout pause deployment/api
kubectl rollout resume deployment/api
```

O `rollout status` devolve erro se a troca não terminar. É o comando que faz o CI ficar vermelho.

## Rolling ou Recreate?

| | RollingUpdate | Recreate |
| --- | --- | --- |
| **Como** | Um de cada vez | Derruba tudo, depois sobe |
| **Queda** | Não | Sim |
| **Duas versões juntas** | Sim | Não |
| **Use quando** | Quase sempre | As versões não podem conviver |

> [!dominio]
>
> A atualização gradual só é segura se a **readiness** disser a verdade. Sem ela, o Kubernetes troca três pods bons por três quebrados, com muita elegância.

> [!atencao] As duas versões vão conviver
>
> Por alguns minutos, a antiga e a nova usam o mesmo banco e as mesmas filas. As duas precisam se entender.
