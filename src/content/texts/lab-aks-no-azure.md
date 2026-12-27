> [!definicao]
>
> Você vai criar um AKS pequeno, publicar uma aplicação e **medir** se o site para enquanto você mata pods, esvazia nós e aumenta a carga.

> [!analogia] Teste do colchão
>
> A propaganda diz que o copo de vinho não derrama. Você não acredita: **pula em cima**.

> [!nao] Ele cria recursos pagos
>
> Dois nós pequenos, um balanceador e um IP. O controle do cluster, no plano gratuito, não cobra. **Destrua no fim.**

```animacao
teste-do-colchao
```

## 1. O cluster

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "core"
  resource_providers_to_register  = ["Microsoft.ContainerService"]
}

variable "subscription_id" {
  type = string
}

resource "azurerm_resource_group" "lab" {
  name     = "rg-lab-aks"
  location = "brazilsouth"
  tags     = { finalidade = "laboratorio" }
}

resource "azurerm_kubernetes_cluster" "lab" {
  name                = "aks-lab"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  dns_prefix          = "aks-lab"
  sku_tier            = "Free"

  identity {
    type = "SystemAssigned"
  }

  default_node_pool {
    name       = "sistema"
    vm_size    = "Standard_B2s_v2"
    node_count = 2
    zones      = ["1", "2"]
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    network_data_plane  = "cilium"
    network_policy      = "cilium"
  }

  node_provisioning_profile {
    mode = "Manual"
  }
}
```

```bash
export TF_VAR_subscription_id=$(az account show --query id --output tsv)
terraform init && terraform apply
az aks get-credentials --resource-group rg-lab-aks --name aks-lab
kubectl get nodes --label-columns topology.kubernetes.io/zone
```

## 2. A aplicação

```yaml app.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: loja
spec:
  replicas: 3
  selector:
    matchLabels: { app: loja }
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    metadata:
      labels: { app: loja }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: loja }
      containers:
        - name: loja
          image: ghcr.io/stefanprodan/podinfo:7.1.0
          ports: [{ containerPort: 9898 }]
          readinessProbe:
            httpGet: { path: /readyz, port: 9898 }
            periodSeconds: 5
          lifecycle:
            preStop:
              sleep: { seconds: 10 } # tempo para o balanceador esquecer este pod
          resources:
            requests: { cpu: 100m, memory: 64Mi }
            limits: { memory: 128Mi }
          securityContext:
            runAsNonRoot: true
            runAsUser: 100
            allowPrivilegeEscalation: false
---
apiVersion: v1
kind: Service
metadata:
  name: loja
spec:
  type: LoadBalancer
  selector: { app: loja }
  ports: [{ port: 80, targetPort: 9898 }]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: loja
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: loja }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: loja
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: loja }
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
```

```bash
kubectl apply -f app.yaml
kubectl rollout status deployment/loja
IP=$(kubectl get service loja -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
curl -s "http://$IP" | head
```

## 3. O vigia

Deixe este terminal aberto. Ele só fala quando algo **falha**:

```bash vigia.sh
#!/usr/bin/env bash
# uso: ./vigia.sh http://IP
total=0 falhas=0
trap 'echo; echo "$total pedidos, $falhas falhas"; exit' INT TERM
while true; do
  total=$((total + 1))
  curl -sf -m 2 -o /dev/null "$1/readyz" || { falhas=$((falhas + 1)); echo "$(date +%T) falhou"; }
  sleep 0.1
done
```

## 4. Pule no colchão

```bash
# matar um pod
kubectl delete pod "$(kubectl get pod -l app=loja -o name | head -1 | cut -d/ -f2)" --wait=false

# trocar a versão
kubectl set env deployment/loja PODINFO_UI_MESSAGE="versao 2"
kubectl rollout status deployment/loja

# esvaziar um nó, como numa atualização
NO=$(kubectl get nodes -o name | head -1)
kubectl drain "$NO" --ignore-daemonsets --delete-emptydir-data
kubectl uncordon "$NO"
```

Nos três casos, o vigia deve ficar **calado**. O PDB segura o `drain` até haver outra réplica pronta.

Agora tire o bloco `lifecycle` do arquivo, aplique e troque a versão outra vez. O vigia **reclama**. Em um teste nosso, com um cluster local de três nós:

| Situação | Com `preStop` | Sem `preStop` |
| --- | --- | --- |
| Troca de versão | 0 falhas em 80 pedidos | 12 falhas em 74 |
| Todos os pods apagados de uma vez | 0 em 106 | 20 em 86 |
| Um nó esvaziado | 0 em 227 | — |

Os dez segundos de `preStop` deixam o pod velho **atendendo** enquanto a rede aprende que ele vai sair. É a linha mais barata do arquivo.

## 5. Carga

```bash
kubectl run carga --image=ghcr.io/stefanprodan/podinfo:7.1.0 --restart=Never -- \
  sh -c 'while true; do wget -qO- http://loja/ >/dev/null; done'
kubectl get hpa loja --watch
kubectl delete pod carga
```

O HPA olha a CPU **em relação ao `requests`**. Sem ele, a coluna mostra `<unknown>`, e nada cresce.

## 6. Quebre de propósito

| Mude | Preveja |
| --- | --- |
| `minAvailable: 3`, com 3 réplicas | O `drain` **nunca** termina |
| Tirar a `readinessProbe` | Quando um pod novo começa a receber gente? |
| Uma imagem que não existe | A versão antiga continua no ar. Por quê? |

## 7. Atualizar e destruir

```bash
az aks get-upgrades --resource-group rg-lab-aks --name aks-lab --output table
terraform destroy
```

> [!sim] O que falta para a produção
>
> Plano **Standard**, três zonas, um *pool* só para as aplicações, entrada pelo [Gateway API](/conceitos/ingress-e-gateway-api-no-aks), [identidade por aplicação](/conceitos/identidade-no-aks) e [monitoramento](/conceitos/azure-monitor).
