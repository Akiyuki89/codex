> [!definicao]
>
> Um **managed disk** é um disco virtual que o Azure mantém para você, com **três cópias** no mínimo. Você escolhe o tamanho e a velocidade, e o liga a uma VM ou a um pod.

> [!analogia] Tipos de estrada
>
> **IOPS** é quantos carros passam por minuto. **Throughput** é quanta carga cabe. **Latência** é o tempo de viagem. Um banco de dados tem muitos carros pequenos. Um vídeo é um caminhão só.

## Os cinco tipos

| | Para | Máximo de IOPS | Disco do sistema? |
| --- | --- | --- | --- |
| **Standard HDD** | Backup, dado frio | 2.000 a 3.000 | Até set. de 2028 |
| **Standard SSD** | Testes, site pequeno | 6.000 | Sim |
| **Premium SSD** | **Produção em geral** | 20.000 | Sim |
| **Premium SSD v2** | Bancos, com ajuste fino | 80.000 | **Não** |
| **Ultra Disk** | O extremo | 400.000 | **Não** |

## Tamanho e velocidade separados

No Premium SSD comum, um disco de 128 GiB dá 500 IOPS. Quer 5.000? Precisa comprar **1 TiB**, mesmo com 100 GB de dados. No **v2**, você pede cada coisa à parte e muda **sem desligar**:

```hcl premium-v2.tf
resource "azurerm_managed_disk" "banco" {
  name                 = "disk-banco"
  resource_group_name  = azurerm_resource_group.loja.name
  location             = azurerm_resource_group.loja.location
  zone                 = "1"
  storage_account_type = "PremiumV2_LRS"
  create_option        = "Empty"
  disk_size_gb         = 128
  disk_iops_read_write = 5000
  disk_mbps_read_write = 200
}
```

Cada disco v2 já inclui 3.000 IOPS e 125 MB/s sem custo extra.

## Snapshot

```hcl snapshot.tf
resource "azurerm_snapshot" "antes_da_migracao" {
  name                = "snap-relatorios-antes"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  create_option       = "Copy"
  source_resource_id  = azurerm_managed_disk.dados.id
  incremental_enabled = true
}
```

> [!atencao] Snapshot de banco ligado
>
> Ele fotografa o disco **naquele instante**, com gravações pela metade. O banco quase sempre se recupera, como depois de uma queda de energia. Para ter certeza, use o [Azure Backup](/conceitos/azure-backup), que pede ao sistema para terminar as gravações antes.

## Discos esquecidos

```bash
az extension add --name resource-graph
az graph query --output table --graph-query "resources
  | where type =~ 'microsoft.compute/disks' and properties.diskState =~ 'Unattached'
  | project name, resourceGroup, gb = properties.diskSizeGB"
```

O **Resource Graph** procura em todas as assinaturas de uma vez. Rode isso todo mês. Quase sempre aparece algum.

> [!dominio]
>
> Um **shared disk** (`max_shares`) pode ser ligado a várias VMs, mas o Azure **não** organiza quem grava. Sem um sistema de arquivos de cluster, duas máquinas corrompem os dados. É peça para clusters do Windows Server e bancos preparados para isso, e não uma pasta compartilhada.
