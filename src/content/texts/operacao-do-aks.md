> [!definicao]
>
> Operar um cluster é saber, a qualquer hora, **se está bem**, **por que quebrou** e **quanto custa**.

## Ligue no primeiro dia

```hcl observar.tf
resource "azurerm_monitor_workspace" "loja" {
  name                = "amw-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

# os registros do cérebro do cluster: quem fez o quê
resource "azurerm_monitor_diagnostic_setting" "aks" {
  name                           = "auditoria"
  target_resource_id             = azurerm_kubernetes_cluster.loja.id
  log_analytics_workspace_id     = azurerm_log_analytics_workspace.loja.id
  log_analytics_destination_type = "Dedicated"

  enabled_log {
    category = "kube-audit-admin"
  }

  enabled_log {
    category = "guard"
  }
}
```

> [!atencao] kube-audit inteiro assusta na fatura
>
> A categoria `kube-audit` registra até as leituras, e pode gerar dezenas de GB por dia. A `kube-audit-admin` guarda só **mudanças**: é o que você quer na maioria das vezes.

O resto cabe em um comando, que liga as métricas do Prometheus e os logs dos contêineres:

```bash
az aks update --resource-group rg-loja-prod --name aks-loja-prod \
  --enable-azure-monitor-metrics --azure-monitor-workspace-resource-id "$ID_AMW"

az aks enable-addons --resource-group rg-loja-prod --name aks-loja-prod \
  --addons monitoring --workspace-resource-id "$ID_LOGS"
```

## Quebrou: de cima para baixo

```ramos
O que você vê?
kubectl nem conecta -> Rede, login ou cluster parado: veja o portal
Nó NotReady -> az aks show e o Resource Health do nó
Pod Pending -> Falta máquina, cota, IP ou disco na zona
ImagePullBackOff -> Papel AcrPull ou nome da imagem
CrashLoopBackOff -> kubectl logs --previous
Pod bom, site fora -> Gateway, NSG ou DNS
```

```bash
kubectl get events -A --sort-by=.lastTimestamp | tail -20
az aks check-acr --resource-group rg-loja-prod --name aks-loja-prod --acr acrlojaprod.azurecr.io
```

O `check-acr` testa, de dentro do cluster, se ele consegue baixar do seu registro. Economiza uma hora de suposições. Para os estados de pod, veja [pod que não sobe](/conceitos/pod-que-nao-sobe).

## GitOps

A extensão **Flux** faz o cluster seguir um repositório Git: mudou lá, muda aqui. Existe também uma extensão do **Argo CD**. Entenda a ideia em [GitOps](/conceitos/gitops).

## Onde o dinheiro escapa

| Vazamento | Conserto |
| --- | --- |
| `requests` muito acima do uso | Ajustar com as recomendações do **VPA** |
| Cluster de teste ligado à noite | `az aks stop` |
| Todo mundo em máquina comum | Grupo [Spot](/conceitos/escala-no-aks) para lotes |
| Um cluster por time pequeno | Um cluster, um [namespace](/conceitos/namespaces-do-kubernetes) por time |
| Discos órfãos | Listar os que têm estado `Unattached` |

O **AKS cost analysis** (`cost_analysis_enabled = true`, nos níveis Standard e Premium) divide a conta **por namespace**.

## A lista

- [ ] Nível Standard ou Premium, em três zonas
- [ ] Contas locais desligadas e papéis por grupo
- [ ] Atualização automática em janela conhecida
- [ ] `requests` e limites de memória em todos os pods
- [ ] Network policy que nega por padrão
- [ ] [Backup](/conceitos/armazenamento-no-aks) com restauração testada
- [ ] Alerta de nó `NotReady` e de pod reiniciando
