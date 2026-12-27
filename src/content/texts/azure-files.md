> [!definicao]
>
> O **Azure Files** é uma **pasta de rede** gerenciada. Windows, Linux e contêineres a montam como se fosse uma pasta comum, todos ao mesmo tempo.

> [!analogia] A pasta do time
>
> Todo escritório já teve um `Z:\` com as planilhas de todos. É a mesma coisa, sem o servidor embaixo da mesa do estagiário.

## Files ou Blob?

```ramos
Quem vai ler e gravar?
Um programa que espera uma pasta -> Azure Files
Uma aplicação sua, pela internet ou SDK -> Blob
Um banco de dados em uma VM -> Managed Disk
Um sistema que exige altíssimo desempenho em arquivos -> Azure NetApp Files
```

## SMB ou NFS

| | SMB | NFS 4.1 |
| --- | --- | --- |
| Sistemas | Windows, Linux e macOS | Só Linux |
| Disco | SSD e HDD | SSD (HDD em prévia) |
| Login | Identidade ou chave | Pela **rede**: quem alcança, entra |

## Criar

```hcl files.tf
resource "azurerm_storage_account" "pastas" {
  name                     = "stlojapastas01"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  account_kind             = "FileStorage"
  account_tier             = "Premium" # SSD
  account_replication_type = "ZRS"
}

resource "azurerm_storage_share" "contabil" {
  name               = "contabil"
  storage_account_id = azurerm_storage_account.pastas.id
  quota              = 100 # GiB
  enabled_protocol   = "SMB"
}
```

No Linux:

```bash
sudo mount -t cifs //stlojapastas01.file.core.windows.net/contabil /mnt/contabil \
  -o credentials=/etc/smbcredentials/stlojapastas01.cred,serverino,nosharesock,actimeo=30,mfsymlinks
```

> [!atencao] "Não monta de casa"
>
> O SMB usa a porta **445**, que muitos provedores de internet bloqueiam. Teste com `nc -zv stlojapastas01.file.core.windows.net 445`. A saída é usar [VPN](/conceitos/vpn-gateway-e-expressroute) com um [private endpoint](/conceitos/private-endpoint).

## O servidor do escritório continua rápido

O **Azure File Sync** mantém os arquivos na nuvem e **só os mais usados** no servidor local. Para quem usa, a pasta parece completa. Ao abrir um arquivo antigo, ele desce na hora. Quebrou o servidor? Instale outro, e ele se preenche sozinho.

> [!sim] Backup também aqui
>
> Ligue o soft delete da pasta e os **snapshots** agendados pelo [Azure Backup](/conceitos/azure-backup). No Windows, o usuário recupera sozinho pelo menu *Versões Anteriores*.
