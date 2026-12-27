> [!definicao]
>
> Os dados no Azure são **sempre** cifrados em repouso. A dúvida é **de quem é a chave**: da Microsoft (*padrão*) ou sua (*customer-managed key*, CMK).

> [!analogia] Guarda-móveis
>
> O depósito já tranca o seu box. Com a **chave dele**, você não se preocupa. Com a **sua**, ele não abre sem você. E, se você a perder, **ninguém abre**, nem para salvar o piano.

```animacao
chave-do-box
```

## As opções

| | Chave da Microsoft | CMK no Key Vault | CMK no Managed HSM |
| --- | --- | --- | --- |
| Trabalho | Nenhum | Algum | Bastante |
| Você pode cortar o acesso | Não | Sim | Sim |
| Equipamento | Dividido | Dividido | **Só seu** |
| Nível FIPS 140 | — | Software ou HSM no Premium | **Nível 3** |
| Custo | Zero | Centavos | Milhares de dólares por mês |

```ramos
Por que você quer a chave?
Ninguém pediu, só parece mais seguro -> Fique com a da Microsoft
Um cliente ou norma exige controle da chave -> CMK no Key Vault
A norma exige HSM dedicado e controle total -> Managed HSM
```

## Uma chave dentro da outra

O serviço não cifra os seus terabytes com a **sua** chave. Ele usa uma chave interna (**DEK**) e pede ao cofre que tranque **essa** com a sua (**KEK**). Por isso, girar a sua chave leva segundos: só a pequena é trancada de novo.

```hcl chave.tf
resource "azurerm_key_vault_key" "storage" {
  name         = "cmk-storage"
  key_vault_id = azurerm_key_vault.loja.id
  key_type     = "RSA"
  key_size     = 3072
  key_opts     = ["wrapKey", "unwrapKey"]

  rotation_policy {
    expire_after         = "P2Y"
    notify_before_expiry = "P30D"

    automatic {
      time_after_creation = "P1Y"
    }
  }
}

resource "azurerm_role_assignment" "storage_usa_chave" {
  scope                = azurerm_key_vault.loja.id
  role_definition_name = "Key Vault Crypto Service Encryption User"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}

resource "azurerm_storage_account" "sigiloso" {
  name                     = "stlojasigiloso01"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  account_tier             = "Standard"
  account_replication_type = "ZRS"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  customer_managed_key {
    key_vault_key_id          = azurerm_key_vault_key.storage.versionless_id # segue a rotação
    user_assigned_identity_id = azurerm_user_assigned_identity.app.id
  }
}
```

> [!nao] Apagar a versão antiga cedo demais
>
> Depois de girar, os dados ainda dependem da chave anterior até o serviço trancar tudo com a nova. **Desative** a antiga só depois de confirmar, e apague muito mais tarde. A **proteção contra purge** é obrigatória para CMK por esse motivo.

> [!atencao] O cofre virou ponto único
>
> Se alguém fecha a rede do cofre ou tira o papel, o Storage, o banco e os discos **param juntos**. Monitore a disponibilidade do cofre como a de um banco.

> [!dominio]
>
> No **Managed HSM**, o controle é todo seu, inclusive na recuperação. Ao ativá-lo, você baixa o *security domain*, protegido por várias pessoas (por exemplo, 3 de 5 precisam estar presentes). Guarde isso **fora** do Azure. Sem ele, um desastre apaga as chaves para sempre.
