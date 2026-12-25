> [!analogia] Cadeira numerada
>
> No Deployment, os pods são público de pé: qualquer um serve. No StatefulSet, cada um tem **cadeira numerada**. Se o da cadeira 1 sair, o próximo senta na cadeira 1 e encontra as coisas dele.

```animacao
cadeira-numerada
```

```yaml
apiVersion: v1
kind: Service
metadata:
  name: busca
  namespace: loja
spec:
  clusterIP: None          # headless: um nome para cada pod
  selector:
    app: busca
  ports:
    - port: 9200
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: busca
  namespace: loja
spec:
  serviceName: busca
  replicas: 3
  selector:
    matchLabels:
      app: busca
  template:
    metadata:
      labels:
        app: busca
    spec:
      containers:
        - name: busca
          image: ghcr.io/loja/busca:3.2.0
          volumeMounts:
            - name: dados
              mountPath: /var/lib/busca
  volumeClaimTemplates:    # um disco por réplica
    - metadata:
        name: dados
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 20Gi
```

## O que ele garante

| | Exemplo |
| --- | --- |
| **Nome** | `busca-0`, `busca-1`, `busca-2` |
| **Endereço** | `busca-0.busca.loja.svc.cluster.local` |
| **Disco** | `dados-busca-0`, que volta para o mesmo pod |
| **Ordem** | O 1 só começa quando o 0 está pronto |

Se a ordem não importa, `podManagementPolicy: Parallel` sobe todos juntos.

> [!atencao] O disco fica
>
> Reduziu de 3 para 1, ou apagou o StatefulSet? Os discos **continuam lá**, e sendo cobrados. É proposital: dado não se apaga por acidente.

> [!nao] Três réplicas de PostgreSQL não são um cluster
>
> São três bancos vazios que não se conhecem. Quem ensina um a copiar do outro é um [operator](/conceitos/banco-de-dados-no-kubernetes).
