> [!analogia] Os caixas do mercado
>
> A fila cresceu, abre mais um caixa. Esvaziou, fecha, mas **não na hora**: pode ser só um respiro.

```animacao
caixas-do-mercado
```

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
  namespace: loja
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
```

## A conta

```text
réplicas = teto( atuais × medido ÷ alvo )
         = teto( 4 × 90% ÷ 60% ) = 6
```

Diferença menor que 10% é ignorada, para não ficar abrindo e fechando à toa.

## Aparece `<unknown>`?

```text
NAME   REFERENCE        TARGETS              MINPODS   MAXPODS   REPLICAS
api    Deployment/api   cpu: <unknown>/60%   3         20        3
```

1. `kubectl top pods` funciona? Se não, falta o **metrics-server**.
2. Todos os containers do pod têm **request** de CPU? Falta em um, e a conta não sai.

> [!nao] `replicas` no manifest junto com HPA
>
> Cada deploy volta para o número do arquivo, derruba metade dos pods no meio do pico, e o HPA sobe tudo de novo. **Apague a linha.**

> [!atencao] Mais pods nem sempre ajudam
>
> Se o gargalo é o banco, 20 cópias da API só fazem mais fila na porta dele.
