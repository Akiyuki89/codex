> [!definicao]
>
> Escalar no GKE é mexer em três coisas: a **quantidade** de Pods, o **tamanho** de cada um e o número de **nós** que os recebem.

> [!analogia] A pizzaria no sábado
>
> Chegou gente: você põe **mais pizzaiolos** (HPA). Percebe que cada um precisa de uma bancada maior (VPA). E, quando não cabe mais ninguém na cozinha, **aluga a sala do lado** (nós). Alugar demora: por isso é bom ter um espaço livre antes do sábado.

```animacao
cozinha-cheia
```

## Mais Pods: HPA

```yaml hpa.yaml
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
  maxReplicas: 30
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
```

O percentual é sobre o **`requests`** do Pod. Para subir, ele reage na hora. Para descer, espera **cinco minutos** de calma.

Quem consome uma fila deve escalar pelo **tamanho da fila**, e não pelo processador. O HPA lê métricas do Cloud Monitoring, como as mensagens paradas de uma assinatura do [Pub/Sub](/conceitos/pub-sub).

## Do tamanho certo: VPA

O **VPA** observa o uso real e sugere, ou aplica, novos `requests`. Comece só ouvindo:

```yaml vpa.yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api
  namespace: loja
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  updatePolicy:
    updateMode: "Off" # só recomenda
```

```bash
kubectl describe vpa api -n loja
```

> [!nao] HPA e VPA na mesma métrica
>
> O uso sobe, o HPA cria Pods, o VPA aumenta o pedido, o percentual cai, o HPA remove Pods. Os dois ficam se empurrando. Use o HPA com uma métrica de **negócio** e o VPA com CPU e memória, ou deixe o VPA só recomendando.

## Mais nós

| | Quem cria os nós |
| --- | --- |
| Autopilot | O Google, sozinho |
| Standard com autoscaling | O **cluster autoscaler**, dentro dos node pools que você montou |
| Standard com ComputeClass | O GKE cria até **node pools novos**, no tipo que faltar |

O autoscaler olha **Pods sem lugar**, e não o uso de CPU. Um cluster a 95% de uso, com tudo encaixado, não cresce.

```ramos
O Pod está em Pending
Insufficient cpu ou memory -> Espere o nó, ou aumente o máximo do pool
O nó não vem -> Cota da região, ou falta de máquina na zona
Nenhum nó combina com o seletor -> Revise a ComputeClass e os taints
IP space exhausted -> A faixa de Pods acabou
```

## Picos que não esperam

Um nó novo leva de um a dois minutos. Para um pico súbito, reserve lugar com **Pods de mentira**, de prioridade baixa. Eles ocupam espaço e são expulsos na hora em que um Pod de verdade chega. O nó novo vem depois, para os de mentira.

```yaml reserva.yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: reserva
value: -10
globalDefault: false
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: reserva
  namespace: loja
spec:
  replicas: 2
  selector:
    matchLabels: { app: reserva }
  template:
    metadata:
      labels: { app: reserva }
    spec:
      priorityClassName: reserva
      terminationGracePeriodSeconds: 0
      containers:
        - name: pausa
          image: registry.k8s.io/pause:3.10
          resources:
            requests: { cpu: "1", memory: 2Gi }
```

> [!dominio]
>
> Para **diminuir**, o autoscaler precisa mudar Pods de lugar. Um único Pod com um [PodDisruptionBudget](/conceitos/poddisruptionbudget) impossível, como `minAvailable: 1` com uma réplica só, segura um nó inteiro ligado para sempre. É a causa mais comum de cluster que cresce e nunca encolhe.
