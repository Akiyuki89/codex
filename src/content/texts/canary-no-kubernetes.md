> [!analogia] Provar a sopa
>
> **Canary:** uma colher para uma pessoa, e só depois a panela inteira. **Blue-green:** duas panelas prontas, e você troca qual vai para a mesa.

```animacao
canary-com-analise
```

## Sem ferramenta nova

Dois Deployments, `api` e `api-nova`, e o peso na rota:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: loja
spec:
  parentRefs: [{ name: entrada }]
  rules:
    - backendRefs:
        - { name: api, port: 80, weight: 95 }
        - { name: api-nova, port: 80, weight: 5 }
```

Você olha os gráficos e muda o peso à mão.

## Com Argo Rollouts

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
  namespace: loja
spec:
  replicas: 10
  selector:
    matchLabels: { app: api }
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 5m }
        - analysis:
            templates: [{ templateName: taxa-de-erro }]
        - setWeight: 50
        - pause: { duration: 10m }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/loja/api:1.5.0
```

A análise consulta o Prometheus. Se a taxa de erro passar do limite, ele **volta sozinho**.

> [!atencao] Sem dividir tráfego, o peso é pela contagem de pods
>
> 10% exige 10 réplicas. Com um Gateway ou service mesh configurado, a porcentagem é real.

> [!nao] Canary sem tráfego
>
> Com 20 acessos por hora, 5% é um acesso. A análise aprova qualquer coisa. Para sistema pequeno, rolling update com boas probes resolve.
