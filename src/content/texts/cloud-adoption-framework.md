> [!definicao]
>
> O **Cloud Adoption Framework** (CAF) é o guia da Microsoft para levar uma **empresa** à nuvem: estratégia, preparo, migração, governança e operação.

> [!analogia] Loteamento antes das casas
>
> O Well-Architected olha **uma casa**. O CAF planeja o **bairro**: ruas, esgoto, luz, regras de construção. Sem isso, cada um constrói onde quer, e o caminhão de lixo não passa.

## As etapas

```fluxo
Estratégia: por que ir?
Plano: o que vai primeiro?
Preparação: montar as landing zones
Adoção: migrar ou construir
Operação: governar, proteger e gerenciar
```

O pedaço técnico mais importante é a **landing zone**: assinaturas com rede, permissões, políticas e registros **prontos** para os times usarem. Ela tem [um artigo próprio](/conceitos/azure-landing-zones).

## A parte que você usa amanhã: nomes

Quase nenhum recurso do Azure pode ser **renomeado**. Nome ruim só sai apagando. O CAF sugere este formato:

```text
<tipo>-<sistema>-<ambiente>-<região>-<número>

vnet-loja-prod-brs-001
```

| Recurso | Abreviação | Exemplo | Cuidado |
| --- | --- | --- | --- |
| Resource group | `rg` | `rg-loja-prod` | |
| Virtual network | `vnet` | `vnet-loja-prod` | |
| Subnet | `snet` | `snet-app` | Algumas têm nome obrigatório |
| Virtual machine | `vm` | `vm-web-01` | Windows: até 15 caracteres |
| Storage account | `st` | `stlojaprod01` | Só minúsculas e números, 3 a 24, **único no mundo** |
| Key Vault | `kv` | `kv-loja-prod` | 3 a 24, **único no mundo** |
| Container registry | `cr` | `crlojaprod` | Só letras e números, único no mundo |
| AKS | `aks` | `aks-loja-prod` | |

Para nomes únicos no mundo, gere um sufixo:

```hcl nomes.tf
resource "random_string" "sufixo" {
  length  = 5
  upper   = false
  special = false
}

locals {
  sistema  = "loja"
  ambiente = "prod"
  nome     = "${local.sistema}-${local.ambiente}"

  # sem hífen, para os recursos que não aceitam
  nome_curto = "${local.sistema}${local.ambiente}${random_string.sufixo.result}"
}

resource "azurerm_storage_account" "exemplo" {
  name                     = "st${local.nome_curto}"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  account_tier             = "Standard"
  account_replication_type = "ZRS"
}
```

> [!sim] Informação que muda vai em tag, não no nome
>
> Dono, centro de custo e projeto mudam. **Tag** se edita, nome não. No nome fica só o que é verdade para sempre: tipo, sistema e ambiente.
