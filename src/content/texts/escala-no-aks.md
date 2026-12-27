> [!definicao]
>
> Escalar no Kubernetes tem **dois andares**: aumentar os **pods** e aumentar os **nós** onde eles cabem. Cada andar tem a própria ferramenta.

> [!analogia] Garçons e mesas
>
> A fila cresceu: você chama **mais garçons** (pods). Mas o salão tem espaço para dez. No décimo primeiro, é preciso **abrir outro salão** (nó), e isso demora mais.

```animacao
garcons-e-saloes
```

## Quem mexe no quê

| Ferramenta | Muda | Olha para |
| --- | --- | --- |
| [HPA](/conceitos/hpa) | Pods | CPU, memória, métricas |
| [KEDA](/conceitos/keda) | Pods, **até zero** | Filas, eventos, agenda |
| **Cluster autoscaler** | Nós de um grupo que você definiu | Pods sem lugar |
| **Node auto-provisioning** (NAP) | Nós, **escolhendo o tamanho** | Pods sem lugar |

O NAP é o **Karpenter** no Azure. Ele não usa grupos fixos: olha os pods em espera e cria a máquina mais barata em que cabem. No [AKS Automatic](/conceitos/aks), já vem ligado.

```hcl escala.tf
resource "azurerm_kubernetes_cluster" "loja" {
  # ...
  node_provisioning_profile {
    mode = "Auto" # NAP
  }

  workload_autoscaler_profile {
    keda_enabled                    = true
    vertical_pod_autoscaler_enabled = true
  }
}
```

## Consumir uma fila com KEDA

```yaml fila.yaml
apiVersion: keda.sh/v1alpha1
kind: TriggerAuthentication
metadata:
  name: azure
  namespace: loja
spec:
  podIdentity:
    provider: azure-workload
---
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: pedidos
  namespace: loja
spec:
  scaleTargetRef:
    name: pedidos
  minReplicaCount: 0
  maxReplicaCount: 30
  triggers:
    - type: azure-servicebus
      metadata:
        namespace: sb-loja-prod
        queueName: pedidos
        messageCount: "20" # um pod para cada 20 mensagens
      authenticationRef:
        name: azure
```

## Um grupo Spot para o que pode parar

```hcl spot.tf
resource "azurerm_kubernetes_cluster_node_pool" "spot" {
  name                  = "spot"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.loja.id
  vm_size               = "Standard_D4as_v5"
  priority              = "Spot"
  eviction_policy       = "Delete"
  spot_max_price        = -1
  auto_scaling_enabled  = true
  min_count             = 0
  max_count             = 10
  vnet_subnet_id        = azurerm_subnet.app.id

  node_labels = { "kubernetes.azure.com/scalesetpriority" = "spot" }
  node_taints = ["kubernetes.azure.com/scalesetpriority=spot:NoSchedule"]
}
```

O *taint* mantém os outros pods longe. Só entra quem declarar que **tolera** Spot.

> [!atencao] Pod em Pending e nenhuma máquina nova
>
> Confira: o grupo chegou ao **máximo**? A [cota](/conceitos/cotas-do-azure) da região acabou? A sub-rede tem IP? O pod pede mais memória do que **qualquer** máquina tem? O `kubectl describe pod` conta qual foi.

> [!sim] A reserva de ar
>
> Máquina nova leva alguns minutos. Se o pico é súbito, mantenha **pods de reserva** com prioridade baixa: quando chega trabalho de verdade, eles saem na hora e dão o lugar.
