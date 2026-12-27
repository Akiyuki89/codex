> [!definicao]
>
> O **Azure Backup** guarda cópias de VMs, discos, arquivos, Blobs e bancos em um **cofre** separado, por um tempo definido, e devolve qualquer uma delas.

> [!analogia] Fotos da casa
>
> O espelho (*réplica*) mostra a sala **agora**: quebrou o vaso, o espelho mostra o vaso quebrado. A **foto** de ontem mostra como era. Só a foto ajuda a refazer.

```animacao
espelho-e-foto
```

## Quem já faz sozinho

| Serviço | Backup próprio |
| --- | --- |
| SQL Database | Sim, volta a qualquer segundo de 1 a 35 dias |
| PostgreSQL e MySQL flexíveis | Sim, até 35 dias |
| Cosmos DB | Sim, periódico ou contínuo |
| Storage | Versões e lixeira, que **você liga** |
| **VMs e discos** | **Não.** Use o Azure Backup |

Para guardar por **anos**, use a retenção longa do banco ou um cofre.

## Criar

```hcl backup.tf
resource "azurerm_recovery_services_vault" "loja" {
  name                         = "rsv-loja-prod"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  sku                          = "Standard"
  storage_mode_type            = "ZoneRedundant"
  immutability                 = "Unlocked" # depois de testar: Locked, sem volta
  cross_region_restore_enabled = false
}

resource "azurerm_backup_policy_vm" "diario" {
  name                           = "diario-30d"
  resource_group_name            = azurerm_resource_group.loja.name
  recovery_vault_name            = azurerm_recovery_services_vault.loja.name
  policy_type                    = "V2"
  timezone                       = "E. South America Standard Time"
  instant_restore_retention_days = 5

  backup {
    frequency = "Daily"
    time      = "02:00"
  }

  retention_daily {
    count = 30
  }

  retention_monthly {
    count    = 12
    weekdays = ["Sunday"]
    weeks    = ["First"]
  }
}

resource "azurerm_backup_protected_vm" "relatorios" {
  resource_group_name = azurerm_resource_group.loja.name
  recovery_vault_name = azurerm_recovery_services_vault.loja.name
  source_vm_id        = azurerm_linux_virtual_machine.relatorios.id
  backup_policy_id    = azurerm_backup_policy_vm.diario.id
}
```

> [!atencao] Dois cofres com nomes parecidos
>
> O **Recovery Services vault** cuida de VMs, SQL em VM, arquivos e do Site Recovery. O **Backup vault** cuida de Blobs, discos, AKS e PostgreSQL. Escolha pelo que vai proteger.

## Contra ransomware

Quem invade procura o backup **primeiro**. As defesas, em ordem:

```fluxo
Soft delete: o que for apagado fica 14 dias na lixeira
Imutabilidade: ninguém reduz a retenção
Duas pessoas (MUA): mexer no cofre pede aprovação
Outra assinatura, com outros donos
```

O *soft delete* já vem **ligado** e pode ir a 180 dias. A imutabilidade em `Locked` **não tem volta**, nem para a Microsoft: teste as retenções antes, porque você vai pagar por elas.

## Restaurar

```bash
az backup recoverypoint list --resource-group rg-loja-prod --vault-name rsv-loja-prod \
  --container-name vm-relatorios --item-name vm-relatorios \
  --backup-management-type AzureIaasVM --query "[0:3].name" --output tsv

az backup restore restore-disks --resource-group rg-loja-prod --vault-name rsv-loja-prod \
  --container-name vm-relatorios --item-name vm-relatorios \
  --rp-name 123456789 --storage-account stlojaprod --target-resource-group rg-restauracao
```

Restaure **ao lado**, nunca por cima, até ter certeza. Para recuperar só um arquivo, monte o ponto de recuperação como um disco.

> [!nao] "O backup está verde"
>
> O verde diz que a cópia **foi feita**, e não que ela **serve**. Uma vez por mês, restaure de verdade, abra os dados e **cronometre**. Esse tempo é o seu RTO real.
