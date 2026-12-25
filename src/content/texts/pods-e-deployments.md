> [!analogia] A escala de funcionários
>
> O gerente (**Deployment**) diz "3 caixas no turno, com o uniforme novo". O encarregado (**ReplicaSet**) conta as cabeças o dia inteiro. Faltou um, chama outro.

```animacao
deployment-em-camadas
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: loja
spec:
  replicas: 3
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
          image: ghcr.io/loja/api:1.4.0
          ports:
            - name: http
              containerPort: 3000
          readinessProbe:
            httpGet:
              path: /health/ready
              port: http
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 512Mi
```

## Três camadas

- **Deployment:** a versão que você quer e como trocar.
- **ReplicaSet:** um por versão. O antigo fica com zero pods, para o caso de voltar.
- **Pods:** as cópias.

```bash
kubectl get deploy,rs,pods -l app=api
kubectl scale deployment api --replicas=5
kubectl rollout restart deployment api      # recria tudo, sem mudar a versão
```

> [!nao] Tag `latest`
>
> Se a imagem muda e o arquivo não, o Kubernetes não vê diferença nenhuma e **não faz nada**. E você não sabe qual versão está no ar. Use `1.4.0`, ou o digest.

> [!atencao] Três réplicas na mesma máquina
>
> O número garante cópias, e não lugares. Para espalhar, veja [topology spread](/conceitos/topology-spread).
