> [!analogia]
>
> É a partitura. O maestro toca exatamente o que está escrito, inclusive o erro de digitação.

## Leia de fora para dentro

```yaml deployment.yaml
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
  template:                      # daqui para baixo, é um pod
    metadata:
      labels:
        app: api                 # igual ao selector
    spec:
      containers:
        - name: api
          image: ghcr.io/loja/api:1.4.0
          env:
            - name: PORT
              value: "3000"      # sempre entre aspas
          resources:
            requests:
              cpu: 250m          # um quarto de processador
              memory: 256Mi
            limits:
              memory: 512Mi
```

Para pôr mais de um objeto no arquivo, separe com `---`.

## Os erros de sempre

| Erro | O que acontece |
| --- | --- |
| `value: 3000`, sem aspas | Recusado: variável é texto |
| `value: no`, sem aspas | Vira `false`, e é recusado |
| Selector diferente da label | Recusado |
| `memory: 512m` | Meio **byte**, e não 512 MB. Use `Mi` |
| Campo com nome errado | Recusado, ou ignorado em ferramentas antigas |

## Não escreva do zero

```bash
kubectl create deployment api --image=ghcr.io/loja/api:1.4.0 \
  --dry-run=client -o yaml > deployment.yaml
kubectl explain pod.spec.containers.resources
```

> [!sim] KYAML
>
> `kubectl get deploy api -o kyaml` mostra o mesmo objeto com chaves e aspas em tudo. Continua sendo YAML válido, e não quebra por causa de um espaço.
