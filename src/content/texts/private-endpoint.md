> [!definicao]
>
> Um **private endpoint** coloca uma **placa de rede do serviço dentro da sua sub-rede**. O seu Storage, banco ou cofre ganha um IP privado, e o tráfego não passa pela internet.

> [!analogia] Caixa eletrônico dentro do condomínio
>
> Antes, para sacar dinheiro, você ia à agência na rua. Agora há um **caixa dentro do condomínio**. É o mesmo banco e a mesma conta. E, se você pedir, o banco **não atende mais ninguém na porta da rua** em seu nome.

```animacao
caixa-no-condominio
```

## As três peças

1. O **endpoint**: o IP na sua sub-rede.
2. O **DNS**: o nome público passa a responder com o IP privado.
3. O **acesso público desligado** no serviço.

Faltou a peça 2? A aplicação vai para a rua. Faltou a 3? Todo mundo continua entrando pela rua.

```hcl endpoint.tf
resource "azurerm_storage_account" "privado" {
  name                     = "stlojanotas01"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  account_tier             = "Standard"
  account_replication_type = "ZRS"
  public_network_access    = "Disabled" # peça 3
}

# peça 2: a zona com o nome exato que o serviço exige
resource "azurerm_private_dns_zone" "blob" {
  name                = "privatelink.blob.core.windows.net"
  resource_group_name = azurerm_resource_group.loja.name
}

resource "azurerm_private_dns_zone_virtual_network_link" "blob" {
  name                = "loja"
  private_dns_zone_id = azurerm_private_dns_zone.blob.id
  virtual_network_id  = azurerm_virtual_network.loja.id
}

# peça 1
resource "azurerm_private_endpoint" "blob" {
  name                = "pe-stlojanotas01"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  subnet_id           = azurerm_subnet.endpoints.id

  private_service_connection {
    name                           = "blob"
    private_connection_resource_id = azurerm_storage_account.privado.id
    subresource_names              = ["blob"]
    is_manual_connection           = false
  }

  private_dns_zone_group {
    name                 = "blob"
    private_dns_zone_ids = [azurerm_private_dns_zone.blob.id]
  }
}
```

O nome da zona e do `subresource` muda por serviço:

| Serviço | Subresource | Zona |
| --- | --- | --- |
| Blob | `blob` | `privatelink.blob.core.windows.net` |
| Key Vault | `vault` | `privatelink.vaultcore.azure.net` |
| Azure SQL | `sqlServer` | `privatelink.database.windows.net` |
| PostgreSQL | `postgresqlServer` | `privatelink.postgres.database.azure.com` |
| Service Bus | `namespace` | `privatelink.servicebus.windows.net` |
| Container Registry | `registry` | `privatelink.azurecr.io` |
| Managed Redis | `redisEnterprise` | `privatelink.redis.azure.net` |

## Conferir

De dentro da VNet, o nome de sempre deve responder com um IP seu:

```bash
nslookup stlojanotas01.blob.core.windows.net
# esperado: um endereço 10.10.3.x, e não um IP público
```

Deu IP público? O problema é DNS: falta o vínculo da zona com **esta** VNet, ou a VNet usa um servidor DNS próprio que não encaminha para o Azure.

## Private endpoint ou service endpoint

| | Private endpoint | Service endpoint |
| --- | --- | --- |
| IP do serviço | **Privado, na sua rede** | Continua público |
| Alcance | VNet, peering, VPN e escritório | Só a sub-rede marcada |
| Protege contra enviar dados a outra conta | Sim, aponta para **um** recurso | Só com políticas extras |
| Preço (dez. 2026) | US$ 0,01 por hora e por GB | Gratuito |

> [!dominio]
>
> **Private Link** é a tecnologia; **private endpoint** é a ponta dela na sua rede. Com um **Private Link Service**, você também pode **oferecer** o seu serviço a um cliente: ele cria um endpoint na rede dele e chega ao seu balanceador, sem peering e sem que as faixas de IP importem.

> [!nao] Desligar o público e perder o pipeline
>
> O agente do GitHub roda **fora** da sua rede. Com o público desligado, o Terraform não consegue mais criar um contêiner no Storage. Use um executor dentro da VNet, ou crie esses itens pela API de gerenciamento.
