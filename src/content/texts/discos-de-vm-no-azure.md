> [!definicao]
>
> Uma VM usa até três tipos de disco: o do **sistema operacional**, os de **dados** e o **temporário**, que fica na própria máquina física.

> [!analogia] Mesa, armário e quadro branco
>
> O disco do sistema é a **mesa**. O de dados é o **armário**: se a mesa quebrar, você leva o armário para outra sala. O temporário é o **quadro branco**: ótimo para rascunho, e a faxina apaga toda noite.

```animacao
quadro-branco
```

| | Sistema | Dados | Temporário |
| --- | --- | --- | --- |
| Sobrevive a reiniciar | Sim | Sim | Em geral, sim |
| Sobrevive a **desalocar** | Sim | Sim | **Não** |
| Pode mudar de VM | Com trabalho | Sim | Não |
| Para | Sistema e programas | Banco, arquivos | Cache, swap, rascunho |

## Um disco de dados

```hcl disco.tf
resource "azurerm_managed_disk" "dados" {
  name                 = "disk-relatorios-dados"
  resource_group_name  = azurerm_resource_group.loja.name
  location             = azurerm_resource_group.loja.location
  storage_account_type = "Premium_LRS"
  create_option        = "Empty"
  disk_size_gb         = 128
  zone                 = "1" # a mesma da VM
}

resource "azurerm_virtual_machine_data_disk_attachment" "dados" {
  managed_disk_id    = azurerm_managed_disk.dados.id
  virtual_machine_id = azurerm_linux_virtual_machine.relatorios.id
  lun                = 0
  caching            = "ReadOnly"
}
```

O Azure liga o disco, mas quem **formata e monta** é você:

```bash
sudo mkfs.xfs /dev/disk/azure/data/by-lun/0
sudo mkdir -p /dados
echo "UUID=$(sudo blkid -s UUID -o value /dev/disk/azure/data/by-lun/0) /dados xfs defaults,nofail 0 2" | sudo tee -a /etc/fstab
sudo mount -a
```

O `nofail` evita que a máquina trave no boot se o disco não estiver lá. O caminho `by-lun` vem das regras de disco do Azure para Linux; em imagens sem elas, use `/dev/disk/azure/scsi1/lun0`.

## O cache

| Opção | Use em |
| --- | --- |
| `ReadOnly` | Dados muito lidos |
| `None` | Disco só de escrita, como o log de um banco |
| `ReadWrite` | Disco do sistema |

> [!nao] ReadWrite em disco de banco
>
> Com cache de escrita, o banco acha que gravou, mas a gravação pode estar **só na memória** do servidor. Em uma queda, há risco de perder ou corromper dados.

> [!atencao] O gargalo pode ser a VM
>
> Cada tamanho de VM tem **o próprio** teto de IOPS e MB/s, somando todos os discos. Pagar por um disco de 20.000 IOPS em uma VM que aguenta 3.750 é jogar dinheiro fora. Procure as métricas *VM Uncached IOPS Consumed Percentage* e *Data Disk IOPS Consumed Percentage* para saber quem está no limite.

## Criptografia

Os discos gerenciados já são cifrados em repouso. Para cobrir também o cache e o disco temporário, ligue o **encryption at host**:

```bash
az feature register --namespace Microsoft.Compute --name EncryptionAtHost
```

Depois, use `encryption_at_host_enabled = true` na VM. O antigo **Azure Disk Encryption**, que cifra por dentro do sistema, sai de linha em **15 de setembro de 2028**.
