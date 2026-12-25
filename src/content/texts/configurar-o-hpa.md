```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
  namespace: loja
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 30
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
    - type: Pods                       # vem do Prometheus, por um adaptador
      pods:
        metric: { name: http_requests_per_second }
        target: { type: AverageValue, averageValue: "100" }
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - { type: Percent, value: 100, periodSeconds: 30 }   # pode dobrar
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - { type: Percent, value: 20, periodSeconds: 60 }    # sai aos poucos
```

## Qual métrica?

| Aplicação | Boa métrica |
| --- | --- |
| Processa imagem, calcula | CPU |
| API que espera o banco | Requisições por segundo, por pod |
| Worker de fila | Tamanho da fila, com [KEDA](/conceitos/keda) |
| Quase nunca | Memória: muita aplicação não devolve |

> [!dominio]
>
> A métrica certa **cai quando você põe mais pods**. Se não cai, o HPA sobe até o máximo e não adianta nada.

## Quanto demora?

```fluxo
O pico começa
A métrica aparece: até 30 s
O HPA decide: até 15 s
O pod sobe e fica pronto: seu tempo
Falta máquina? Mais um minuto ou dois
```

Durante esse tempo, quem segura é o que já está de pé. Por isso `minReplicas: 1` é uma aposta.

> [!atencao] Sidecar atrapalha a conta
>
> A média soma todos os containers do pod. Se um proxy ocioso puxa para baixo, use o tipo `ContainerResource` e meça só a aplicação.
