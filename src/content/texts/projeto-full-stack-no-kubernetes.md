```ramos
Gateway
/ : o site, em Next.js
/api : a API, em NestJS
A API usa: PostgreSQL e Redis
O worker consome: a fila no Redis
```

```arvore
k8s/
├── base/
│   ├── kustomization.yaml
│   ├── api.yaml               (Deployment, Service, HPA, PDB)
│   ├── worker.yaml            (Deployment)
│   ├── web.yaml               (Deployment, Service)
│   ├── dados.yaml             (só para desenvolvimento)
│   ├── migration.yaml         (Job)
│   ├── rota.yaml              (HTTPRoute)
│   └── rede.yaml              (NetworkPolicies)
└── overlays/
    ├── local/
    └── producao/
```

## As etapas

| | O que fazer | Pronto quando |
| --- | --- | --- |
| **1** | API com Deployment e Service | `port-forward` responde `/health/live` |
| **2** | PostgreSQL e Redis, com PVC | Apagou o pod do banco, e os dados continuam |
| **3** | Migration em um Job | Roda uma vez, com log |
| **4** | Site e rota | Abre pelo domínio local |
| **5** | Worker | Um pedido entra na fila e é processado |
| **6** | Probes, recursos, `securityContext` | Passa no `restricted` |
| **7** | HPA, PDB, NetworkPolicy | Deploy sob carga sem erro |

## Uma imagem, dois papéis

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: loja
spec:
  replicas: 2
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 60      # termina o trabalho atual
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: worker
          image: ghcr.io/loja/api:1.4.0      # a mesma da API
          command: ["node", "dist/worker.js"]
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef: { name: api-secret }
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
```

O worker não tem Service: ninguém o chama. Ele busca o trabalho.

> [!sim] Depois de pronto
>
> Apague o cluster e refaça com `kubectl apply -k`. Se precisou lembrar de algum comando a mais, ele deveria estar no repositório.

> [!atencao] Em produção, o banco sai daqui
>
> O PostgreSQL dentro do cluster é para aprender. No overlay de produção, a `DATABASE_URL` aponta para um [banco gerenciado](/conceitos/banco-de-dados-no-kubernetes).
