> [!definicao]
>
> Um cluster parado no tempo perde **suporte** e **correções de segurança**. O AKS atualiza sozinho, na janela que você escolher, se você deixar.

> [!analogia] Trocar o pneu andando
>
> Com um **estepe** já rodando ao lado (*surge*), você troca uma roda por vez, e o carro não para. Sem estepe, precisa encostar.

```animacao
pneu-andando
```

## Os três relógios

| O quê | Frequência | Ajuste |
| --- | --- | --- |
| **Versão do Kubernetes** | Cerca de 3 por ano | `automatic_upgrade_channel = "stable"` |
| **Imagem dos nós** (Linux e correções) | Semanal | `node_os_upgrade_channel = "NodeImage"` |
| **Seus YAMLs** | Quando uma API sai | Você |

O canal `stable` fica **uma versão atrás** da mais nova. É o equilíbrio recomendado e o padrão do Automatic.

```hcl janelas.tf
resource "azurerm_kubernetes_cluster" "loja" {
  # ...
  automatic_upgrade_channel = "stable"
  node_os_upgrade_channel   = "NodeImage"

  maintenance_window_auto_upgrade {
    frequency   = "Weekly"
    interval    = 1
    day_of_week = "Tuesday"
    start_time  = "02:00"
    duration    = 4
    utc_offset  = "-03:00"
  }

  maintenance_window_node_os {
    frequency   = "Weekly"
    interval    = 1
    day_of_week = "Wednesday"
    start_time  = "02:00"
    duration    = 4
    utc_offset  = "-03:00"
  }
}
```

Terça e quarta, e não domingo: se algo quebrar, o time está acordado no dia seguinte.

## Como um nó é trocado

```fluxo
Cria um nó extra, já na versão nova
Marca o antigo: não recebe mais pods
Pede aos pods que saiam, respeitando o PDB
Apaga o nó antigo e passa ao próximo
```

`max_surge = "33%"` cria um terço a mais de máquinas durante a troca. Mais rápido, e exige [cota](/conceitos/cotas-do-azure) para elas.

> [!atencao] Atualização parada há horas
>
> Quase sempre é um [PodDisruptionBudget](/conceitos/poddisruptionbudget) impossível: `minAvailable: 1` em um serviço de **uma** réplica. Ninguém pode sair, e o nó nunca esvazia. Ache com `kubectl get pdb -A`: procure `ALLOWED DISRUPTIONS` igual a **0**.

## Antes de subir de versão

```bash
az aks get-upgrades --resource-group rg-loja-prod --name aks-loja-prod --output table
kubectl get events --field-selector reason=PDBViolation -A
```

Suba primeiro o cluster de **teste**, uma semana antes. Em **Diagnose and solve problems**, o portal mostra quem ainda usa APIs que vão sair, e o AKS barra a atualização automática quando encontra esse uso.

> [!nao] Ficar para trás de propósito
>
> Versão sem suporte continua funcionando, até o dia em que não. A Microsoft passa a **forçar** a atualização de clusters fora de suporte, na data dela, e não na sua. Se o seu ritmo é lento, pague pelo **LTS** do nível Premium.
